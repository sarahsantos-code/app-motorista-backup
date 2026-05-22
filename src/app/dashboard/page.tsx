"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  Package, CheckCircle, AlertTriangle, Truck,
  TrendingUp, Clock, ArrowRight, Activity, Users, Zap,
  Send, MessageSquare, Radio, RefreshCw, User, RotateCcw,
} from "lucide-react";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { STATUS_PEDIDO_COLORS, STATUS_PEDIDO_LABELS } from "@/types";
import type { StatusPedido } from "@/types";
import Link from "next/link";
import { cn } from "@/lib/utils";

// ─── dashboard mock data ──────────────────────────────────────────────────────

const pedidosRecentes = [
  { id: "PED-001", destinatario: "João Silva", cidade: "São Paulo", status: "EM_TRANSITO" as StatusPedido, motorista: "Roberto Ferreira", prazo: "10/05" },
  { id: "PED-002", destinatario: "Maria Souza", cidade: "Rio de Janeiro", status: "ENTREGUE" as StatusPedido, motorista: "Paulo Santos", prazo: "09/05" },
  { id: "PED-003", destinatario: "Carlos Mendes", cidade: "Belo Horizonte", status: "PENDENTE" as StatusPedido, motorista: "—", prazo: "12/05" },
  { id: "PED-004", destinatario: "Ana Lima", cidade: "Curitiba", status: "OCORRENCIA" as StatusPedido, motorista: "Roberto Ferreira", prazo: "09/05" },
  { id: "PED-005", destinatario: "Pedro Costa", cidade: "Porto Alegre", status: "ENTREGUE" as StatusPedido, motorista: "Marcos Oliveira", prazo: "11/05" },
];

const slaMotoristas = [
  { nome: "Roberto Ferreira", initials: "RF", entregues: 312, total: 340, sla: 91.8 },
  { nome: "Paulo Santos", initials: "PS", entregues: 198, total: 205, sla: 96.6 },
  { nome: "Marcos Oliveira", initials: "MO", entregues: 145, total: 160, sla: 90.6 },
  { nome: "Thiago Ramos", initials: "TR", entregues: 87, total: 90, sla: 96.7 },
];

const atividades = [
  { texto: "Entrega PED-002 confirmada", sub: "Paulo Santos · Rio de Janeiro", tempo: "há 3 min", cor: "bg-green-500" },
  { texto: "Ocorrência aberta em PED-004", sub: "Roberto Ferreira · Curitiba", tempo: "há 11 min", cor: "bg-orange-500" },
  { texto: "Nova rota atribuída", sub: "Marcos Oliveira · 18 pedidos", tempo: "há 25 min", cor: "bg-blue-500" },
  { texto: "NF enviada por Paulo Santos", sub: "Aguardando revisão", tempo: "há 1h", cor: "bg-purple-500" },
  { texto: "SLA abaixo da meta", sub: "Roberto Ferreira · 91.8%", tempo: "há 2h", cor: "bg-red-500" },
];

// ─── torre types ──────────────────────────────────────────────────────────────

type StatusConversa = "AGUARDANDO" | "EM_ATENDIMENTO" | "RESOLVIDO";

interface TorreMensagem {
  id: string;
  de: "MOTORISTA" | "TORRE";
  texto: string;
  timestamp: string;
  lida: boolean;
}

interface TorreConversa {
  id: string;
  motoristaCPF: string;
  motoristaNome: string;
  status: StatusConversa;
  criadaEm: string;
  mensagens: TorreMensagem[];
}

type FiltroTorre = "TODOS" | StatusConversa;

const statusConfig: Record<StatusConversa, { label: string; chip: string; avatar: string; dot: string }> = {
  AGUARDANDO:      { label: "Aguardando",     chip: "bg-red-100 text-red-700",    avatar: "bg-red-100 text-red-700",    dot: "bg-red-500"   },
  EM_ATENDIMENTO:  { label: "Em atendimento", chip: "bg-blue-100 text-blue-700",  avatar: "bg-blue-100 text-blue-700",  dot: "bg-blue-500"  },
  RESOLVIDO:       { label: "Resolvido",       chip: "bg-green-100 text-green-700", avatar: "bg-green-100 text-green-700", dot: "bg-green-500" },
};

