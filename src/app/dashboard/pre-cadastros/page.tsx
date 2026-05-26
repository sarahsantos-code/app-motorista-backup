"use client";

import { useState, useEffect, useCallback } from "react";
import {
  UserPlus, CheckCircle, XCircle, AlertCircle, Clock, Search,
  ChevronDown, ChevronUp, MessageSquare, RefreshCw,
  Eye, Download, Trash2, X,
} from "lucide-react";
import { StatCard } from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import type { PreCadastroEntry, PreCadastroStatus } from "@/lib/pre-cadastros-store";

// ─── pré-cadastros config ─────────────────────────────────────────────────────

const STATUS_CONFIG: Record<PreCadastroStatus, { label: string; color: string; icon: React.ElementType }> = {
  PENDENTE:  { label: "Pendente",  color: "bg-yellow-100 text-yellow-700",  icon: Clock        },
  APROVADO:  { label: "Aprovado",  color: "bg-green-100 text-green-700",    icon: CheckCircle  },
  REJEITADO: { label: "Rejeitado", color: "bg-red-100 text-red-700",        icon: XCircle      },
  CORRECAO:  { label: "Correção",  color: "bg-orange-100 text-orange-700",  icon: AlertCircle  },
};

const STATUS_FILTERS: { value: PreCadastroStatus | ""; label: string }[] = [
  { value: "", label: "Todos" },
  { value: "PENDENTE", label: "Pendentes" },
  { value: "CORRECAO", label: "Correção" },
  { value: "APROVADO", label: "Aprovados" },
  { value: "REJEITADO", label: "Rejeitados" },
];

// ─── documentos types / mock ──────────────────────────────────────────────────

type DocStatus = "pendente" | "aprovado" | "rejeitado" | "reenvio_solicitado";

interface Documento {
  url: string;
  uploadedAt: Date;
  status: DocStatus;
  motivoRejeicao?: string;
}

const docStatusConfig: Record<DocStatus, { label: string; cls: string }> = {
  pendente:           { label: "Pendente Análise",   cls: "bg-yellow-100 text-yellow-700" },
  aprovado:           { label: "Aprovado",            cls: "bg-green-100 text-green-700"  },
  rejeitado:          { label: "Rejeitado",           cls: "bg-red-100 text-red-700"      },
  reenvio_solicitado: { label: "Reenvio Solicitado",  cls: "bg-blue-100 text-blue-700"    },
};

const MOTIVOS_REJEICAO = ["Documento ilegível", "Documento vencido", "Documento incompleto", "Não é o documento correto", "Outro motivo"];

const CIDADES_RS = [
  "Alvorada", "Araricá", "Arroio dos Ratos", "Cachoeirinha", "Campo Bom",
  "Canoas", "Capela de Santana", "Charqueadas", "Dois Irmãos", "Eldorado do Sul",
  "Esteio", "Estância Velha", "Glorinha", "Gravataí", "Guaíba",
  "Igrejinha", "Ivoti", "Montenegro", "Nova Hartz", "Nova Santa Rita",
  "Novo Hamburgo", "Parobé", "Portão", "Porto Alegre",
];

type Regiao = "Porto Alegre" | "Caxias" | "Litoral";

interface MotoristaDoc {
  id: string;
  nome: string;
  cpf: string;
  placa: string;
  veiculo: string;
  criadoEm: Date;
  regiao: Regiao;
  cnh: Documento;
  crlv: Documento;
}

const motoristaDocsMock: MotoristaDoc[] = [
  { id: "1", nome: "João Silva",     cpf: "123.456.789-00", placa: "ABC-1234", veiculo: "Fiat Uno",       criadoEm: new Date("2025-04-10"), regiao: "Porto Alegre", cnh: { url: "#", uploadedAt: new Date("2025-04-10"), status: "aprovado" }, crlv: { url: "#", uploadedAt: new Date("2025-04-10"), status: "aprovado" } },
  { id: "2", nome: "Pedro Lima",     cpf: "234.567.890-11", placa: "DEF-5678", veiculo: "VW Gol",         criadoEm: new Date("2025-04-15"), regiao: "Caxias",       cnh: { url: "#", uploadedAt: new Date("2025-04-15"), status: "aprovado" }, crlv: { url: "#", uploadedAt: new Date("2025-05-08"), status: "pendente" } },
  { id: "3", nome: "Carlos Moraes",  cpf: "345.678.901-22", placa: "GHI-9012", veiculo: "Honda CG 160",   criadoEm: new Date("2025-05-01"), regiao: "Litoral",      cnh: { url: "#", uploadedAt: new Date("2025-05-01"), status: "rejeitado", motivoRejeicao: "Documento ilegível" }, crlv: { url: "#", uploadedAt: new Date("2025-05-01"), status: "aprovado" } },
  { id: "4", nome: "Marcos Ribeiro", cpf: "456.789.012-33", placa: "JKL-3456", veiculo: "Renault Kwid",   criadoEm: new Date("2025-05-10"), regiao: "Porto Alegre", cnh: { url: "#", uploadedAt: new Date("2025-05-10"), status: "pendente" }, crlv: { url: "#", uploadedAt: new Date("2025-05-10"), status: "pendente" } },
];


// ─── documentos section ───────────────────────────────────────────────────────

