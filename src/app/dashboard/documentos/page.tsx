"use client";

import { useState } from "react";
import { Search, Eye, Download, CheckCircle, XCircle, RefreshCw, X, ChevronDown } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { StatCard } from "@/components/ui/StatCard";
import { cn } from "@/lib/utils";

// ─── types ────────────────────────────────────────────────────────────────────

type DocStatus = "pendente" | "aprovado" | "rejeitado" | "reenvio_solicitado";

interface Documento {
  url: string;
  uploadedAt: Date;
  status: DocStatus;
  motivoRejeicao?: string;
}

interface MotoristaDoc {
  id: string;
  nome: string;
  cpf: string;
  placa: string;
  veiculo: string;
  criadoEm: Date;
  cnh: Documento;
  crlv: Documento;
}

// ─── mock data ────────────────────────────────────────────────────────────────

const mockData: MotoristaDoc[] = [
  {
    id: "1", nome: "João Silva", cpf: "123.456.789-00",
    placa: "ABC-1234", veiculo: "Fiat Uno",
    criadoEm: new Date("2025-04-10"),
    cnh: { url: "#", uploadedAt: new Date("2025-04-10"), status: "aprovado" },
    crlv: { url: "#", uploadedAt: new Date("2025-04-10"), status: "aprovado" },
  },
  {
    id: "2", nome: "Pedro Lima", cpf: "234.567.890-11",
    placa: "DEF-5678", veiculo: "VW Gol",
    criadoEm: new Date("2025-04-15"),
    cnh: { url: "#", uploadedAt: new Date("2025-04-15"), status: "aprovado" },
    crlv: { url: "#", uploadedAt: new Date("2025-05-08"), status: "pendente" },
  },
  {
    id: "3", nome: "Carlos Moraes", cpf: "345.678.901-22",
    placa: "GHI-9012", veiculo: "Honda CG 160",
    criadoEm: new Date("2025-05-01"),
    cnh: { url: "#", uploadedAt: new Date("2025-05-01"), status: "rejeitado", motivoRejeicao: "Documento ilegível" },
    crlv: { url: "#", uploadedAt: new Date("2025-05-01"), status: "aprovado" },
  },
  {
    id: "4", nome: "Marcos Ribeiro", cpf: "456.789.012-33",
    placa: "JKL-3456", veiculo: "Renault Kwid",
    criadoEm: new Date("2025-05-10"),
    cnh: { url: "#", uploadedAt: new Date("2025-05-10"), status: "pendente" },
    crlv: { url: "#", uploadedAt: new Date("2025-05-10"), status: "pendente" },
  },
];

// ─── status config ────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<DocStatus, { label: string; cls: string }> = {
  pendente: { label: "Pendente Análise", cls: "bg-yellow-100 text-yellow-700" },
  aprovado: { label: "Aprovado", cls: "bg-green-100 text-green-700" },
  rejeitado: { label: "Rejeitado", cls: "bg-red-100 text-red-700" },
  reenvio_solicitado: { label: "Reenvio Solicitado", cls: "bg-blue-100 text-blue-700" },
};

type FilterTab = "todos" | DocStatus;
const FILTERS: { key: FilterTab; label: string }[] = [
  { key: "todos", label: "Todos" },
  { key: "pendente", label: "Pendentes" },
  { key: "aprovado", label: "Aprovados" },
  { key: "rejeitado", label: "Rejeitados" },
  { key: "reenvio_solicitado", label: "Reenvio" },
];

const MOTIVOS_REJEICAO = [
  "Documento ilegível",
  "Documento vencido",
  "Documento incompleto",
  "Não é o documento correto",
  "Outro motivo",
];

// ─── main page ────────────────────────────────────────────────────────────────