function formatElapsed(ms: number): string {
  const m = Math.floor(ms / 60000);
  if (m < 1) return "< 1 min";
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  return h === 0 ? `${m} min` : `${h}h ${m % 60}min`;
}

function iniciais(nome: string) {
  return nome.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();
}

function formatHora(ts: string) {
  return new Date(ts).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

function formatDataHora(ts: string) {
  const d = new Date(ts);
  const hoje = new Date();
  const isHoje = d.toDateString() === hoje.toDateString();
  const hora = d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  if (isHoje) return `hoje às ${hora}`;
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) + ` às ${hora}`;
}

// ─── torre section component ──────────────────────────────────────────────────

function TorreSection() {
  const [conversas, setConversas] = useState<TorreConversa[]>([]);
  const [selecionadaId, setSelecionadaId] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<FiltroTorre>("TODOS");
  const [resposta, setResposta] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(Date.now());
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selecionada = conversas.find((c) => c.id === selecionadaId) ?? null;

  const carregar = useCallback(async () => {
    try {
      const res = await fetch("/api/torre");
      if (res.ok) setConversas(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    carregar();
    const interval = setInterval(carregar, 5000);
    return () => clearInterval(interval);
  }, [carregar]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [selecionada?.mensagens.length]);

  async function enviarResposta() {
    if (!selecionada || !resposta.trim() || enviando) return;
    setEnviando(true);
    await fetch(`/api/torre/${selecionada.motoristaCPF}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reply", texto: resposta.trim() }),
    });
    setResposta("");
    await carregar();
    setEnviando(false);
    setTimeout(() => inputRef.current?.focus(), 50);
  }

  async function resolver() {
    if (!selecionada) return;
    await fetch(`/api/torre/${selecionada.motoristaCPF}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "resolve" }),
    });
    await carregar();
  }

  async function reabrirConversa() {
    if (!selecionada) return;
    await fetch(`/api/torre/${selecionada.motoristaCPF}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reopen" }),
    });
    await carregar();
  }

  const aguardando = conversas.filter((c) => c.status === "AGUARDANDO").length;
  const filtradas = filtro === "TODOS" ? conversas : conversas.filter((c) => c.status === filtro);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-red-50 border border-red-100 rounded-xl p-3 flex items-center gap-3">
          <Clock size={20} className="text-red-500" />
          <div>
            <p className="text-2xl font-black text-red-700">{conversas.filter((c) => c.status === "AGUARDANDO").length}</p>
            <p className="text-xs text-red-600 font-medium">Aguardando</p>
          </div>
        </div>
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 flex items-center gap-3">
          <MessageSquare size={20} className="text-blue-500" />
          <div>
            <p className="text-2xl font-black text-blue-700">{conversas.filter((c) => c.status === "EM_ATENDIMENTO").length}</p>
            <p className="text-xs text-blue-600 font-medium">Em atendimento</p>
          </div>
        </div>
        <div className="bg-green-50 border border-green-100 rounded-xl p-3 flex items-center gap-3">
          <CheckCircle size={20} className="text-green-500" />
          <div>
            <p className="text-2xl font-black text-green-700">{conversas.filter((c) => c.status === "RESOLVIDO").length}</p>
            <p className="text-xs text-green-600 font-medium">Resolvidos</p>
          </div>
        </div>
      </div>

      <div className="flex bg-white rounded-xl border border-gray-200 overflow-hidden" style={{ height: "calc(100vh - 340px)", minHeight: 480 }}>
        {/* Left: conversation list */}
        <div className="w-72 border-r border-gray-100 flex flex-col flex-shrink-0">
          <div className="px-3 py-3 border-b border-gray-100">
            <div className="flex gap-1 flex-wrap">
              {(["TODOS", "AGUARDANDO", "EM_ATENDIMENTO", "RESOLVIDO"] as FiltroTorre[]).map((f) => {
                const count = f === "TODOS" ? conversas.length : conversas.filter((c) => c.status === f).length;
                return (
                  <button
                    key={f}
                    onClick={() => setFiltro(f)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${filtro === f ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}
                  >
                    {f === "TODOS" ? "Todos" : f === "AGUARDANDO" ? "Aguardando" : f === "EM_ATENDIMENTO" ? "Em atend." : "Resolvidos"}
                    <span className={`ml-1 text-[10px] ${filtro === f ? "opacity-70" : "text-gray-400"}`}>{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
            {loading && conversas.length === 0 ? (
              <div className="flex justify-center py-10">
                <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : filtradas.length === 0 ? (
              <p className="text-center text-sm text-gray-400 py-10">Nenhuma conversa</p>
            ) : (
              filtradas.map((c) => {
                const cfg = statusConfig[c.status];
                const lastMsg = c.mensagens.at(-1);
                const lastMotoristaMsgTs = [...c.mensagens].reverse().find((m) => m.de === "MOTORISTA")?.timestamp;
                const waitMs = c.status === "AGUARDANDO" && lastMotoristaMsgTs ? now - new Date(lastMotoristaMsgTs).getTime() : null;
                const unreadCount = c.mensagens.filter((m) => m.de === "MOTORISTA" && !m.lida).length;
                const isSelected = selecionadaId === c.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => setSelecionadaId(c.id)}
                    className={`w-full text-left px-3 py-3 hover:bg-gray-50 transition-colors ${isSelected ? "bg-blue-50 border-l-[3px] border-l-blue-600" : "border-l-[3px] border-l-transparent"}`}
                  >
                    <div className="flex items-start gap-2.5">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0 ${cfg.avatar}`}>
                        {iniciais(c.motoristaNome)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1 mb-0.5">
                          <p className="text-sm font-bold text-gray-900 truncate">{c.motoristaNome}</p>
                          {unreadCount > 0 && (
                            <span className="bg-red-500 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0">{unreadCount}</span>
                          )}
                        </div>
                        <span className={`inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full ${cfg.chip} mb-1`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot} ${c.status === "AGUARDANDO" ? "animate-pulse" : ""}`} />
                          {cfg.label}
                        </span>
                        {lastMsg && <p className="text-xs text-gray-500 truncate">{lastMsg.texto}</p>}
                        {waitMs !== null && (
                          <span className="text-[11px] text-red-600 font-semibold flex items-center gap-1 mt-0.5">
                            <Clock size={10} /> {formatElapsed(waitMs)}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: chat */}
        {selecionada ? (
          <div className="flex-1 flex flex-col min-w-0">
            <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-black flex-shrink-0 ${statusConfig[selecionada.status].avatar}`}>
                  {iniciais(selecionada.motoristaNome)}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-bold text-gray-900">{selecionada.motoristaNome}</p>
                    <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${statusConfig[selecionada.status].chip}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${statusConfig[selecionada.status].dot}`} />
                      {statusConfig[selecionada.status].label}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-400 mt-0.5">
                    <span className="flex items-center gap-1"><User size={10} /> {selecionada.motoristaCPF}</span>
                    <span className="flex items-center gap-1"><Clock size={10} /> {formatDataHora(selecionada.criadaEm)}</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                {selecionada.status !== "RESOLVIDO" ? (
                  <button onClick={resolver} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-green-700 border border-green-300 rounded-lg hover:bg-green-50">
                    <CheckCircle size={13} /> Marcar resolvido
                  </button>
                ) : (
                  <button onClick={reabrirConversa} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 border border-blue-300 rounded-lg hover:bg-blue-50">
                    <RotateCcw size={13} /> Reabrir
                  </button>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-gray-50">
              {selecionada.mensagens.map((msg) => {
                const isMot = msg.de === "MOTORISTA";
                return (
                  <div key={msg.id} className={`flex ${isMot ? "justify-start" : "justify-end"}`}>
                    <div className={`max-w-[68%] rounded-2xl px-4 py-2.5 shadow-sm ${isMot ? "bg-white border border-gray-200 text-gray-800 rounded-bl-sm" : "bg-blue-600 text-white rounded-br-sm"}`}>
                      <p className={`text-[10px] font-bold mb-1 ${isMot ? "text-blue-600" : "text-blue-200"}`}>
                        {isMot ? selecionada.motoristaNome : <span className="flex items-center gap-1"><Radio size={9} /> Torre de Controle</span>}
                      </p>
                      <p className="text-sm leading-relaxed">{msg.texto}</p>
                      <p className={`text-[10px] mt-1 ${isMot ? "text-gray-400" : "text-blue-200"}`}>{formatHora(msg.timestamp)}</p>
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            {selecionada.status !== "RESOLVIDO" ? (
              <div className="px-5 py-3 border-t border-gray-100 bg-white flex gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={resposta}
                  onChange={(e) => setResposta(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); enviarResposta(); } }}
                  placeholder={`Responder para ${selecionada.motoristaNome}...`}
                  className="flex-1 border-2 border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-400"
                />
                <button
                  onClick={enviarResposta}
                  disabled={!resposta.trim() || enviando}
                  className="flex items-center gap-1.5 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 disabled:opacity-50"
                >
                  {enviando ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Send size={16} />}
                  Enviar
                </button>
              </div>
            ) : (
              <div className="px-5 py-4 border-t border-gray-100 bg-gray-50 text-center">
                <p className="text-sm text-gray-400 flex items-center justify-center gap-2">
                  <CheckCircle size={14} className="text-green-500" /> Resolvida
                  <button onClick={reabrirConversa} className="text-blue-600 underline font-medium">Reabrir</button>
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400 gap-3">
            <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center">
              <MessageSquare size={28} className="opacity-40" />
            </div>
            <div className="text-center">
              <p className="font-semibold text-gray-500">Selecione uma conversa</p>
              <p className="text-sm mt-0.5">para ver o histórico e responder</p>
            </div>
            {aguardando > 0 && (
              <button
                onClick={() => { const prim = conversas.find((c) => c.status === "AGUARDANDO"); if (prim) setSelecionadaId(prim.id); }}
                className="mt-2 flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-xl text-sm font-bold hover:bg-red-700"
              >
                <AlertTriangle size={14} /> Ver {aguardando} aguardando
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── main page ────────────────────────────────────────────────────────────────

type MainTab = "visao-geral" | "torre";

export default function DashboardPage() {
  const [tab, setTab] = useState<MainTab>("visao-geral");
  const hoje = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
  const hojeCapitalized = hoje.charAt(0).toUpperCase() + hoje.slice(1);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-gray-900">Visão Geral</h1>
          <p className="text-sm text-gray-400 mt-0.5">{hojeCapitalized}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-green-50 border border-green-200 rounded-full px-3 py-1.5">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-xs font-semibold text-green-700">Sistema operacional</span>
          </div>
        </div>
      </div>

      {/* Tab switcher */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
        {([
          { key: "visao-geral", label: "Visão Geral" },
          { key: "torre", label: "Torre de Suporte" },
        ] as { key: MainTab; label: string }[]).map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={cn(
              "px-4 py-1.5 rounded-lg text-sm font-semibold transition-all",
              tab === key ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Visão Geral */}
      <div className={tab === "visao-geral" ? "block space-y-6" : "hidden"}>
        {/* KPI Stats */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard title="Pedidos Hoje" value="142" subtitle="Total do dia" icon={Package} trend={{ value: 8, positive: true }} color="blue" />
          <StatCard title="Entregues no Prazo" value="94,2%" subtitle="SLA acumulado" icon={CheckCircle} trend={{ value: 1.3, positive: true }} color="green" />
          <StatCard title="Ocorrências Abertas" value="17" subtitle="Requer atenção" icon={AlertTriangle} trend={{ value: 4, positive: false }} color="red" />
          <StatCard title="Em Trânsito" value="389" subtitle="Aguardando entrega" icon={Truck} color="purple" />
        </div>

        {/* Secondary stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
              <Users size={18} className="text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-gray-400 font-medium">Motoristas ativos</p>
              <p className="text-xl font-black text-gray-900">4 <span className="text-sm text-gray-400 font-normal">de 5</span></p>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center flex-shrink-0">
              <Clock size={18} className="text-amber-600" />
            </div>
            <div>
              <p className="text-xs text-gray-400 font-medium">Prazo médio entrega</p>
              <p className="text-xl font-black text-gray-900">2,8 <span className="text-sm text-gray-400 font-normal">dias úteis</span></p>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center flex-shrink-0">
              <Zap size={18} className="text-green-600" />
            </div>
            <div>
              <p className="text-xs text-gray-400 font-medium">Ticket médio</p>
              <p className="text-xl font-black text-gray-900">R$ 18,40</p>
            </div>
          </div>
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <Card className="xl:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Pedidos Recentes</CardTitle>
              <Link href="/dashboard/pedidos" className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-semibold">
                Ver todos <ArrowRight size={12} />
              </Link>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead className="bg-gray-50/80 text-xs text-gray-400 uppercase tracking-wider">
                  <tr>
                    {["Pedido", "Destinatário", "Cidade", "Motorista", "Status", "Prazo"].map((h) => (
                      <th key={h} className="px-5 py-3 text-left font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {pedidosRecentes.map((p) => (
                    <tr key={p.id} className="hover:bg-blue-50/30 transition-colors cursor-pointer">
                      <td className="px-5 py-3.5 font-mono text-xs font-bold text-blue-600">{p.id}</td>
                      <td className="px-5 py-3.5 font-semibold text-gray-800">{p.destinatario}</td>
                      <td className="px-5 py-3.5 text-gray-500">{p.cidade}</td>
                      <td className="px-5 py-3.5 text-gray-500">{p.motorista}</td>
                      <td className="px-5 py-3.5">
                        <Badge className={STATUS_PEDIDO_COLORS[p.status]}>{STATUS_PEDIDO_LABELS[p.status]}</Badge>
                      </td>
                      <td className="px-5 py-3.5 text-gray-500 font-medium">{p.prazo}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>SLA por Motorista</CardTitle>
                <TrendingUp size={15} className="text-gray-300" />
              </CardHeader>
              <CardContent className="space-y-3.5 pt-3">
                {slaMotoristas.map((m) => {
                  const isOk = m.sla >= 95;
                  const isWarn = m.sla >= 90 && m.sla < 95;
                  return (
                    <div key={m.nome}>
                      <div className="flex items-center gap-2 mb-1.5">
                        <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                          <span className="text-[9px] font-bold text-gray-500">{m.initials}</span>
                        </div>
                        <span className="text-sm font-semibold text-gray-700 flex-1 truncate">{m.nome}</span>
                        <span className={`text-sm font-black ${isOk ? "text-green-600" : isWarn ? "text-amber-500" : "text-red-500"}`}>{m.sla.toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-1.5 ml-8">
                        <div className={`h-1.5 rounded-full transition-all ${isOk ? "bg-green-500" : isWarn ? "bg-amber-400" : "bg-red-500"}`} style={{ width: `${m.sla}%` }} />
                      </div>
                      <p className="text-[10px] text-gray-400 mt-0.5 ml-8">{m.entregues}/{m.total} entregas</p>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Atividade Recente</CardTitle>
                <Activity size={15} className="text-gray-300" />
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-gray-50">
                  {atividades.map((a, i) => (
                    <div key={i} className="px-5 py-3 flex items-start gap-3">
                      <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${a.cor}`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-gray-800 leading-tight">{a.texto}</p>
                        <p className="text-[10px] text-gray-400 mt-0.5">{a.sub}</p>
                      </div>
                      <span className="text-[10px] text-gray-300 flex-shrink-0 mt-0.5">{a.tempo}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Torre de Suporte */}
      <div className={tab === "torre" ? "block" : "hidden"}>
        <TorreSection />
      </div>
    </div>
  );
}
