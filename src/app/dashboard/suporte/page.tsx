"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  Send, MessageSquare, RefreshCw, User, RotateCcw, CheckCircle, Search,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ─── types (mirror torre-store.ts) ───────────────────────────────────────────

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

// ─── helpers ──────────────────────────────────────────────────────────────────

function iniciais(nome: string) {
  if (!nome) return "?";
  return nome.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();
}

function formatHora(iso: string) {
  try { return new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }); }
  catch { return iso; }
}

function formatElapsed(iso: string) {
  try {
    const diff = Date.now() - new Date(iso).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return "agora";
    if (m < 60) return `${m}min`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h`;
    return `${Math.floor(h / 24)}d`;
  } catch { return ""; }
}

function naoLidas(conv: TorreConversa) {
  return conv.mensagens.filter((m) => m.de === "MOTORISTA" && !m.lida).length;
}

const statusConfig: Record<StatusConversa, { label: string; cls: string; dot: string }> = {
  AGUARDANDO:     { label: "Aguardando",     cls: "bg-orange-100 text-orange-700", dot: "bg-orange-500" },
  EM_ATENDIMENTO: { label: "Em atendimento", cls: "bg-blue-100 text-blue-700",    dot: "bg-blue-500"   },
  RESOLVIDO:      { label: "Resolvido",      cls: "bg-gray-100 text-gray-500",    dot: ""              },
};

// ─── mock data — fixed timestamps, no Date.now() at module level ──────────────

const conversasMock: TorreConversa[] = [
  {
    id: "conv-1", motoristaCPF: "12345678901", motoristaNome: "Roberto Ferreira",
    status: "AGUARDANDO", criadaEm: "2026-05-22T09:00:00.000Z",
    mensagens: [
      { id: "m1-1", de: "TORRE",     texto: "Bom dia Roberto! Rota SP Centro liberada. Saída prevista às 08:30.", timestamp: "2026-05-22T09:00:00.000Z", lida: true  },
      { id: "m1-2", de: "MOTORISTA", texto: "Bom dia! Ok, já saí do armazém.",                                    timestamp: "2026-05-22T09:30:00.000Z", lida: true  },
      { id: "m1-3", de: "TORRE",     texto: "Atenção: trânsito pesado na Av. Paulista. Recomendo desviar pela Rua Augusta.", timestamp: "2026-05-22T10:00:00.000Z", lida: true },
      { id: "m1-4", de: "MOTORISTA", texto: "Entendido, já estou desviando.",                                     timestamp: "2026-05-22T10:12:00.000Z", lida: true  },
      { id: "m1-5", de: "MOTORISTA", texto: "URGENTE: pneu furado na Rua Augusta, 890. Preciso de suporte.",      timestamp: "2026-05-22T11:30:00.000Z", lida: false },
    ],
  },
  {
    id: "conv-2", motoristaCPF: "98765432100", motoristaNome: "Paulo Santos",
    status: "EM_ATENDIMENTO", criadaEm: "2026-05-22T10:00:00.000Z",
    mensagens: [
      { id: "m2-1", de: "MOTORISTA", texto: "O endereço do pedido NATU14937102 parece estar errado no sistema.", timestamp: "2026-05-22T10:00:00.000Z", lida: true },
      { id: "m2-2", de: "TORRE",     texto: "Verificando aqui, Paulo. Um momento.",                              timestamp: "2026-05-22T10:02:00.000Z", lida: true },
      { id: "m2-3", de: "TORRE",     texto: "Confirmado: endereço correto é Rua Augusta, 890 — CEP 01320-010.",  timestamp: "2026-05-22T10:08:00.000Z", lida: true },
    ],
  },
  {
    id: "conv-3", motoristaCPF: "11122233344", motoristaNome: "Marcos Oliveira",
    status: "RESOLVIDO", criadaEm: "2026-05-22T07:00:00.000Z",
    mensagens: [
      { id: "m3-1", de: "MOTORISTA", texto: "Não consegui entregar o pedido, destinatário ausente após 3 tentativas.", timestamp: "2026-05-22T07:00:00.000Z", lida: true },
      { id: "m3-2", de: "TORRE",     texto: "Registre o insucesso no app: 'Destinatário ausente' e devolva à base.", timestamp: "2026-05-22T07:10:00.000Z", lida: true },
      { id: "m3-3", de: "MOTORISTA", texto: "Feito! Registrado no app, estou voltando pra base.",                    timestamp: "2026-05-22T07:30:00.000Z", lida: true },
      { id: "m3-4", de: "TORRE",     texto: "Perfeito! Ocorrência registrada. Pode seguir com as demais entregas.",   timestamp: "2026-05-22T07:35:00.000Z", lida: true },
    ],
  },
  {
    id: "conv-4", motoristaCPF: "44455566677", motoristaNome: "Ana Costa",
    status: "AGUARDANDO", criadaEm: "2026-05-22T11:50:00.000Z",
    mensagens: [
      { id: "m4-1", de: "MOTORISTA", texto: "Meu app travou, consigo registrar pelo painel?", timestamp: "2026-05-22T11:50:00.000Z", lida: false },
    ],
  },
];

// ─── TorreSection ─────────────────────────────────────────────────────────────

function TorreSection() {
  const [conversas, setConversas] = useState<TorreConversa[]>(conversasMock);
  const [filtro, setFiltro]       = useState<FiltroTorre>("TODOS");
  const [search, setSearch]       = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(conversasMock[0]?.id ?? null);
  const [novaMensagem, setNovaMensagem] = useState("");
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const selected = conversas.find((c) => c.id === selectedId) ?? null;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [selected?.mensagens.length]);

  const fetchConversas = useCallback(async () => {
    try {
      const res = await fetch("/api/torre");
      if (res.ok) {
        const data: TorreConversa[] = await res.json();
        if (Array.isArray(data) && data.length > 0) setConversas(data);
      }
    } catch { /* offline — keep mock */ }
  }, []);

  useEffect(() => {
    fetchConversas();
    const interval = setInterval(fetchConversas, 10000);
    return () => clearInterval(interval);
  }, [fetchConversas]);

  async function handleSend() {
    if (!selected || !novaMensagem.trim()) return;
    setSending(true);
    const msg: TorreMensagem = {
      id: `local-${Date.now()}`,
      de: "TORRE",
      texto: novaMensagem.trim(),
      timestamp: new Date().toISOString(),
      lida: true,
    };
    setConversas((prev) => prev.map((c) =>
      c.id === selected.id
        ? { ...c, mensagens: [...c.mensagens, msg], status: "EM_ATENDIMENTO" }
        : c
    ));
    setNovaMensagem("");
    try {
      await fetch(`/api/torre/${selected.motoristaCPF}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reply", texto: msg.texto }),
      });
    } catch { /* offline */ }
    setSending(false);
  }

  async function handleResolve() {
    if (!selected) return;
    setConversas((prev) => prev.map((c) => c.id === selected.id ? { ...c, status: "RESOLVIDO" } : c));
    try {
      await fetch(`/api/torre/${selected.motoristaCPF}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "resolve" }),
      });
    } catch { /* offline */ }
  }

  async function handleReopen() {
    if (!selected) return;
    setConversas((prev) => prev.map((c) => c.id === selected.id ? { ...c, status: "AGUARDANDO" } : c));
    try {
      await fetch(`/api/torre/${selected.motoristaCPF}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reopen" }),
      });
    } catch { /* offline */ }
  }

  const filtered = conversas.filter((c) => {
    const matchFiltro = filtro === "TODOS" || c.status === filtro;
    const q = search.toLowerCase();
    const matchSearch = !q
      || c.motoristaNome.toLowerCase().includes(q)
      || c.motoristaCPF.includes(q);
    return matchFiltro && matchSearch;
  });

  return (
    <div className="flex gap-4" style={{ height: "calc(100vh - 200px)", minHeight: 500 }}>
      {/* Left panel — conversation list */}
      <div className="w-80 flex-shrink-0 bg-white border border-gray-200 rounded-xl flex flex-col overflow-hidden">
        <div className="p-3 border-b border-gray-100 space-y-2">
          <div className="relative">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar motorista..."
              className="w-full pl-7 pr-3 py-1.5 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
          </div>
          <div className="flex gap-1">
            {(["TODOS", "AGUARDANDO", "EM_ATENDIMENTO", "RESOLVIDO"] as FiltroTorre[]).map((f) => (
              <button
                key={f}
                onClick={() => setFiltro(f)}
                className={cn(
                  "flex-1 py-1 text-[10px] font-semibold rounded-lg transition-colors truncate px-0.5",
                  filtro === f ? "bg-blue-600 text-white" : "text-gray-500 hover:bg-gray-100"
                )}
              >
                {f === "TODOS" ? "Todos" : f === "EM_ATENDIMENTO" ? "Atend." : statusConfig[f as StatusConversa].label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
          {filtered.map((conv) => {
            const isSelected = conv.id === selectedId;
            const unread = naoLidas(conv);
            const lastMsg = conv.mensagens.at(-1);
            return (
              <button
                key={conv.id}
                onClick={() => {
                  setSelectedId(conv.id);
                  setConversas((prev) => prev.map((c) =>
                    c.id === conv.id
                      ? { ...c, mensagens: c.mensagens.map((m) => ({ ...m, lida: true })) }
                      : c
                  ));
                }}
                className={cn(
                  "w-full text-left px-3 py-3 hover:bg-gray-50 transition-colors border-l-[3px]",
                  isSelected ? "bg-blue-50/60 border-l-blue-600" : "border-l-transparent"
                )}
              >
                <div className="flex items-start gap-2.5">
                  <div className="relative flex-shrink-0">
                    <div className="w-9 h-9 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-xs font-bold">
                      {iniciais(conv.motoristaNome)}
                    </div>
                    {statusConfig[conv.status].dot && (
                      <div className={cn("absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white", statusConfig[conv.status].dot)} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <p className="text-xs font-bold text-gray-900 truncate">{conv.motoristaNome}</p>
                      <span className="text-[10px] text-gray-400 flex-shrink-0 ml-1">
                        {formatElapsed(lastMsg?.timestamp ?? conv.criadaEm)}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-500 truncate">{lastMsg?.texto ?? ""}</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className={cn("text-[9px] px-1.5 py-0.5 rounded-full font-semibold", statusConfig[conv.status].cls)}>
                        {statusConfig[conv.status].label}
                      </span>
                      {unread > 0 && (
                        <span className="ml-auto bg-blue-600 text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center flex-shrink-0">
                          {unread}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
          {filtered.length === 0 && (
            <div className="py-10 text-center text-gray-400">
              <MessageSquare size={24} className="mx-auto mb-2 opacity-30" />
              <p className="text-xs">Nenhuma conversa</p>
            </div>
          )}
        </div>
      </div>

      {/* Right panel — chat */}
      {selected ? (
        <div className="flex-1 bg-white border border-gray-200 rounded-xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-sm font-bold">
                {iniciais(selected.motoristaNome)}
              </div>
              <div>
                <p className="font-bold text-gray-900 text-sm">{selected.motoristaNome}</p>
                <p className="text-xs text-gray-400">{selected.motoristaCPF}</p>
              </div>
              <span className={cn("text-[10px] px-2 py-0.5 rounded-full font-semibold", statusConfig[selected.status].cls)}>
                {statusConfig[selected.status].label}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {selected.status !== "RESOLVIDO" ? (
                <button
                  onClick={handleResolve}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 text-white text-xs font-semibold rounded-lg hover:bg-green-700 transition-colors"
                >
                  <CheckCircle size={13} /> Resolver
                </button>
              ) : (
                <button
                  onClick={handleReopen}
                  className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 text-gray-600 text-xs font-semibold rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <RotateCcw size={13} /> Reabrir
                </button>
              )}
              <button
                onClick={fetchConversas}
                className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                title="Atualizar"
              >
                <RefreshCw size={13} className="text-gray-400" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 bg-gray-50/40">
            {selected.mensagens.map((msg) => {
              const isTorre = msg.de === "TORRE";
              return (
                <div key={msg.id} className={cn("flex gap-2.5", isTorre ? "flex-row-reverse" : "flex-row")}>
                  {!isTorre && (
                    <div className="w-7 h-7 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5">
                      {iniciais(selected.motoristaNome)}
                    </div>
                  )}
                  {isTorre && (
                    <div className="w-7 h-7 bg-gray-200 text-gray-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <User size={12} />
                    </div>
                  )}
                  <div className={cn(
                    "max-w-[70%] px-3.5 py-2 rounded-2xl text-sm",
                    isTorre
                      ? "bg-blue-600 text-white rounded-tr-sm"
                      : "bg-white text-gray-900 border border-gray-200 rounded-tl-sm shadow-sm"
                  )}>
                    <p>{msg.texto}</p>
                    <p className={cn("text-[10px] mt-0.5", isTorre ? "text-blue-200" : "text-gray-400")}>
                      {formatHora(msg.timestamp)}
                    </p>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="px-4 py-3 border-t border-gray-100 flex-shrink-0">
            {selected.status === "RESOLVIDO" ? (
              <p className="text-center text-xs text-gray-400 py-1">
                Conversa resolvida — reabra para enviar mensagens
              </p>
            ) : (
              <div className="flex gap-2 items-end">
                <textarea
                  value={novaMensagem}
                  onChange={(e) => setNovaMensagem(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
                  }}
                  placeholder="Digite uma mensagem..."
                  rows={2}
                  className="flex-1 border border-gray-200 rounded-xl px-3.5 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-300"
                />
                <button
                  onClick={handleSend}
                  disabled={!novaMensagem.trim() || sending}
                  className="p-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-colors flex-shrink-0"
                >
                  {sending
                    ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    : <Send size={16} />
                  }
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 bg-white border border-gray-200 rounded-xl flex items-center justify-center">
          <div className="text-center text-gray-400">
            <MessageSquare size={40} className="mx-auto mb-3 opacity-20" />
            <p className="text-sm font-medium">Selecione uma conversa</p>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── page ─────────────────────────────────────────────────────────────────────

export default function SuportePage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-black text-gray-900">Suporte</h1>
        <p className="text-xs text-gray-400 mt-0.5">Atendimento e comunicação com motoristas</p>
      </div>
      <TorreSection />
    </div>
  );
}
