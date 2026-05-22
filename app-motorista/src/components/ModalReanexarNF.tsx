"use client";

import { useState } from "react";
import { X, FileText, Upload, Loader2, CheckCircle, AlertCircle, Camera, Info } from "lucide-react";
import { CameraUpload } from "@/components/CameraUpload";

interface ModalReanexarNFProps {
  fechamentoId: string;
  fechamentoPeriodo?: string;
  motivoRejeicao?: string;
  onConfirm: (file: File | null, imageDataUrl?: string) => void;
  onClose: () => void;
}

const TIPS = [
  "Enquadre toda a nota fiscal na foto",
  "Garanta boa iluminação — sem sombras",
  "A nota deve estar aberta e legível",
  "Evite reflexos sobre o papel",
  "O número da NF deve estar visível",
];

export function ModalReanexarNF({
  fechamentoId,
  fechamentoPeriodo,
  motivoRejeicao,
  onConfirm,
  onClose,
}: ModalReanexarNFProps) {
  const [mode, setMode] = useState<"photo" | "file">("photo");
  const [photo, setPhoto] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = mode === "photo" ? photo !== "" : selectedFile !== null;

  async function handleSubmit() {
    if (!canSubmit || submitting) return;
    setSubmitting(true);
    try {
      if (mode === "photo") {
        onConfirm(null, photo);
      } else {
        onConfirm(selectedFile);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-end">
      <div className="bg-white w-full rounded-t-3xl max-h-[94vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Reenviar Nota Fiscal</h2>
            {fechamentoPeriodo && (
              <p className="text-xs text-gray-500 mt-0.5">{fechamentoPeriodo}</p>
            )}
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
            <X size={16} className="text-gray-600" />
          </button>
        </div>

        <div className="px-5 py-4 space-y-5">
          {/* Rejection reason */}
          {motivoRejeicao && (
            <div className="bg-red-50 rounded-2xl p-4 flex gap-3">
              <AlertCircle size={18} className="text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-red-800">Motivo da rejeição</p>
                <p className="text-sm text-red-700 mt-0.5">{motivoRejeicao}</p>
              </div>
            </div>
          )}

          {/* Mode toggle */}
          <div className="flex rounded-2xl border-2 border-gray-100 overflow-hidden">
            <button
              type="button"
              onClick={() => setMode("photo")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold transition-colors ${
                mode === "photo" ? "bg-blue-600 text-white" : "text-gray-500"
              }`}
            >
              <Camera size={16} />
              Foto da NF
            </button>
            <button
              type="button"
              onClick={() => setMode("file")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold transition-colors ${
                mode === "file" ? "bg-blue-600 text-white" : "text-gray-500"
              }`}
            >
              <FileText size={16} />
              Arquivo PDF
            </button>
          </div>

          {/* Photo mode */}
          {mode === "photo" && (
            <div className="space-y-4">
              <CameraUpload
                onCapture={setPhoto}
                value={photo}
                label="Fotografar NF"
                hint="Tire uma foto clara da nota fiscal"
                required
              />

              {/* Tips */}
              <div className="bg-blue-50 rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Info size={14} className="text-blue-600" />
                  <p className="text-xs font-bold text-blue-700">Dicas para uma boa foto</p>
                </div>
                <ul className="space-y-1.5">
                  {TIPS.map((tip, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-blue-600">
                      <span className="font-bold mt-0.5">{i + 1}.</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* File mode */}
          {mode === "file" && (
            <div className="space-y-3">
              <label className="block">
                <div className={`flex flex-col items-center gap-3 p-6 border-2 border-dashed rounded-2xl transition-colors cursor-pointer ${
                  selectedFile ? "border-green-400 bg-green-50" : "border-gray-300 bg-gray-50 active:bg-gray-100"
                }`}>
                  {selectedFile ? (
                    <>
                      <CheckCircle size={32} className="text-green-500" />
                      <p className="text-sm font-semibold text-green-700">{selectedFile.name}</p>
                      <p className="text-xs text-green-600">{(selectedFile.size / 1024).toFixed(0)} KB</p>
                    </>
                  ) : (
                    <>
                      <Upload size={32} className="text-gray-400" />
                      <p className="text-sm font-semibold text-gray-600">Selecionar PDF</p>
                      <p className="text-xs text-gray-400">Apenas PDF · máx. 5 MB</p>
                    </>
                  )}
                </div>
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0] ?? null;
                    if (file && file.type !== "application/pdf") return;
                    if (file && file.size > 5 * 1024 * 1024) return;
                    setSelectedFile(file);
                  }}
                />
              </label>
            </div>
          )}

          {/* Actions */}
          <div className="grid grid-cols-2 gap-3 pb-2">
            <button
              onClick={onClose}
              className="py-3.5 rounded-2xl border-2 border-gray-200 text-gray-700 font-semibold text-sm"
            >
              Cancelar
            </button>
            <button
              onClick={handleSubmit}
              disabled={!canSubmit || submitting}
              className="py-3.5 rounded-2xl bg-blue-600 text-white font-semibold text-sm disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {submitting ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Upload size={16} />
              )}
              {submitting ? "Enviando..." : "Enviar NF"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
