"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  Send, MessageSquare, Radio, Clock, CheckCircle,
  RefreshCw, User, AlertTriangle, RotateCcw,
} from "lucide-react";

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

type Filtro = "TODOS" | StatusConversa;

function formatElapsed(ms: number): string {
  const m = Math.floor(ms / 60000);
  if (m < 1) return "< 1 min";
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r === 0 ? `${h}h` : `${h}h ${r}min`;
}

function iniciais(nome: string): string {
  return nome.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();
}

function formatHora(ts: string): string {
  return new Date(ts).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

function formatDataHora(ts: string): string {
  const d = new Date(ts);
  const hoje = new Date();
  const ontem = new Date(hoje); ontem.setDate(hoje.getDate() - 1);
  const isHoje = d.toDateString() === hoje.toDateString();
  const isOntem = d.toDateString() === ontem.toDateString();
  const hora = d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  if (isHoje) return `hoje às ${hora}`;
  if (isOntem) return `ontem às ${hora}`;
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) + ` às ${hora}`;
}

const statusConfig: Record<StatusConversa, { label: string; chip: string; avatar: string; dot: string }> = {
  AGUARDANDO:      { label: "Aguardando",     chip: "bg-red-100 text-red-700",   avatar: "bg-red-100 text-red-700",   dot: "bg-red-500" },
  EM_ATENDIMENTO:  { label: "Em atendimento", chip: "bg-blue-100 text-blue-700", avatar: "bg-blue-100 text-blue-700", dot: "bg-blue-500" },
  RESOLVIDO:       { label: "Resolvido",       chip: "bg-green-100 text-green-700", avatar: "bg-green-100 text-green-700", dot: "bg-green-500" },
};

