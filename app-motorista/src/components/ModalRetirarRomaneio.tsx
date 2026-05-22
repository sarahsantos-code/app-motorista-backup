"use client";

import { useState, useEffect } from "react";
import { X, Camera, MapPin, Smartphone, CheckCircle, Loader2, AlertCircle } from "lucide-react";
import { CameraUpload } from "@/components/CameraUpload";

interface Props {
  rotaId: string;
  rotaNome: string;
  onConfirm: (dados: { foto: string; lat: number | null; lng: number | null; device: string }) => void;
  onClose: () => void;
}

export function ModalRetirarRomaneio({ rotaId, rotaNome, onConfirm, onClose }: Props) {
  const [foto, setFoto] = useState("");
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [gpsStatus, setGpsStatus] = useState<"idle" | "loading" | "ok" | "denied">("idle");
  const [submitting, setSubmitting] = useState(false);
  const device = typeof navigator !== "undefined" ? navigator.userAgent.slice(0, 80) : "desconhecido";
  const now = new Date().toLocaleString("pt-BR");

  useEffect(() => {
    setGpsStatus("loading");
    if (!navigator.geolocation) { setGpsStatus("denied"); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => { setLat(pos.coords.latitude); setLng(pos.coords.longitude); setGpsStatus("ok"); },
      () => setGpsStatus("denied"),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }, []);

  async function handleConfirm() {
    if (!foto) return;
    setSubmitting(true);
    try {
      await fetch("/api/motorista/romaneio/retirar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rotaId, foto, lat, lng, device, timestamp: new Date().toISOString() }),
      });
      onConfirm({ foto, lat, lng, device });
    } catch {
      onConfirm({ foto, lat, lng, device });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-white rounded-t-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-gray-100">
          <div>
            <h2 className="font-black text-gray-900 text-lg">Retirar Romaneio</h2>
            <p className="text-xs text-gray-400 mt-0.5">{rotaNome}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100">
            <X size={20} className="text-gray-400" />
          </button>
        </div>

        <div className="px-5 py-4 space-y-5 overflow-y-auto max-h-[75vh]">
          {/* Foto facial */}
          <div>
            <p className="text-sm font-bold text-gray-700 mb-2 flex items-center gap-1.5">
              <Camera size={15} className="text-blue-500" />
              Selfie obrigatória <span className="text-red-500">*</span>
            </p>
            <p className="text-xs text-gray-400 mb-3">Posicione o rosto no centro e garanta boa iluminação</p>
            <CameraUpload
              onCapture={setFoto}
              value={foto}
              label="Tirar selfie"
              hint="Câmera frontal será usada"
              capture="user"
              required
            />
          </div>

          {/* GPS */}
          <div className="bg-gray-50 rounded-2xl p-4 space-y-2">
            <p className="text-xs font-bold text-gray-600 uppercase tracking-wider">Dados de evidência</p>
            <div className="flex items-center gap-2.5 text-sm">
              <MapPin size={15} className={gpsStatus === "ok" ? "text-green-500" : "text-gray-400"} />
              <span className="text-gray-600">GPS:</span>
              {gpsStatus === "loading" && <span className="text-gray-400 flex items-center gap-1"><Loader2 size={12} className="animate-spin" /> Obtendo...</span>}
              {gpsStatus === "ok" && <span className="text-green-600 font-semibold">{lat?.toFixed(5)}, {lng?.toFixed(5)}</span>}
              {gpsStatus === "denied" && (
                <span className="text-amber-500 flex items-center gap-1">
                  <AlertCircle size={12} /> Não disponível
                </span>
              )}
            </div>
            <div className="flex items-start gap-2.5 text-sm">
              <Smartphone size={15} className="text-gray-400 flex-shrink-0 mt-0.5" />
              <span className="text-gray-500 text-xs truncate">{device}</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-gray-400">
              <CheckCircle size={12} />
              <span>{now}</span>
            </div>
          </div>

          {!foto && (
            <div className="flex items-center gap-2 bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-3">
              <AlertCircle size={15} className="text-yellow-500 flex-shrink-0" />
              <p className="text-xs text-yellow-700">A foto facial é obrigatória para retirar o romaneio.</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 pb-6 pt-4 border-t border-gray-100">
          <button
            onClick={handleConfirm}
            disabled={!foto || submitting}
            className="w-full py-4 bg-blue-600 text-white font-black rounded-2xl text-base flex items-center justify-center gap-2 disabled:opacity-50 active:scale-[0.98] transition-all"
          >
            {submitting ? (
              <><Loader2 size={20} className="animate-spin" /> Registrando...</>
            ) : (
              <><CheckCircle size={20} /> Confirmar retirada</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