export default function DocumentosPage() {
  const [motoristas, setMotoristas] = useState<MotoristaDoc[]>(mockData);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterTab>("todos");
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

  const filtered = motoristas.filter((m) => {
    const matchSearch =
      m.nome.toLowerCase().includes(search.toLowerCase()) ||
      m.cpf.includes(search);
    const matchFilter =
      filter === "todos" || m.cnh.status === filter || m.crlv.status === filter;
    return matchSearch && matchFilter;
  });

  function updateDoc(id: string, docKey: "cnh" | "crlv", patch: Partial<Documento>) {
    setMotoristas((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, [docKey]: { ...m[docKey], ...patch } } : m
      )
    );
    if (selected?.id === id) {
      setSelected((s) => s ? { ...s, [docKey]: { ...s[docKey], ...patch } } : s);
    }
  }

  function handleAprovar(docKey: "cnh" | "crlv") {
    if (!selected) return;
    updateDoc(selected.id, docKey, { status: "aprovado", motivoRejeicao: undefined });
  }

  function handleRejeitar() {
    if (!selected || !rejectModal) return;
    if (!motivoSelecionado) { alert("Selecione um motivo"); return; }
    updateDoc(selected.id, rejectModal.docKey, {
      status: solicitarReenvioAuto ? "reenvio_solicitado" : "rejeitado",
      motivoRejeicao: motivoSelecionado + (motivoDetalhe ? `: ${motivoDetalhe}` : ""),
    });
    setRejectModal(null);
    setMotivoSelecionado("");
    setMotivoDetalhe("");
    setSolicitarReenvioAuto(false);
  }

  function handleReenvio() {
    if (!selected || !reenvioModal) return;
    updateDoc(selected.id, reenvioModal.docKey, { status: "reenvio_solicitado" });
    setReenvioModal(null);
    setReenvioMsg("");
    setNotifSMS(false);
  }

  return (
    <div className="space-y-6">
      {/* header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Documentos dos Motoristas</h1>
        <p className="text-sm text-gray-500 mt-1">Análise de CNH e CRLV dos motoristas cadastrados</p>
      </div>

      {/* stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard title="Total Motoristas" value={motoristas.length} subtitle="Cadastrados" icon={CheckCircle} color="blue" />
        <StatCard title="Pendentes" value={countForStatus("pendente")} subtitle="Aguardando análise" icon={ChevronDown} color="yellow" />
        <StatCard title="Aprovados" value={countForStatus("aprovado")} subtitle="Documentos válidos" icon={CheckCircle} color="green" />
        <StatCard title="Rejeitados" value={countForStatus("rejeitado")} subtitle="Requer ação" icon={XCircle} color="red" />
      </div>

      {/* search + filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por nome ou CPF..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 bg-white"
          />
        </div>
        <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
          {FILTERS.map(({ key, label }) => {
            const count = key === "todos" ? motoristas.length : countForStatus(key as DocStatus);
            return (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={cn(
                  "px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap",
                  filter === key ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700"
                )}
              >
                {label}
                {count > 0 && (
                  <span className={cn(
                    "ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold",
                    filter === key ? "bg-blue-100 text-blue-700" : "bg-gray-200 text-gray-600"
                  )}>{count}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* table */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                {["Motorista", "CPF", "Veículo / Placa", "CNH", "CRLV", "Cadastro", ""].map((h) => (
                  <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-gray-400 text-sm">
                    Nenhum motorista encontrado
                  </td>
                </tr>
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
                    <td className="px-5 py-3">
                      <p className="text-sm text-gray-700">{m.veiculo}</p>
                      <p className="text-xs font-mono text-gray-400">{m.placa}</p>
                    </td>
                    <td className="px-5 py-3">
                      <DocStatusBadge doc={m.cnh} />
                    </td>
                    <td className="px-5 py-3">
                      <DocStatusBadge doc={m.crlv} />
                    </td>
                    <td className="px-5 py-3 text-xs text-gray-400">
                      {m.criadoEm.toLocaleDateString("pt-BR")}
                    </td>
                    <td className="px-5 py-3">
                      <button
                        onClick={() => setSelected(m)}
                        className="text-xs text-blue-600 font-medium hover:text-blue-700 whitespace-nowrap"
                      >
                        Ver Documentos
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* ── drawer / modal ── */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm px-0 sm:px-4">
          <div className="w-full sm:max-w-2xl bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-y-auto max-h-[90vh]">
            {/* drawer header */}
            <div className="flex items-start justify-between p-6 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 font-bold text-base">
                  {selected.nome.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                </div>
                <div>
                  <h2 className="font-bold text-gray-900 text-lg">{selected.nome}</h2>
                  <p className="text-sm text-gray-500">{selected.cpf} · Cadastro em {selected.criadoEm.toLocaleDateString("pt-BR")}</p>
                </div>
              </div>
              <button onClick={() => setSelected(null)} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
                <X size={20} className="text-gray-400" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {(["cnh", "crlv"] as const).map((docKey) => {
                const doc = selected[docKey];
                const cfg = STATUS_CONFIG[doc.status];
                const titulo = docKey === "cnh" ? "CNH — Carteira de Motorista" : "CRLV — Documento do Veículo";
                return (
                  <div key={docKey} className="border border-gray-200 rounded-2xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <p className="font-semibold text-gray-900">{titulo}</p>
                      <Badge className={cfg.cls}>{cfg.label}</Badge>
                    </div>
                    <p className="text-xs text-gray-400 mb-3">
                      Enviado em {doc.uploadedAt.toLocaleDateString("pt-BR")}
                      {doc.motivoRejeicao && (
                        <> · <span className="text-red-600">Motivo: {doc.motivoRejeicao}</span></>
                      )}
                    </p>

                    {/* pdf preview placeholder */}
                    <div className="w-full h-24 bg-gray-50 rounded-xl flex items-center justify-center mb-3 border border-dashed border-gray-200">
                      <div className="text-center">
                        <div className="w-8 h-10 bg-red-100 rounded mx-auto mb-1 flex items-center justify-center">
                          <span className="text-red-600 text-[9px] font-bold">PDF</span>
                        </div>
                        <p className="text-xs text-gray-400">documento.pdf</p>
                      </div>
                    </div>

                    <div className="flex gap-2 flex-wrap">
                      <ActionBtn icon={Eye} label="Visualizar" onClick={() => {}} />
                      <ActionBtn icon={Download} label="Baixar" onClick={() => {}} />
                      {doc.status !== "aprovado" && (
                        <ActionBtn
                          icon={CheckCircle} label="Aprovar" variant="green"
                          onClick={() => handleAprovar(docKey)}
                        />
                      )}
                      {doc.status !== "rejeitado" && doc.status !== "reenvio_solicitado" && (
                        <ActionBtn
                          icon={XCircle} label="Rejeitar" variant="red"
                          onClick={() => setRejectModal({ docKey })}
                        />
                      )}
                      {doc.status !== "reenvio_solicitado" && (
                        <ActionBtn
                          icon={RefreshCw} label="Solicitar Reenvio" variant="blue"
                          onClick={() => {
                            setReenvioMsg(`Olá ${selected.nome}, por favor reenvie o ${docKey === "cnh" ? "CNH" : "CRLV"}.`);
                            setReenvioModal({ docKey });
                          }}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ── modal rejeitar ── */}
      {rejectModal && selected && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl">
            <h3 className="font-bold text-gray-900 text-lg mb-4">Rejeitar Documento</h3>

            <div className="mb-3">
              <label className="text-sm font-medium text-gray-700 mb-2 block">Motivo</label>
              <div className="relative">
                <select
                  value={motivoSelecionado}
                  onChange={(e) => setMotivoSelecionado(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm appearance-none bg-white focus:outline-none focus:border-blue-400"
                >
                  <option value="">Selecione o motivo...</option>
                  {MOTIVOS_REJEICAO.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>

            <div className="mb-4">
              <label className="text-sm font-medium text-gray-700 mb-2 block">Descrição detalhada</label>
              <textarea
                rows={3}
                placeholder="Descreva o problema encontrado..."
                value={motivoDetalhe}
                onChange={(e) => setMotivoDetalhe(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm resize-none focus:outline-none focus:border-blue-400"
              />
            </div>

            <label className="flex items-center gap-2 mb-5 cursor-pointer">
              <input
                type="checkbox"
                checked={solicitarReenvioAuto}
                onChange={(e) => setSolicitarReenvioAuto(e.target.checked)}
                className="rounded"
              />
              <span className="text-sm text-gray-600">Solicitar reenvio automaticamente</span>
            </label>

            <div className="flex gap-3">
              <button
                onClick={() => { setRejectModal(null); setMotivoSelecionado(""); setMotivoDetalhe(""); }}
                className="flex-1 py-3 border border-gray-200 text-gray-700 font-medium rounded-xl text-sm hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleRejeitar}
                className="flex-1 py-3 bg-red-600 text-white font-bold rounded-xl text-sm hover:bg-red-700"
              >
                Confirmar Rejeição
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── modal reenvio ── */}
      {reenvioModal && selected && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl">
            <h3 className="font-bold text-gray-900 text-lg mb-4">Solicitar Reenvio</h3>

            <div className="mb-4">
              <label className="text-sm font-medium text-gray-700 mb-2 block">Mensagem para o motorista</label>
              <textarea
                rows={4}
                value={reenvioMsg}
                onChange={(e) => setReenvioMsg(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm resize-none focus:outline-none focus:border-blue-400"
              />
            </div>

            <label className="flex items-center gap-2 mb-5 cursor-pointer">
              <input
                type="checkbox"
                checked={notifSMS}
                onChange={(e) => setNotifSMS(e.target.checked)}
                className="rounded"
              />
              <span className="text-sm text-gray-600">Notificar via SMS também</span>
            </label>

            <div className="flex gap-3">
              <button
                onClick={() => { setReenvioModal(null); setReenvioMsg(""); setNotifSMS(false); }}
                className="flex-1 py-3 border border-gray-200 text-gray-700 font-medium rounded-xl text-sm hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleReenvio}
                className="flex-1 py-3 bg-blue-600 text-white font-bold rounded-xl text-sm hover:bg-blue-700"
              >
                Enviar Solicitação
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── shared sub-components ────────────────────────────────────────────────────

function DocStatusBadge({ doc }: { doc: Documento }) {
  const cfg = STATUS_CONFIG[doc.status];
  return <Badge className={cfg.cls}>{cfg.label}</Badge>;
}

function ActionBtn({
  icon: Icon, label, onClick, variant = "default",
}: {
  icon: React.ElementType;
  label: string;
  onClick: () => void;
  variant?: "default" | "green" | "red" | "blue";
}) {
  const cls = {
    default: "border-gray-200 text-gray-600 hover:bg-gray-50",
    green: "border-green-200 text-green-600 hover:bg-green-50",
    red: "border-red-200 text-red-600 hover:bg-red-50",
    blue: "border-blue-200 text-blue-600 hover:bg-blue-50",
  }[variant];

  return (
    <button
      onClick={onClick}
      className={cn("flex items-center gap-1.5 px-3 py-1.5 border rounded-lg text-xs font-medium transition-colors", cls)}
    >
      <Icon size={13} />
      {label}
    </button>
  );
}
