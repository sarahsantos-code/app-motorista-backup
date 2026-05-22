"use client";

import { useState } from "react";
import { X, AlertTriangle, ChevronDown, ChevronUp, RefreshCw, CheckCircle, Clock, FileText } from "lucide-react";

export interface NFAlerta {
  id: string;
  nome: string;
  fechamentoId: string;
  fechamentoPeriodo: string;
  status: "REJEITADA" | "ENVIANDO" | "ENVIADA" | "ERRO";
  motivoRejeicao?: string;
  dataEnvio: string;
  historico?: { data: string; status: string; detalhe?: string }[];
}

interface ModalAlertasNFProps {
  alertas: NFAlerta[];
  onReanexar: (fechamentoId: string) => void;
  onClose: () => void;
}

const STATUS_CONFIG = {
  REJEITADA: { label: "Rejeitada", color: "text-red-600 bg-red-50", icon: AlertTriangle },
  ENVIANDO: { label: "Enviando...", color: "text-blue-600 bg-blue-50", icon: Clock },
  ENVIADA: { label: "Enviada", color: "text-green-600 bg-green-50", icon: CheckCircle },
  ERRO: { label: "Erro", color: "text-orange-600 bg-orange-50", icon: AlertTriangle },
};

function fmt(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit", month: "2-digit", year: "2-digit",
    hour: "2-digit", minute: "2-digit",
  });
}

export function ModalAlertasNF({ alertas, onReanexar, onClose }: ModalAlertasNFProps) {
  const [expanded, setExpanded] = useState<string | null>(null);

  const rejeitadas = alertas.filter((a) => a.status === "REJEITADA" || a.status === "ERRO");

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-end">
      <div className="bg-white w-full rounded-t-3xl max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
              <AlertTriangle size={20} className="text-red-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Alertas de NF</h2>
              <p className="text-xs text-gray-500">{rejeitadas.length} nota{rejeitadas.length !== 1 ? "s" : ""} requer{rejeitadas.length === 1 ? "" : "em"} ação</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
            <X size={16} className="text-gray-600" />
          </button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto divide-y divide-gray-50 px-4 py-2">
          {alertas.length === 0 && (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <CheckCircle size={40} className="text-green-400" />
              <p className="text-sm text-gray-500">Nenhum alerta de NF no momento</p>
            </div>
          )}
          {alertas.map((alerta) => {
            const cfg = STATUS_CONFIG[alerta.status];
            const Icon = cfg.icon;
            const isExpanded = expanded === alerta.id;
            return (
              <div key={alerta.id} className="py-3">
                <button
                  className="w-full flex items-start gap-3 text-left"
                  onClick={() => setExpanded(isExpanded ? null : alerta.id)}
                >
                  <FileText size={18} className="text-gray-400 mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-gray-900 truncate">{alerta.nome}</p>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0 ${cfg.color}`}>
                        {cfg.label}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">{alerta.fechamentoPeriodo} · {fmt(alerta.dataEnvio)}</p>
                    {alerta.motivoRejeicao && (
                      <p className="text-xs text-red-600 mt-1 font-medium">Motivo: {alerta.motivoRejeicao}</p>
                    )}
                  </div>
                  {isExpanded ? (
                    <ChevronUp size={16} className="text-gray-400 mt-1 flex-shrink-0" />
                  ) : (
                    <ChevronDown size={16} className="text-gray-400 mt-1 flex-shrink-0" />
                  )}
                </button>

                {isExpanded && (
                  <div className="mt-3 ml-7 space-y-3">
                    {/* History accordion */}
                    {alerta.historico && alerta.historico.length > 0 && (
                      <div className="bg-gray-50 rounded-xl p-3">
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Histórico</p>
                        <div className="space-y-2">
                          {alerta.historico.map((h, i) => (
                            <div key={i} className="flex items-start gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-gray-400 mt-1.5 flex-shrink-0" />
                              <div>
                                <span className="text-xs font-semibold text-gray-700">{h.status}</span>
                                <span className="text-xs text-gray-400 ml-1.5">{fmt(h.data)}</span>
                                {h.detalhe && <p className="text-xs text-gray-500 mt-0.5">{h.detalhe}</p>}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {(alerta.status === "REJEITADA" || alerta.status === "ERRO") && (
                      <button
                        onClick={() => { onReanexar(alerta.fechamentoId); onClose(); }}
                        className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold active:bg-blue-700"
                      >
                        <RefreshCw size={14} />
                        Reenviar NF
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="px-5 pb-6 pt-3 border-t border-gray-100 flex-shrink-0">
          <button
            onClick={onClose}
            className="w-full py-3.5 rounded-2xl border-2 border-gray-200 text-gray-700 font-semibold text-sm"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