function DocumentosSection() {
  const [motoristas, setMotoristas] = useState<MotoristaDoc[]>(motoristaDocsMock);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"todos" | DocStatus>("todos");
  const [regiaoFilter, setRegiaoFilter] = useState<"" | Regiao>("");
  const [selected, setSelected] = useState<MotoristaDoc | null>(null);
  const [rejectModal, setRejectModal] = useState<{ docKey: "cnh" | "crlv" } | null>(null);
  const [reenvioModal, setReenvioModal] = useState<{ docKey: "cnh" | "crlv" } | null>(null);
  const [motivoSelecionado, setMotivoSelecionado] = useState("");
  const [motivoDetalhe, setMotivoDetalhe] = useState("");
  const [solicitarReenvioAuto, setSolicitarReenvioAuto] = useState(false);
  const [reenvioMsg, setReenvioMsg] = useState("");
  const [notifSMS, setNotifSMS] = useState(false);

  function countForStatus(s: DocStatus) {
    return motoristas.filter((m) => m.cnh.status === s || m.crlv.status === s).length;
  }

  const docFilters: { key: "todos" | DocStatus; label: string }[] = [
    { key: "todos", label: "Todos" },
    { key: "pendente", label: "Pendentes" },
    { key: "aprovado", label: "Aprovados" },
    { key: "rejeitado", label: "Rejeitados" },
    { key: "reenvio_solicitado", label: "Reenvio" },
  ];

  const filtered = motoristas.filter((m) => {
    const matchSearch = m.nome.toLowerCase().includes(search.toLowerCase()) || m.cpf.includes(search);
    const matchFilter = filter === "todos" || m.cnh.status === filter || m.crlv.status === filter;
    const matchRegiao = !regiaoFilter || m.regiao === regiaoFilter;
    return matchSearch && matchFilter && matchRegiao;
  });

  function updateDoc(id: string, docKey: "cnh" | "crlv", patch: Partial<Documento>) {
    setMotoristas((prev) => prev.map((m) => m.id === id ? { ...m, [docKey]: { ...m[docKey], ...patch } } : m));
    if (selected?.id === id) setSelected((s) => s ? { ...s, [docKey]: { ...s[docKey], ...patch } } : s);
  }

  function handleAprovar(docKey: "cnh" | "crlv") {
    if (!selected) return;
    updateDoc(selected.id, docKey, { status: "aprovado", motivoRejeicao: undefined });
  }

  function handleRejeitar() {
    if (!selected || !rejectModal || !motivoSelecionado) return;
    updateDoc(selected.id, rejectModal.docKey, {
      status: solicitarReenvioAuto ? "reenvio_solicitado" : "rejeitado",
      motivoRejeicao: motivoSelecionado + (motivoDetalhe ? `: ${motivoDetalhe}` : ""),
    });
    setRejectModal(null); setMotivoSelecionado(""); setMotivoDetalhe(""); setSolicitarReenvioAuto(false);
  }

  function handleReenvio() {
    if (!selected || !reenvioModal) return;
    updateDoc(selected.id, reenvioModal.docKey, { status: "reenvio_solicitado" });
    setReenvioModal(null); setReenvioMsg(""); setNotifSMS(false);
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard title="Total Motoristas" value={motoristas.length} subtitle="Cadastrados" icon={CheckCircle} color="blue" />
        <StatCard title="Pendentes" value={countForStatus("pendente")} subtitle="Aguardando análise" icon={ChevronDown} color="yellow" />
        <StatCard title="Aprovados" value={countForStatus("aprovado")} subtitle="Documentos válidos" icon={CheckCircle} color="green" />
        <StatCard title="Rejeitados" value={countForStatus("rejeitado")} subtitle="Requer ação" icon={XCircle} color="red" />
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Buscar por nome ou CPF..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 bg-white" />
        </div>
        <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
          {docFilters.map(({ key, label }) => {
            const count = key === "todos" ? motoristas.length : countForStatus(key as DocStatus);
            return (
              <button key={key} onClick={() => setFilter(key)} className={cn("px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap", filter === key ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700")}>
                {label}
                {count > 0 && <span className={cn("ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold", filter === key ? "bg-blue-100 text-blue-700" : "bg-gray-200 text-gray-600")}>{count}</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filtro de região */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-400 font-medium">Região:</span>
        {(["", "Porto Alegre", "Caxias", "Litoral"] as ("" | Regiao)[]).map((r) => (
          <button
            key={r || "todas"}
            onClick={() => setRegiaoFilter(r)}
            className={cn("text-xs px-3 py-1.5 rounded-full font-medium transition-colors border",
              regiaoFilter === r
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-gray-600 border-gray-200 hover:border-gray-300"
            )}
          >
            {r || "Todas"}
            {r && <span className="ml-1.5 text-[10px] opacity-70">{motoristas.filter(m => m.regiao === r).length}</span>}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                {["Motorista", "CPF", "Veículo / Placa", "Região", "CNH", "CRLV", "Cadastro", ""].map((h) => (
                  <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-10 text-gray-400 text-sm">Nenhum motorista encontrado</td></tr>
              ) : (
                filtered.map((m) => (
                  <tr key={m.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 font-semibold text-xs">
                          {m.nome.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                        </div>
                        <span className="font-medium text-gray-900 text-sm">{m.nome}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-sm text-gray-600">{m.cpf}</td>
                    <td className="px-5 py-3"><p className="text-sm text-gray-700">{m.veiculo}</p><p className="text-xs font-mono text-gray-400">{m.placa}</p></td>
                    <td className="px-5 py-3">
                      <span className={cn("text-xs font-semibold px-2 py-0.5 rounded-full",
                        m.regiao === "Porto Alegre" ? "bg-blue-100 text-blue-700" :
                        m.regiao === "Caxias" ? "bg-purple-100 text-purple-700" :
                        "bg-teal-100 text-teal-700"
                      )}>{m.regiao}</span>
                    </td>
                    <td className="px-5 py-3"><Badge className={docStatusConfig[m.cnh.status].cls}>{docStatusConfig[m.cnh.status].label}</Badge></td>
                    <td className="px-5 py-3"><Badge className={docStatusConfig[m.crlv.status].cls}>{docStatusConfig[m.crlv.status].label}</Badge></td>
                    <td className="px-5 py-3 text-xs text-gray-400">{m.criadoEm.toLocaleDateString("pt-BR")}</td>
                    <td className="px-5 py-3">
                      <button onClick={() => setSelected(m)} className="text-xs text-blue-600 font-medium hover:text-blue-700 whitespace-nowrap">Ver Documentos</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Document drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm px-0 sm:px-4">
          <div className="w-full sm:max-w-2xl bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex items-start justify-between p-6 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 font-bold text-base">
                  {selected.nome.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                </div>
                <div>
                  <h2 className="font-bold text-gray-900 text-lg">{selected.nome}</h2>
                  <p className="text-sm text-gray-500">{selected.cpf} · {selected.criadoEm.toLocaleDateString("pt-BR")}</p>
                </div>
              </div>
              <button onClick={() => setSelected(null)} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
                <XCircle size={20} className="text-gray-400" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              {(["cnh", "crlv"] as const).map((docKey) => {
                const doc = selected[docKey];
                const cfg = docStatusConfig[doc.status];
                return (
                  <div key={docKey} className="border border-gray-200 rounded-2xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <p className="font-semibold text-gray-900">{docKey === "cnh" ? "CNH — Carteira de Motorista" : "CRLV — Documento do Veículo"}</p>
                      <Badge className={cfg.cls}>{cfg.label}</Badge>
                    </div>
                    <p className="text-xs text-gray-400 mb-3">
                      Enviado em {doc.uploadedAt.toLocaleDateString("pt-BR")}
                      {doc.motivoRejeicao && <> · <span className="text-red-600">Motivo: {doc.motivoRejeicao}</span></>}
                    </p>
                    <div className="w-full h-20 bg-gray-50 rounded-xl flex items-center justify-center mb-3 border border-dashed border-gray-200">
                      <div className="text-center">
                        <div className="w-8 h-10 bg-red-100 rounded mx-auto mb-1 flex items-center justify-center">
                          <span className="text-red-600 text-[9px] font-bold">PDF</span>
                        </div>
                        <p className="text-xs text-gray-400">documento.pdf</p>
                      </div>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      <button className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 text-gray-600 hover:bg-gray-50 rounded-lg text-xs font-medium"><Eye size={13} /> Visualizar</button>
                      <button className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 text-gray-600 hover:bg-gray-50 rounded-lg text-xs font-medium"><Download size={13} /> Baixar</button>
                      {doc.status !== "aprovado" && (
                        <button onClick={() => handleAprovar(docKey)} className="flex items-center gap-1.5 px-3 py-1.5 border border-green-200 text-green-600 hover:bg-green-50 rounded-lg text-xs font-medium"><CheckCircle size={13} /> Aprovar</button>
                      )}
                      {doc.status !== "rejeitado" && doc.status !== "reenvio_solicitado" && (
                        <button onClick={() => setRejectModal({ docKey })} className="flex items-center gap-1.5 px-3 py-1.5 border border-red-200 text-red-600 hover:bg-red-50 rounded-lg text-xs font-medium"><XCircle size={13} /> Rejeitar</button>
                      )}
                      {doc.status !== "reenvio_solicitado" && (
                        <button onClick={() => { setReenvioMsg(`Olá ${selected.nome}, por favor reenvie o ${docKey === "cnh" ? "CNH" : "CRLV"}.`); setReenvioModal({ docKey }); }} className="flex items-center gap-1.5 px-3 py-1.5 border border-blue-200 text-blue-600 hover:bg-blue-50 rounded-lg text-xs font-medium"><RefreshCw size={13} /> Solicitar Reenvio</button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Reject modal */}
      {rejectModal && selected && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl">
            <h3 className="font-bold text-gray-900 text-lg mb-4">Rejeitar Documento</h3>
            <div className="mb-3">
              <label className="text-sm font-medium text-gray-700 mb-2 block">Motivo</label>
              <select value={motivoSelecionado} onChange={(e) => setMotivoSelecionado(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-400 bg-white">
                <option value="">Selecione...</option>
                {MOTIVOS_REJEICAO.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div className="mb-4">
              <label className="text-sm font-medium text-gray-700 mb-2 block">Descrição detalhada</label>
              <textarea rows={3} placeholder="Descreva o problema..." value={motivoDetalhe} onChange={(e) => setMotivoDetalhe(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm resize-none focus:outline-none focus:border-blue-400" />
            </div>
            <label className="flex items-center gap-2 mb-5 cursor-pointer text-sm text-gray-600">
              <input type="checkbox" checked={solicitarReenvioAuto} onChange={(e) => setSolicitarReenvioAuto(e.target.checked)} className="rounded" />
              Solicitar reenvio automaticamente
            </label>
            <div className="flex gap-3">
              <button onClick={() => { setRejectModal(null); setMotivoSelecionado(""); setMotivoDetalhe(""); }} className="flex-1 py-3 border border-gray-200 text-gray-700 font-medium rounded-xl text-sm">Cancelar</button>
              <button onClick={handleRejeitar} className="flex-1 py-3 bg-red-600 text-white font-bold rounded-xl text-sm hover:bg-red-700">Confirmar Rejeição</button>
            </div>
          </div>
        </div>
      )}

      {/* Reenvio modal */}
      {reenvioModal && selected && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl">
            <h3 className="font-bold text-gray-900 text-lg mb-4">Solicitar Reenvio</h3>
            <div className="mb-4">
              <label className="text-sm font-medium text-gray-700 mb-2 block">Mensagem para o motorista</label>
              <textarea rows={4} value={reenvioMsg} onChange={(e) => setReenvioMsg(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm resize-none focus:outline-none focus:border-blue-400" />
            </div>
            <label className="flex items-center gap-2 mb-5 cursor-pointer text-sm text-gray-600">
              <input type="checkbox" checked={notifSMS} onChange={(e) => setNotifSMS(e.target.checked)} className="rounded" />
              Notificar via SMS também
            </label>
            <div className="flex gap-3">
              <button onClick={() => { setReenvioModal(null); setReenvioMsg(""); setNotifSMS(false); }} className="flex-1 py-3 border border-gray-200 text-gray-700 font-medium rounded-xl text-sm">Cancelar</button>
              <button onClick={handleReenvio} className="flex-1 py-3 bg-blue-600 text-white font-bold rounded-xl text-sm hover:bg-blue-700">Enviar Solicitação</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── pré-cadastros section ────────────────────────────────────────────────────

function PreCadastrosSection() {
  const [items, setItems] = useState<PreCadastroEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<PreCadastroStatus | "">("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [actionModal, setActionModal] = useState<{ item: PreCadastroEntry; action: "APROVAR" | "REJEITAR" | "CORRECAO" } | null>(null);
  const [modalObs, setModalObs] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchItems = useCallback(async () => {
    try {
      const res = await fetch("/api/pre-cadastros");
      if (res.ok) setItems(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
    const interval = setInterval(fetchItems, 15000);
    return () => clearInterval(interval);
  }, [fetchItems]);

  async function handleAction() {
    if (!actionModal) return;
    const { item, action } = actionModal;
    const newStatus: PreCadastroStatus = action === "APROVAR" ? "APROVADO" : action === "REJEITAR" ? "REJEITADO" : "CORRECAO";
    setSaving(true);
    try {
      const res = await fetch(`/api/pre-cadastros/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus, observacaoInterna: modalObs || undefined }),
      });
      if (res.ok) {
        const updated: PreCadastroEntry = await res.json();
        setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
      }
    } finally {
      setSaving(false); setActionModal(null); setModalObs("");
    }
  }

  const pending = items.filter((i) => i.status === "PENDENTE").length;
  const approved = items.filter((i) => i.status === "APROVADO").length;
  const rejected = items.filter((i) => i.status === "REJEITADO").length;
  const correction = items.filter((i) => i.status === "CORRECAO").length;

  const filtered = items.filter((i) => {
    const matchStatus = !statusFilter || i.status === statusFilter;
    const matchSearch = !search || i.nome.toLowerCase().includes(search.toLowerCase()) || i.placa.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div />
        <button onClick={() => { setLoading(true); fetchItems(); }} className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 px-3 py-1.5 border border-gray-200 rounded-lg transition-colors">
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} /> Atualizar
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard title="Pendentes" value={pending} subtitle="aguardando revisão" icon={Clock} color={pending > 0 ? "yellow" : "green"} />
        <StatCard title="Aprovados" value={approved} subtitle="este mês" icon={CheckCircle} color="green" />
        <StatCard title="Correção" value={correction} subtitle="documentação" icon={AlertCircle} color="yellow" />
        <StatCard title="Rejeitados" value={rejected} subtitle="não aprovados" icon={XCircle} color="red" />
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((f) => (
          <button key={f.value} onClick={() => setStatusFilter(f.value)} className={cn("text-xs px-3 py-1.5 rounded-full font-medium transition-colors", statusFilter === f.value ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200")}>
            {f.label}
          </button>
        ))}
      </div>

      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input type="text" placeholder="Buscar por nome ou placa..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300" />
      </div>

      <div className="space-y-3">
        {loading && items.length === 0 && (
          <div className="text-center py-10 text-gray-400">
            <RefreshCw size={24} className="mx-auto mb-2 animate-spin" />
            <p className="text-sm">Carregando...</p>
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="text-center py-10 text-gray-400">
            <UserPlus size={32} className="mx-auto mb-2" />
            <p className="text-sm">Nenhum pré-cadastro encontrado</p>
          </div>
        )}

        {filtered.map((item) => {
          const cfg = STATUS_CONFIG[item.status];
          const StatusIcon = cfg.icon;
          const isExpanded = expandedId === item.id;
          const allDocs = Object.values(item.documentos).every(Boolean);

          return (
            <div key={item.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <button className="flex items-start gap-3 text-left flex-1" onClick={() => setExpandedId(isExpanded ? null : item.id)}>
                    <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-sm font-bold text-blue-600 flex-shrink-0">
                      {item.nome.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-gray-900">{item.nome}</p>
                        <Badge className={cfg.color}>{cfg.label}</Badge>
                        {!allDocs && <Badge className="bg-orange-100 text-orange-700">Doc. incompleto</Badge>}
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">{item.tipoVeiculo} · {item.placa} · {item.telefone}</p>
                      <p className="text-xs text-gray-400">
                        {new Date(item.dataCadastro).toLocaleDateString("pt-BR")}
                        {item.disponibilidade?.length > 0 && ` · ${item.disponibilidade.join(", ")}`}
                        {(item as any).cidadesInteresse?.length > 0 && ` · Cidades: ${(item as any).cidadesInteresse.join(", ")}`}
                      </p>
                    </div>
                    {isExpanded ? <ChevronUp size={16} className="text-gray-400 mt-1 flex-shrink-0" /> : <ChevronDown size={16} className="text-gray-400 mt-1 flex-shrink-0" />}
                  </button>
                </div>

                {isExpanded && (
                  <div className="mt-4 space-y-4 border-t border-gray-100 pt-4">
                    {(item.email || item.marcaModelo || item.experiencia) && (
                      <div className="grid grid-cols-2 gap-3 text-xs text-gray-600">
                        {item.email && <div><span className="font-medium text-gray-400">E-mail: </span>{item.email}</div>}
                        {item.marcaModelo && <div><span className="font-medium text-gray-400">Veículo: </span>{item.marcaModelo} {item.anoFabricacao}</div>}
                        {item.experiencia && <div className="col-span-2"><span className="font-medium text-gray-400">Experiência: </span>{item.experiencia}</div>}
                      </div>
                    )}

                    <div>
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Documentos</p>
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        {([{ key: "cnh" as const, label: "CNH" }, { key: "docVeiculo" as const, label: "Doc. veículo" }, { key: "comprovanteEndereco" as const, label: "Comprovante" }]).map(({ key, label }) => {
                          const ok = item.documentos[key];
                          return (
                            <div key={key} className={cn("flex items-center gap-1.5 px-2 py-1.5 rounded-lg font-medium", ok ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600")}>
                              {ok ? <CheckCircle size={12} /> : <XCircle size={12} />}
                              {label}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {item.observacaoInterna && (
                      <div className="bg-orange-50 rounded-xl px-3 py-2.5 text-sm text-orange-700">
                        <MessageSquare size={12} className="inline mr-1.5" />
                        {item.observacaoInterna}
                      </div>
                    )}

                    {(item.status === "PENDENTE" || item.status === "CORRECAO") ? (
                      <div className="flex gap-2 flex-wrap">
                        <button onClick={() => setActionModal({ item, action: "APROVAR" })} className="flex items-center gap-1.5 px-3 py-2 bg-green-600 text-white rounded-lg text-xs font-semibold hover:bg-green-700"><CheckCircle size={12} /> Aprovar</button>
                        <button onClick={() => { setModalObs(""); setActionModal({ item, action: "CORRECAO" }); }} className="flex items-center gap-1.5 px-3 py-2 bg-orange-500 text-white rounded-lg text-xs font-semibold hover:bg-orange-600"><AlertCircle size={12} /> Pedir correção</button>
                        <button onClick={() => { setModalObs(""); setActionModal({ item, action: "REJEITAR" }); }} className="flex items-center gap-1.5 px-3 py-2 bg-red-600 text-white rounded-lg text-xs font-semibold hover:bg-red-700"><XCircle size={12} /> Rejeitar</button>
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400 italic">Status final — nenhuma ação disponível</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {actionModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="text-lg font-bold text-gray-900 mb-1">
              {actionModal.action === "APROVAR" ? "Aprovar pré-cadastro" : actionModal.action === "REJEITAR" ? "Rejeitar pré-cadastro" : "Solicitar correção"}
            </h2>
            <p className="text-sm text-gray-500 mb-4">{actionModal.item.nome}</p>
            {actionModal.action !== "APROVAR" && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {actionModal.action === "REJEITAR" ? "Motivo da rejeição *" : "Descreva o que precisa ser corrigido *"}
                </label>
                <textarea value={modalObs} onChange={(e) => setModalObs(e.target.value)} placeholder={actionModal.action === "REJEITAR" ? "Ex: Veículo fora do padrão..." : "Ex: CNH ilegível, reenvie..."} rows={3} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none" />
              </div>
            )}
            {actionModal.action === "APROVAR" && (
              <div className="bg-green-50 rounded-xl p-3 mb-4 text-sm text-green-700">O motorista será ativado e receberá acesso ao app.</div>
            )}
            <div className="flex gap-3">
              <button onClick={() => setActionModal(null)} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 font-medium">Cancelar</button>
              <button onClick={handleAction} disabled={saving || (actionModal.action !== "APROVAR" && !modalObs.trim())} className={cn("flex-1 py-2.5 rounded-xl text-sm text-white font-medium disabled:opacity-50", actionModal.action === "APROVAR" ? "bg-green-600 hover:bg-green-700" : actionModal.action === "REJEITAR" ? "bg-red-600 hover:bg-red-700" : "bg-orange-500 hover:bg-orange-600")}>
                {saving ? "Salvando..." : "Confirmar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── unified drawer ───────────────────────────────────────────────────────────

function MotoristaDrawer({
  item,
  docEntry,
  onClose,
  onUpdateDoc,
  onAction,
  onDelete,
}: {
  item: PreCadastroEntry;
  docEntry: MotoristaDoc | undefined;
  onClose: () => void;
  onUpdateDoc: (docKey: "cnh" | "crlv", patch: Partial<Documento>) => void;
  onAction: (action: "APROVAR" | "REJEITAR" | "CORRECAO") => void;
  onDelete: () => void;
}) {
  const cfg = STATUS_CONFIG[item.status];
  const allDocs = Object.values(item.documentos).every(Boolean);
  const [viewingDoc, setViewingDoc] = useState<string | null>(null);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") { if (viewingDoc) setViewingDoc(null); else onClose(); }
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose, viewingDoc]);

  return (
    <>
      <div className="fixed inset-0 bg-black/30 z-40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed top-0 right-0 bottom-0 w-full max-w-xl bg-white z-50 shadow-2xl flex flex-col overflow-hidden">
        {/* header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 font-bold text-sm">
              {item.nome.split(" ").map((n) => n[0]).slice(0, 2).join("")}
            </div>
            <div>
              <h2 className="font-bold text-gray-900 text-base">{item.nome}</h2>
              <div className="flex items-center gap-2 mt-0.5">
                <span className={cn("text-[10px] px-2 py-0.5 rounded-full font-semibold", cfg.color)}>{cfg.label}</span>
                {!allDocs && <span className="text-[10px] px-2 py-0.5 bg-orange-100 text-orange-700 rounded-full font-semibold">Doc. incompleto</span>}
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
            <XCircle size={20} className="text-gray-400" />
          </button>
        </div>

        {/* body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* Pre-registration info */}
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Dados do Cadastro</p>
            <div className="grid grid-cols-2 gap-3 text-xs text-gray-700">
              <div><span className="text-gray-400">Telefone: </span>{item.telefone}</div>
              {item.email && <div><span className="text-gray-400">E-mail: </span>{item.email}</div>}
              <div><span className="text-gray-400">Veículo: </span>{item.tipoVeiculo} · {item.placa}</div>
              {item.marcaModelo && <div><span className="text-gray-400">Modelo: </span>{item.marcaModelo} {item.anoFabricacao}</div>}
              {item.disponibilidade?.length > 0 && (
                <div className="col-span-2"><span className="text-gray-400">Disponibilidade: </span>{item.disponibilidade.join(", ")}</div>
              )}
              {(item as any).cidadesInteresse?.length > 0 && (
                <div className="col-span-2"><span className="text-gray-400">Cidades de Interesse: </span>{(item as any).cidadesInteresse.join(", ")}</div>
              )}
              {item.experiencia && (
                <div className="col-span-2"><span className="text-gray-400">Experiência: </span>{item.experiencia}</div>
              )}
              <div><span className="text-gray-400">Cadastro em: </span>{new Date(item.dataCadastro).toLocaleDateString("pt-BR")}</div>
            </div>
          </div>

          {/* Pre-registration document checklist */}
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Documentos Enviados no Cadastro</p>
            <div className="grid grid-cols-3 gap-3">
              {([
                { key: "cnh" as const, label: "CNH", photoField: item.fotoCNH },
                { key: "docVeiculo" as const, label: "Doc. Veículo", photoField: item.fotoDocVeiculo },
                { key: "comprovanteEndereco" as const, label: "Comprovante", photoField: item.fotoComprovanteEndereco },
              ]).map(({ key, label, photoField }) => {
                const ok = item.documentos[key];
                return (
                  <div key={key} className="flex flex-col gap-1.5">
                    <div className={cn("flex items-center gap-1 text-[11px] font-semibold", ok ? "text-green-700" : "text-red-600")}>
                      {ok ? <CheckCircle size={11} /> : <XCircle size={11} />} {label}
                    </div>
                    {ok && photoField ? (
                      <button
                        onClick={() => setViewingDoc(photoField)}
                        className="w-full h-20 rounded-xl overflow-hidden border border-gray-100 hover:opacity-80 transition-opacity"
                        title="Clique para ampliar"
                      >
                        <img src={photoField} alt={label} className="w-full h-full object-cover" />
                      </button>
                    ) : (
                      <div className={cn("w-full h-20 rounded-xl border border-dashed flex items-center justify-center text-[10px] font-medium",
                        ok ? "border-gray-200 bg-gray-50 text-gray-400" : "border-red-200 bg-red-50 text-red-400"
                      )}>
                        {ok ? "Sem prévia" : "Não enviado"}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* CNH / CRLV review (from documentos section) */}
          {docEntry && (
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Análise de Documentos (CNH / CRLV)</p>
              <div className="space-y-3">
                {(["cnh", "crlv"] as const).map((docKey) => {
                  const doc = docEntry[docKey];
                  const dcfg = docStatusConfig[doc.status];
                  return (
                    <div key={docKey} className="border border-gray-200 rounded-xl p-3.5">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-semibold text-gray-900 text-sm">{docKey === "cnh" ? "CNH — Carteira de Motorista" : "CRLV — Documento do Veículo"}</p>
                        <Badge className={dcfg.cls}>{dcfg.label}</Badge>
                      </div>
                      <p className="text-xs text-gray-400 mb-2.5">
                        Enviado em {doc.uploadedAt.toLocaleDateString("pt-BR")}
                        {doc.motivoRejeicao && <> · <span className="text-red-600">Motivo: {doc.motivoRejeicao}</span></>}
                      </p>
                      <div className="w-full h-16 bg-gray-50 rounded-xl flex items-center justify-center mb-2.5 border border-dashed border-gray-200">
                        <div className="text-center">
                          <div className="w-7 h-9 bg-red-100 rounded mx-auto mb-1 flex items-center justify-center">
                            <span className="text-red-600 text-[9px] font-bold">PDF</span>
                          </div>
                          <p className="text-[10px] text-gray-400">documento.pdf</p>
                        </div>
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        <button className="flex items-center gap-1 px-2.5 py-1.5 border border-gray-200 text-gray-600 hover:bg-gray-50 rounded-lg text-xs font-medium"><Eye size={12} /> Visualizar</button>
                        <button className="flex items-center gap-1 px-2.5 py-1.5 border border-gray-200 text-gray-600 hover:bg-gray-50 rounded-lg text-xs font-medium"><Download size={12} /> Baixar</button>
                        {doc.status !== "aprovado" && (
                          <button onClick={() => onUpdateDoc(docKey, { status: "aprovado", motivoRejeicao: undefined })} className="flex items-center gap-1 px-2.5 py-1.5 border border-green-200 text-green-600 hover:bg-green-50 rounded-lg text-xs font-medium"><CheckCircle size={12} /> Aprovar</button>
                        )}
                        {doc.status !== "rejeitado" && doc.status !== "reenvio_solicitado" && (
                          <button onClick={() => onUpdateDoc(docKey, { status: "rejeitado" })} className="flex items-center gap-1 px-2.5 py-1.5 border border-red-200 text-red-600 hover:bg-red-50 rounded-lg text-xs font-medium"><XCircle size={12} /> Rejeitar</button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {item.observacaoInterna && (
            <div className="bg-orange-50 rounded-xl px-3 py-2.5 text-sm text-orange-700">
              <MessageSquare size={12} className="inline mr-1.5" />
              {item.observacaoInterna}
            </div>
          )}
        </div>

        {/* footer actions */}
        <div className="px-5 py-3 border-t border-gray-100 flex gap-2 flex-shrink-0 flex-wrap">
          {(item.status === "PENDENTE" || item.status === "CORRECAO") && (
            <>
              <button onClick={() => onAction("APROVAR")} className="flex items-center gap-1.5 px-3 py-2 bg-green-600 text-white rounded-lg text-xs font-semibold hover:bg-green-700"><CheckCircle size={12} /> Aprovar</button>
              <button onClick={() => onAction("CORRECAO")} className="flex items-center gap-1.5 px-3 py-2 bg-orange-500 text-white rounded-lg text-xs font-semibold hover:bg-orange-600"><AlertCircle size={12} /> Correção</button>
              <button onClick={() => onAction("REJEITAR")} className="flex items-center gap-1.5 px-3 py-2 bg-red-600 text-white rounded-lg text-xs font-semibold hover:bg-red-700"><XCircle size={12} /> Rejeitar</button>
            </>
          )}
          <button onClick={onDelete} className="ml-auto flex items-center gap-1.5 px-3 py-2 border border-red-200 text-red-600 rounded-lg text-xs font-semibold hover:bg-red-50"><Trash2 size={12} /> Remover cadastro</button>
        </div>
      </div>

      {/* Image lightbox */}
      {viewingDoc && (
        <div className="fixed inset-0 z-[70] bg-black/90 flex items-center justify-center" onClick={() => setViewingDoc(null)}>
          <img src={viewingDoc} alt="Documento" className="max-w-full max-h-full object-contain p-6" onClick={(e) => e.stopPropagation()} />
          <button onClick={() => setViewingDoc(null)} className="absolute top-4 right-4 p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors">
            <X size={20} className="text-white" />
          </button>
        </div>
      )}
    </>
  );
}

// ─── main page ────────────────────────────────────────────────────────────────

export default function MotoristaEDocsPage() {
  const [items, setItems] = useState<PreCadastroEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<PreCadastroStatus | "">("");
  const [regiaoFilter, setRegiaoFilter] = useState<"" | Regiao>("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [cidadeFilter, setCidadeFilter] = useState("");
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [docMotoristas, setDocMotoristas] = useState<MotoristaDoc[]>(motoristaDocsMock);
  const [actionModal, setActionModal] = useState<{ item: PreCadastroEntry; action: "APROVAR" | "REJEITAR" | "CORRECAO" } | null>(null);
  const [modalObs, setModalObs] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchItems = useCallback(async () => {
    try {
      const res = await fetch("/api/pre-cadastros");
      if (res.ok) setItems(await res.json());
    } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    fetchItems();
    const interval = setInterval(fetchItems, 15000);
    return () => clearInterval(interval);
  }, [fetchItems]);

  const selectedItem = items.find((i) => i.id === selectedId) ?? null;
  const selectedDoc = selectedItem ? docMotoristas.find((d) => d.nome === selectedItem.nome) : undefined;

  function updateDoc(id: string, docKey: "cnh" | "crlv", patch: Partial<Documento>) {
    setDocMotoristas((prev) => prev.map((m) => m.id === id ? { ...m, [docKey]: { ...m[docKey], ...patch } } : m));
  }

  async function handleDelete(id: string) {
    setDeleting(true);
    try {
      await fetch(`/api/pre-cadastros/${id}`, { method: "DELETE" });
      setItems((prev) => prev.filter((i) => i.id !== id));
      if (selectedId === id) setSelectedId(null);
    } finally {
      setDeleting(false);
      setDeleteConfirmId(null);
    }
  }

  async function handleAction() {
    if (!actionModal) return;
    const { item, action } = actionModal;
    const newStatus: PreCadastroStatus = action === "APROVAR" ? "APROVADO" : action === "REJEITAR" ? "REJEITADO" : "CORRECAO";
    setSaving(true);
    try {
      const res = await fetch(`/api/pre-cadastros/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus, observacaoInterna: modalObs || undefined }),
      });
      if (res.ok) {
        const updated: PreCadastroEntry = await res.json();
        setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
      }
    } finally {
      setSaving(false); setActionModal(null); setModalObs("");
    }
  }

  const pending = items.filter((i) => i.status === "PENDENTE").length;
  const approved = items.filter((i) => i.status === "APROVADO").length;
  const rejected = items.filter((i) => i.status === "REJEITADO").length;
  const correction = items.filter((i) => i.status === "CORRECAO").length;

  const filtered = items.filter((i) => {
    const matchStatus = !statusFilter || i.status === statusFilter;
    const matchSearch = !search || i.nome.toLowerCase().includes(search.toLowerCase()) || i.placa.toLowerCase().includes(search.toLowerCase());
    const matchCidade = !cidadeFilter || (i.cidadesInteresse ?? "").includes(cidadeFilter);
    return matchStatus && matchSearch && matchCidade;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Cadastro de Entregadores</h1>
          <p className="text-sm text-gray-500 mt-1">Revisão de pré-cadastros e análise de documentação</p>
        </div>
        <button onClick={() => { setLoading(true); fetchItems(); }} className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 px-3 py-1.5 border border-gray-200 rounded-lg transition-colors">
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} /> Atualizar
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard title="Pendentes" value={pending} subtitle="aguardando revisão" icon={Clock} color={pending > 0 ? "yellow" : "green"} />
        <StatCard title="Aprovados" value={approved} subtitle="este mês" icon={CheckCircle} color="green" />
        <StatCard title="Correção" value={correction} subtitle="documentação" icon={AlertCircle} color="yellow" />
        <StatCard title="Rejeitados" value={rejected} subtitle="não aprovados" icon={XCircle} color="red" />
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Buscar por nome ou placa..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300" />
        </div>
        <div className="flex gap-1 flex-wrap">
          {STATUS_FILTERS.map((f) => (
            <button key={f.value} onClick={() => setStatusFilter(f.value)} className={cn("text-xs px-3 py-1.5 rounded-full font-medium transition-colors", statusFilter === f.value ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200")}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filtro de cidade de interesse */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-gray-400 font-medium">Cidade de interesse:</span>
        <select
          value={cidadeFilter}
          onChange={(e) => setCidadeFilter(e.target.value)}
          className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-600 focus:outline-none focus:border-blue-400"
        >
          <option value="">Todas as cidades</option>
          {CIDADES_RS.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        {cidadeFilter && (
          <button onClick={() => setCidadeFilter("")} className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1">
            <X size={11} /> Limpar
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                {["Motorista", "Veículo / Placa", "Cidades de Interesse", "Docs Cadastro", "CNH / CRLV", "Cadastro", "Status", ""].map((h) => (
                  <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading && items.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-10 text-gray-400"><RefreshCw size={20} className="mx-auto mb-2 animate-spin" /><p className="text-sm">Carregando...</p></td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-10 text-gray-400"><UserPlus size={28} className="mx-auto mb-2" /><p className="text-sm">Nenhum motorista encontrado</p></td></tr>
              ) : (
                filtered.map((item) => {
                  const cfg = STATUS_CONFIG[item.status];
                  const StatusIcon = cfg.icon;
                  const allDocs = Object.values(item.documentos).every(Boolean);
                  const docEntry = docMotoristas.find((d) => d.nome === item.nome);
                  return (
                    <tr key={item.id} className="hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => setSelectedId(item.id)}>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 font-semibold text-xs">
                            {item.nome.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 text-sm">{item.nome}</p>
                            <p className="text-xs text-gray-400">{item.telefone}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3"><p className="text-sm text-gray-700">{item.tipoVeiculo}</p><p className="text-xs font-mono text-gray-400">{item.placa}</p></td>
                      <td className="px-5 py-3">
                        {item.cidadesInteresse ? (
                          <div className="flex flex-wrap gap-1">
                            {item.cidadesInteresse.split(",").map((c) => c.trim()).filter(Boolean).slice(0, 2).map((c) => (
                              <span key={c} className="text-[10px] px-1.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-medium">{c}</span>
                            ))}
                            {item.cidadesInteresse.split(",").filter(Boolean).length > 2 && (
                              <span className="text-[10px] text-gray-400">+{item.cidadesInteresse.split(",").filter(Boolean).length - 2}</span>
                            )}
                          </div>
                        ) : <span className="text-xs text-gray-400">—</span>}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex gap-1">
                          {([{ key: "cnh" as const, label: "CNH" }, { key: "docVeiculo" as const, label: "Veículo" }, { key: "comprovanteEndereco" as const, label: "End." }]).map(({ key, label }) => (
                            <span key={key} className={cn("text-[9px] px-1.5 py-0.5 rounded font-semibold", item.documentos[key] ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600")}>
                              {label}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        {docEntry ? (
                          <div className="flex gap-1">
                            <Badge className={docStatusConfig[docEntry.cnh.status].cls}>{docStatusConfig[docEntry.cnh.status].label.replace(" Análise","")}</Badge>
                            <Badge className={docStatusConfig[docEntry.crlv.status].cls}>{docStatusConfig[docEntry.crlv.status].label.replace(" Análise","")}</Badge>
                          </div>
                        ) : <span className="text-xs text-gray-400">—</span>}
                      </td>
                      <td className="px-5 py-3 text-xs text-gray-400">{new Date(item.dataCadastro).toLocaleDateString("pt-BR")}</td>
                      <td className="px-5 py-3"><Badge className={cfg.color}>{cfg.label}</Badge></td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <button className="text-xs text-blue-600 font-medium hover:text-blue-700 whitespace-nowrap">Ver detalhes</button>
                          <button
                            onClick={(e) => { e.stopPropagation(); setDeleteConfirmId(item.id); }}
                            className="p-1 rounded hover:bg-red-50 text-gray-300 hover:text-red-500 transition-colors"
                            title="Remover cadastro"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedItem && (
        <MotoristaDrawer
          item={selectedItem}
          docEntry={docMotoristas.find((d) => d.nome === selectedItem.nome)}
          onClose={() => setSelectedId(null)}
          onUpdateDoc={(docKey, patch) => {
            const docEntry = docMotoristas.find((d) => d.nome === selectedItem.nome);
            if (docEntry) updateDoc(docEntry.id, docKey, patch);
          }}
          onAction={(action) => setActionModal({ item: selectedItem, action })}
          onDelete={() => setDeleteConfirmId(selectedItem.id)}
        />
      )}

      {deleteConfirmId && (
        <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 size={22} className="text-red-600" />
            </div>
            <h2 className="text-base font-bold text-gray-900 text-center mb-1">Remover cadastro?</h2>
            <p className="text-sm text-gray-500 text-center mb-5">
              {items.find((i) => i.id === deleteConfirmId)?.nome} será removido permanentemente.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirmId(null)} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 font-medium">Cancelar</button>
              <button onClick={() => handleDelete(deleteConfirmId)} disabled={deleting} className="flex-1 py-2.5 bg-red-600 text-white rounded-xl text-sm font-bold hover:bg-red-700 disabled:opacity-50">
                {deleting ? "Removendo..." : "Remover"}
              </button>
            </div>
          </div>
        </div>
      )}

      {actionModal && (
        <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="text-lg font-bold text-gray-900 mb-1">
              {actionModal.action === "APROVAR" ? "Aprovar pré-cadastro" : actionModal.action === "REJEITAR" ? "Rejeitar pré-cadastro" : "Solicitar correção"}
            </h2>
            <p className="text-sm text-gray-500 mb-4">{actionModal.item.nome}</p>
            {actionModal.action !== "APROVAR" && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {actionModal.action === "REJEITAR" ? "Motivo da rejeição *" : "Descreva o que precisa ser corrigido *"}
                </label>
                <textarea value={modalObs} onChange={(e) => setModalObs(e.target.value)} rows={3} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none" />
              </div>
            )}
            {actionModal.action === "APROVAR" && (
              <div className="bg-green-50 rounded-xl p-3 mb-4 text-sm text-green-700">O motorista será ativado e receberá acesso ao app.</div>
            )}
            <div className="flex gap-3">
              <button onClick={() => setActionModal(null)} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 font-medium">Cancelar</button>
              <button onClick={handleAction} disabled={saving || (actionModal.action !== "APROVAR" && !modalObs.trim())} className={cn("flex-1 py-2.5 rounded-xl text-sm text-white font-medium disabled:opacity-50", actionModal.action === "APROVAR" ? "bg-green-600 hover:bg-green-700" : actionModal.action === "REJEITAR" ? "bg-red-600 hover:bg-red-700" : "bg-orange-500 hover:bg-orange-600")}>
                {saving ? "Salvando..." : "Confirmar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
