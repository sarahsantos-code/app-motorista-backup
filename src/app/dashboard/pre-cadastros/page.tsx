"use client";

import { useState, useEffect, useCallback } from "react";
import {
  UserPlus, CheckCircle, XCircle, AlertCircle, Clock, Search,
  ChevronDown, ChevronUp, MessageSquare, RefreshCw,
} from "lucide-react";
import { StatCard } from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import type { PreCadastroEntry, PreCadastroStatus } from "@/lib/pre-cadastros-store";

const STATUS_CONFIG: Record<PreCadastroStatus, { label: string; color: string; icon: React.ElementType }> = {
  PENDENTE: { label: "Pendente", color: "bg-yellow-100 text-yellow-700", icon: Clock },
  APROVADO: { label: "Aprovado", color: "bg-green-100 text-green-700", icon: CheckCircle },
  REJEITADO: { label: "Rejeitado", color: "bg-red-100 text-red-700", icon: XCircle },
  CORRECAO: { label: "Correção", color: "bg-orange-100 text-orange-700", icon: AlertCircle },
};

const STATUS_FILTERS: { value: PreCadastroStatus | ""; label: string }[] = [
  { value: "", label: "Todos" },
  { value: "PENDENTE", label: "Pendentes" },
  { value: "CORRECAO", label: "Correção" },
  { value: "APROVADO", label: "Aprovados" },
  { value: "REJEITADO", label: "Rejeitados" },
];

