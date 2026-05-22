"use client";

import { useState } from "react";
import { X, XCircle, Loader2, MapPin, AlertCircle, ChevronDown, ChevronRight } from "lucide-react";
import { PODCapture } from "@/components/PODCapture";
import { useGeolocation } from "@/hooks/useGeolocation";

export type TipoInsucesso =
  | "cliente_ausente"
  | "portaria_sem_autorizacao"
  | "destinatario_desconhecido"
  | "recusa_cliente"
  | "comercial_fechado"
  | "mudou_endereco"
  | "endereco_nao_localizado"
  | "area_risco"
  | "condicoes_climaticas";

const TIPOS_INSUCESSO: { value: TipoInsucesso; label: string }[] = [
  { value: "cliente_ausente", label: "Cliente ausente" },
  { value: "portaria_sem_autorizacao", label: "Portaria/Recepção sem autorização" },
  { value: "destinatario_desconhecido", label: "Destinatário desconhecido no endereço" },
  { value: "recusa_cliente", label: "Recusa do pedido pelo cliente" },
  { value: "comercial_fechado", label: "Endereço comercial fechado" },
  { value: "mudou_endereco", label: "Cliente mudou de endereço" },
  { value: "endereco_nao_localizado", label: "Endereço não localizado" },
  { value: "area_risco", label: "Área de risco / restrição de acesso" },
  { value: "condicoes_climaticas", label: "Condições climáticas adversas" },
];

export interface InsucessoConfirmadoData {
  tipoInsucesso: TipoInsucesso;
  foto: string;
  observacoes: string;
  gps?: { latitude: number; longitude: number };
}

interface ModalRegistrarInsucessoProps {
  pedidoId: string;
  codigoRastreio: string;
  destinatario: string;
  endereco: string;
  onConfirm: (data: InsucessoConfirmadoData) => void;
  onClose: () => void;
}

export function ModalRegistrarInsucesso({
  pedidoId, codigoRastreio, destinatario, endereco, onConfirm, onClose,
}: ModalRegistrarInsucessoProps) {
  const [tipoInsucesso, setTipoInsucesso] = useState<TipoInsucesso | "">("");
  const [foto, setFoto] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const geo = useGeolocation();
  const gps = geo.latitude != null && geo.longitude != null
    ? { latitude: geo.latitude, longitude: geo.longitude }
    : undefined;

  const canSubmit = !!tipoInsucesso && foto !== "" && !submitting;
  const selectedTipo = TIPOS_INSUCESSO.find((t) => t.value === tipoInsucesso);

  async function handleConfirm() {
    if (!canSubmit || !tipoInsucesso) return;
    setSubmitting(true);
    try {
      onConfirm({ tipoInsucesso, foto, observacoes, gps });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-end">
      <div className="bg-white w-full rounded-t-3xl max-h-[96vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-red-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
              <XCircle size={20} className="text-red-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Registrar Insucesso</h2>
              <p className="text-xs text-gray-500 mt-0.5 font-mono">{codigoRastreio}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
            <X size={16} className="text-gray-600" />
          </button>
        </div>

        <div className="px-5 py-4 space-y-5">
          {/* Pedido */}
          <div className="bg-red-50 rounded-2xl p-3 flex items-start gap-2">
            <MapPin size={14} className="text-red-400 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-xs font-bold text-red-700">{destinatario}</p>
              <p className="text-xs text-red-500">{endereco}</p>
            </div>
            <div className="text-xs">
              {geo.loading && <Loader2 size={10} className="animate-spin text-gray-400" />}
              {gps && <span className="text-green-600 font-medium">GPS ✓</span>}
              {geo.error && <span className="text-orange-500">GPS ✗</span>}
            </div>
          </div>

          {/* Tipo de insucesso */}
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              Tipo de insucesso <span className="text-red-500">*</span>
            </label>
            <button
              type="button"
              onClick={() => setShowDropdown(!showDropdown)}
              className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl border-2 transition-colors ${
                tipoInsucesso ? "border-red-400 bg-red-50" : "border-gray-200 bg-white"
              }`}
            >
              <span className={`text-sm ${tipoInsucesso ? "font-semibold text-gray-900" : "text-gray-400"}`}>
                {selectedTipo ? selectedTipo.label : "Selecione o motivo..."}
              </span>
              <ChevronDown size={16} className={`text-gray-400 transition-transform ${showDropdown ? "rotate-180" : ""}`} />
            </button>

            {showDropdown && (
              <div className="mt-1 border-2 border-gray-200 rounded-2xl overflow-hidden shadow-lg">
                {TIPOS_INSUCESSO.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => { setTipoInsucesso(t.value); setShowDropdown(false); }}
                    className={`w-full flex items-center gap-3 px-4 py-3.5 border-b border-gray-50 last:border-0 text-left transition-colors ${
                      tipoInsucesso === t.value ? "bg-red-50" : "bg-white active:bg-gray-50"
                    }`}
                  >
                    <span className={`text-sm font-semibold ${tipoInsucesso === t.value ? "text-red-700" : "text-gray-800"}`}>
                      {t.label}
                    </span>
                    {tipoInsucesso === t.value && <XCircle size={14} className="ml-auto text-red-500" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Foto obrigatória */}
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              Foto do local <span className="text-red-500">*</span>
            </label>
            <p className="text-xs text-gray-400 mb-2">Fotografe o local para registrar o insucesso</p>
            <PODCapture onCapture={setFoto} foto={foto} gps={gps} />
            {!foto && (
              <p className="text-xs text-red-500 bg-red-50 rounded-xl px-3 py-2 mt-2">
                ⚠️ Foto é obrigatória para registrar o insucesso
              </p>
            )}
          </div>

          {/* Observações */}
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              Observações {tipoInsucesso === "area_risco" && <span className="text-red-500">*</span>}
            </label>
            <textarea
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              placeholder="Descreva detalhes sobre o insucesso..."
              rows={4}
              className="w-full border-2 border-gray-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-red-300 resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pb-2">
            <button
              onClick={onClose}
              className="px-5 py-3.5 rounded-2xl border-2 border-gray-200 text-gray-700 font-semibold text-sm active:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              onClick={handleConfirm}
              disabled={!canSubmit}
              className="flex-1 py-3.5 rounded-2xl bg-red-600 text-white font-bold text-sm active:bg-red-700 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {submitting ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <XCircle size={16} />
              )}
              {submitting ? "Registrando..." : "Confirmar Insucesso ❌"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
