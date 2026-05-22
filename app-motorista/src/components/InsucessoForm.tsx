"use client";

import { useState } from "react";
import type { MotivoInsucesso } from "@/types";

interface InsucessoFormProps {
  onSubmit: (motivo: MotivoInsucesso, observacao: string) => void;
  loading?: boolean;
}

const motivos: { value: MotivoInsucesso; label: string; emoji: string }[] = [
  { value: "AUSENTE", label: "Destinatário ausente", emoji: "🚪" },
  { value: "RECUSOU", label: "Recusou a entrega", emoji: "❌" },
  { value: "ENDERECO_ERRADO", label: "Endereço incorreto", emoji: "📍" },
  { value: "CAIXA_DANIFICADA", label: "Embalagem danificada", emoji: "📦" },
  { value: "OUTRO", label: "Outro motivo", emoji: "💬" },
];

export function InsucessoForm({ onSubmit, loading }: InsucessoFormProps) {
  const [motivo, setMotivo] = useState<MotivoInsucesso | "">("");
  const [observacao, setObservacao] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!motivo) return;
    onSubmit(motivo, observacao);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <p className="text-sm font-semibold text-gray-700 mb-3">Motivo do insucesso</p>
        <div className="space-y-2">
          {motivos.map((m) => (
            <button
              key={m.value}
              type="button"
              onClick={() => setMotivo(m.value)}
              className={`w-full text-left px-4 py-3.5 rounded-xl border-2 flex items-center gap-3 transition-colors ${
                motivo === m.value
                  ? "border-red-500 bg-red-50"
                  : "border-gray-200 bg-white"
              }`}
            >
              <span className="text-xl">{m.emoji}</span>
              <span className={`text-sm font-medium ${motivo === m.value ? "text-red-700" : "text-gray-700"}`}>
                {m.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1.5">
          Observações <span className="text-gray-400 font-normal">(opcional)</span>
        </label>
        <textarea
          value={observacao}
          onChange={(e) => setObservacao(e.target.value)}
          placeholder="Descreva o que aconteceu..."
          rows={3}
          className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-400 resize-none"
        />
      </div>

      <button
        type="submit"
        disabled={!motivo || loading}
        className="w-full py-4 bg-red-600 text-white font-bold rounded-2xl text-base disabled:opacity-50 active:scale-95 transition-transform"
      >
        {loading ? "Registrando..." : "Registrar Insucesso"}
      </button>
    </form>
  );
}