export default function PreCadastrosPage() {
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
    // Poll every 15s so new submissions appear automatically
    const interval = setInterval(fetchItems, 15000);
    return () => clearInterval(interval);
  }, [fetchItems]);

  async function handleAction() {
    if (!actionModal) return;
    const { item, action } = actionModal;
    const newStatus: PreCadastroStatus =
      action === "APROVAR" ? "APROVADO" : action === "REJEITAR" ? "REJEITADO" : "CORRECAO";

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
      setSaving(false);
      setActionModal(null);
      setModalObs("");
    }
  }

  const pending = items.filter((i) => i.status === "PENDENTE").length;
  const approved = items.filter((i) => i.status === "APROVADO").length;
  const rejected = items.filter((i) => i.status === "REJEITADO").length;
  const correction = items.filter((i) => i.status === "CORRECAO").length;

  const filtered = items.filter((i) => {
    const matchStatus = !statusFilter || i.status === statusFilter;
    const matchSearch =
      !search ||
      i.nome.toLowerCase().includes(search.toLowerCase()) ||
      i.placa.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pré-cadastros</h1>
          <p className="text-sm text-gray-500 mt-1">Revisão e aprovação de novos motoristas</p>
        </div>
        <button
          onClick={() => { setLoading(true); fetchItems(); }}
          className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 px-3 py-1.5 border border-gray-200 rounded-lg transition-colors"
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} /> Atualizar
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard title="Pendentes" value={pending} subtitle="aguardando revisão" icon={Clock} color={pending > 0 ? "yellow" : "green"} />
        <StatCard title="Aprovados" value={approved} subtitle="este mês" icon={CheckCircle} color="green" />
        <StatCard title="Correção" value={correction} subtitle="documentação" icon={AlertCircle} color="yellow" />
        <StatCard title="Rejeitados" value={rejected} subtitle="não aprovados" icon={XCircle} color="red" />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setStatusFilter(f.value)}
            className={cn(
              "text-xs px-3 py-1.5 rounded-full font-medium transition-colors",
              statusFilter === f.value ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Buscar por nome ou placa..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300"
        />
      </div>

      {/* List */}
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
                  <button
                    className="flex items-start gap-3 text-left flex-1"
                    onClick={() => setExpandedId(isExpanded ? null : item.id)}
                  >
                    <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-sm font-bold text-blue-600 flex-shrink-0">
                      {item.nome.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-gray-900">{item.nome}</p>
                        <Badge className={cfg.color}>{cfg.label}</Badge>
                        {!allDocs && <Badge className="bg-orange-100 text-orange-700">Doc. incompleto</Badge>}
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {item.tipoVeiculo} · {item.placa} · {item.telefone}
                      </p>
                      <p className="text-xs text-gray-400">
                        {new Date(item.dataCadastro).toLocaleDateString("pt-BR")}
                        {item.disponibilidade?.length > 0 && ` · ${item.disponibilidade.join(", ")}`}
                      </p>
                    </div>
                    {isExpanded ? (
                      <ChevronUp size={16} className="text-gray-400 mt-1 flex-shrink-0" />
                    ) : (
                      <ChevronDown size={16} className="text-gray-400 mt-1 flex-shrink-0" />
                    )}
                  </button>
                </div>

                {isExpanded && (
                  <div className="mt-4 space-y-4 border-t border-gray-100 pt-4">
                    {/* Extra fields */}
                    {(item.email || item.marcaModelo || item.experiencia) && (
                      <div className="grid grid-cols-2 gap-3 text-xs text-gray-600">
                        {item.email && <div><span className="font-medium text-gray-400">E-mail: </span>{item.email}</div>}
                        {item.marcaModelo && <div><span className="font-medium text-gray-400">Veículo: </span>{item.marcaModelo} {item.anoFabricacao}</div>}
                        {item.experiencia && (
                          <div className="col-span-2">
                            <span className="font-medium text-gray-400">Experiência: </span>{item.experiencia}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Documents */}
                    <div>
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Documentos</p>
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        {[
                          { key: "cnh" as const, label: "CNH" },
                          { key: "docVeiculo" as const, label: "Doc. veículo" },
                          { key: "comprovanteEndereco" as const, label: "Comprovante" },
                        ].map(({ key, label }) => {
                          const ok = item.documentos[key];
                          return (
                            <div
                              key={key}
                              className={cn(
                                "flex items-center gap-1.5 px-2 py-1.5 rounded-lg font-medium",
                                ok ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"
                              )}
                            >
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

                    {/* Actions */}
                    {(item.status === "PENDENTE" || item.status === "CORRECAO") ? (
                      <div className="flex gap-2 flex-wrap">
                        <button
                          onClick={() => setActionModal({ item, action: "APROVAR" })}
                          className="flex items-center gap-1.5 px-3 py-2 bg-green-600 text-white rounded-lg text-xs font-semibold hover:bg-green-700 transition-colors"
                        >
                          <CheckCircle size={12} /> Aprovar
                        </button>
                        <button
                          onClick={() => { setModalObs(""); setActionModal({ item, action: "CORRECAO" }); }}
                          className="flex items-center gap-1.5 px-3 py-2 bg-orange-500 text-white rounded-lg text-xs font-semibold hover:bg-orange-600 transition-colors"
                        >
                          <AlertCircle size={12} /> Pedir correção
                        </button>
                        <button
                          onClick={() => { setModalObs(""); setActionModal({ item, action: "REJEITAR" }); }}
                          className="flex items-center gap-1.5 px-3 py-2 bg-red-600 text-white rounded-lg text-xs font-semibold hover:bg-red-700 transition-colors"
                        >
                          <XCircle size={12} /> Rejeitar
                        </button>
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

      {/* Action modal */}
      {actionModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="text-lg font-bold text-gray-900 mb-1">
              {actionModal.action === "APROVAR"
                ? "Aprovar pré-cadastro"
                : actionModal.action === "REJEITAR"
                ? "Rejeitar pré-cadastro"
                : "Solicitar correção"}
            </h2>
            <p className="text-sm text-gray-500 mb-4">{actionModal.item.nome}</p>

            {actionModal.action !== "APROVAR" && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {actionModal.action === "REJEITAR"
                    ? "Motivo da rejeição *"
                    : "Descreva o que precisa ser corrigido *"}
                </label>
                <textarea
                  value={modalObs}
                  onChange={(e) => setModalObs(e.target.value)}
                  placeholder={
                    actionModal.action === "REJEITAR"
                      ? "Ex: Veículo fora do padrão exigido..."
                      : "Ex: CNH ilegível, por favor reenvie..."
                  }
                  rows={3}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none"
                />
              </div>
            )}

            {actionModal.action === "APROVAR" && (
              <div className="bg-green-50 rounded-xl p-3 mb-4 text-sm text-green-700">
                O motorista será ativado e receberá acesso ao app.
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => setActionModal(null)}
                className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 font-medium"
              >
                Cancelar
              </button>
              <button
                onClick={handleAction}
                disabled={saving || (actionModal.action !== "APROVAR" && !modalObs.trim())}
                className={cn(
                  "flex-1 py-2.5 rounded-xl text-sm text-white font-medium disabled:opacity-50",
                  actionModal.action === "APROVAR"
                    ? "bg-green-600 hover:bg-green-700"
                    : actionModal.action === "REJEITAR"
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-orange-500 hover:bg-orange-600"
                )}
              >
                {saving ? "Salvando..." : "Confirmar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