export default function TorrePage() {
  const [conversas, setConversas] = useState<TorreConversa[]>([]);
  const [selecionadaId, setSelecionadaId] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<Filtro>("TODOS");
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
  const emAtend = conversas.filter((c) => c.status === "EM_ATENDIMENTO").length;
  const resolvidos = conversas.filter((c) => c.status === "RESOLVIDO").length;

  const filtradas =
    filtro === "TODOS" ? conversas : conversas.filter((c) => c.status === filtro);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Torre de Suporte</h1>
          <p className="text-sm text-gray-500 mt-0.5">Chat em tempo real com os motoristas</p>
        </div>
        <div className="flex items-center gap-3">
          {aguardando > 0 && (
            <span className="flex items-center gap-1.5 bg-red-100 text-red-700 text-sm font-bold px-3 py-1.5 rounded-full animate-pulse">
              <AlertTriangle size={14} />
              {aguardando} aguardando resposta
            </span>
          )}
          <button onClick={carregar} className="p-2 rounded-lg hover:bg-gray-100 text-gray-400">
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-red-50 border border-red-100 rounded-xl p-3 flex items-center gap-3">
          <Clock size={20} className="text-red-500 flex-shrink-0" />
          <div>
            <p className="text-2xl font-black text-red-700">{aguardando}</p>
            <p className="text-xs text-red-600 font-medium">Aguardando</p>
          </div>
        </div>
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 flex items-center gap-3">
          <MessageSquare size={20} className="text-blue-500 flex-shrink-0" />
          <div>
            <p className="text-2xl font-black text-blue-700">{emAtend}</p>
            <p className="text-xs text-blue-600 font-medium">Em atendimento</p>
          </div>
        </div>
        <div className="bg-green-50 border border-green-100 rounded-xl p-3 flex items-center gap-3">
          <CheckCircle size={20} className="text-green-500 flex-shrink-0" />
          <div>
            <p className="text-2xl font-black text-green-700">{resolvidos}</p>
            <p className="text-xs text-green-600 font-medium">Resolvidos</p>
          </div>
        </div>
      </div>

      {/* Main panel */}
      <div
        className="flex bg-white rounded-xl border border-gray-200 overflow-hidden"
        style={{ height: "calc(100vh - 280px)", minHeight: 480 }}
      >
        {/* ── Left: conversation list ── */}
        <div className="w-72 border-r border-gray-100 flex flex-col flex-shrink-0">
          {/* Filter tabs */}
          <div className="px-3 py-3 border-b border-gray-100 space-y-2">
            <div className="flex gap-1 flex-wrap">
              {(["TODOS", "AGUARDANDO", "EM_ATENDIMENTO", "RESOLVIDO"] as Filtro[]).map((f) => {
                const count =
                  f === "TODOS" ? conversas.length
                  : conversas.filter((c) => c.status === f).length;
                return (
                  <button
                    key={f}
                    onClick={() => setFiltro(f)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      filtro === f ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                    }`}
                  >
                    {f === "TODOS" ? "Todos" : f === "AGUARDANDO" ? "Aguardando" : f === "EM_ATENDIMENTO" ? "Em atend." : "Resolvidos"}
                    <span className={`ml-1 text-[10px] ${filtro === f ? "opacity-70" : "text-gray-400"}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* List */}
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
                const waitMs = c.status === "AGUARDANDO" && lastMotoristaMsgTs
                  ? now - new Date(lastMotoristaMsgTs).getTime() : null;
                const unreadCount = c.mensagens.filter((m) => m.de === "MOTORISTA" && !m.lida).length;
                const isSelected = selecionadaId === c.id;

                return (
                  <button
                    key={c.id}
                    onClick={() => setSelecionadaId(c.id)}
                    className={`w-full text-left px-3 py-3 hover:bg-gray-50 transition-colors ${
                      isSelected ? "bg-blue-50 border-l-[3px] border-l-blue-600" : "border-l-[3px] border-l-transparent"
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      {/* Avatar */}
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0 ${cfg.avatar}`}>
                        {iniciais(c.motoristaNome)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1 mb-0.5">
                          <p className="text-sm font-bold text-gray-900 truncate">{c.motoristaNome}</p>
                          {unreadCount > 0 && (
                            <span className="bg-red-500 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0">
                              {unreadCount}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className={`inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full ${cfg.chip}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot} ${c.status === "AGUARDANDO" ? "animate-pulse" : ""}`} />
                            {cfg.label}
                          </span>
                        </div>
                        {lastMsg && (
                          <p className="text-xs text-gray-500 truncate">{lastMsg.texto}</p>
                        )}
                        <div className="flex items-center justify-between mt-1">
                          {waitMs !== null ? (
                            <span className="text-[11px] text-red-600 font-semibold flex items-center gap-1">
                              <Clock size={10} /> Aguardando há {formatElapsed(waitMs)}
                            </span>
                          ) : lastMsg ? (
                            <span className="text-[11px] text-gray-400">{formatDataHora(lastMsg.timestamp)}</span>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* ── Right: chat panel ── */}
        {selecionada ? (
          <div className="flex-1 flex flex-col min-w-0">
            {/* Chat header */}
            <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-black flex-shrink-0 ${statusConfig[selecionada.status].avatar}`}>
                  {iniciais(selecionada.motoristaNome)}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-bold text-gray-900">{selecionada.motoristaNome}</p>
                    <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${statusConfig[selecionada.status].chip} ${selecionada.status === "AGUARDANDO" ? "animate-pulse" : ""}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${statusConfig[selecionada.status].dot}`} />
                      {statusConfig[selecionada.status].label}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-400 flex-wrap mt-0.5">
                    <span className="flex items-center gap-1"><User size={10} /> {selecionada.motoristaCPF}</span>
                    <span className="flex items-center gap-1">
                      <Clock size={10} /> Iniciou {formatDataHora(selecionada.criadaEm)}
                    </span>
                    {selecionada.status === "AGUARDANDO" && (() => {
                      const last = [...selecionada.mensagens].reverse().find((m) => m.de === "MOTORISTA");
                      if (!last) return null;
                      const ms = now - new Date(last.timestamp).getTime();
                      return (
                        <span className="text-red-600 font-semibold flex items-center gap-1">
                          <AlertTriangle size={10} /> Aguardando há {formatElapsed(ms)}
                        </span>
                      );
                    })()}
                  </div>
                </div>
              </div>

              <div className="flex gap-2 flex-shrink-0">
                {selecionada.status !== "RESOLVIDO" ? (
                  <button
                    onClick={resolver}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-green-700 border border-green-300 rounded-lg hover:bg-green-50 transition-colors"
                  >
                    <CheckCircle size={13} /> Marcar resolvido
                  </button>
                ) : (
                  <button
                    onClick={reabrirConversa}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 border border-blue-300 rounded-lg hover:bg-blue-50 transition-colors"
                  >
                    <RotateCcw size={13} /> Reabrir
                  </button>
                )}
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-gray-50">
              {selecionada.mensagens.map((msg) => {
                const isMot = msg.de === "MOTORISTA";
                return (
                  <div key={msg.id} className={`flex ${isMot ? "justify-start" : "justify-end"}`}>
                    <div className={`max-w-[68%] rounded-2xl px-4 py-2.5 shadow-sm ${
                      isMot
                        ? "bg-white border border-gray-200 text-gray-800 rounded-bl-sm"
                        : "bg-blue-600 text-white rounded-br-sm"
                    }`}>
                      <p className={`text-[10px] font-bold mb-1 ${isMot ? "text-blue-600" : "text-blue-200"}`}>
                        {isMot ? selecionada.motoristaNome : (
                          <span className="flex items-center gap-1"><Radio size={9} /> Torre de Controle</span>
                        )}
                      </p>
                      <p className="text-sm leading-relaxed">{msg.texto}</p>
                      <div className={`flex items-center gap-2 mt-1 ${isMot ? "justify-start" : "justify-end"}`}>
                        <span className={`text-[10px] ${isMot ? "text-gray-400" : "text-blue-200"}`}>
                          {formatHora(msg.timestamp)}
                        </span>
                        {isMot && !msg.lida && (
                          <span className="text-[10px] bg-amber-400 text-amber-900 font-bold px-1.5 py-0.5 rounded-full">
                            não lida
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            {/* Reply input */}
            {selecionada.status !== "RESOLVIDO" ? (
              <div className="px-5 py-3 border-t border-gray-100 bg-white flex gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={resposta}
                  onChange={(e) => setResposta(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      enviarResposta();
                    }
                  }}
                  placeholder={`Responder para ${selecionada.motoristaNome}...`}
                  className="flex-1 border-2 border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-400"
                />
                <button
                  onClick={enviarResposta}
                  disabled={!resposta.trim() || enviando}
                  className="flex items-center gap-1.5 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  {enviando
                    ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    : <Send size={16} />
                  }
                  Enviar
                </button>
              </div>
            ) : (
              <div className="px-5 py-4 border-t border-gray-100 bg-gray-50 text-center">
                <p className="text-sm text-gray-400 flex items-center justify-center gap-2">
                  <CheckCircle size={14} className="text-green-500" />
                  Conversa marcada como resolvida
                  <button onClick={reabrirConversa} className="text-blue-600 underline font-medium">
                    Reabrir
                  </button>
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
              <p className="text-sm mt-0.5">para ver o histórico e responder ao motorista</p>
            </div>
            {aguardando > 0 && (
              <button
                onClick={() => {
                  const prim = conversas.find((c) => c.status === "AGUARDANDO");
                  if (prim) setSelecionadaId(prim.id);
                }}
                className="mt-2 flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-xl text-sm font-bold hover:bg-red-700"
              >
                <AlertTriangle size={14} />
                Ver {aguardando} aguardando
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
