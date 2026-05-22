"use client";

import { useState, useRef } from "react";
import { Camera, X, RotateCcw, CheckCircle } from "lucide-react";

interface PODCaptureProps {
  onCapture: (dataUrl: string) => void;
  foto?: string;
  gps?: { latitude: number; longitude: number } | null;
}

async function applyWatermark(
  dataUrl: string,
  gps: { latitude: number; longitude: number } | null
): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0);

      const barH = Math.round(img.height * 0.09);
      const fontSize = Math.round(barH * 0.32);
      const pad = Math.round(barH * 0.18);

      ctx.fillStyle = "rgba(0,0,0,0.72)";
      ctx.fillRect(0, img.height - barH, img.width, barH);

      ctx.fillStyle = "#ffffff";
      ctx.font = `bold ${fontSize}px monospace`;
      ctx.textBaseline = "middle";

      const now = new Date();
      const ts = now.toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" });
      const gpsText = gps
        ? `GPS: ${gps.latitude.toFixed(5)}, ${gps.longitude.toFixed(5)}`
        : "GPS: indisponível";

      ctx.fillText(ts, pad, img.height - barH * 0.65);
      ctx.fillStyle = "#aaffaa";
      ctx.font = `${Math.round(fontSize * 0.85)}px monospace`;
      ctx.fillText(gpsText, pad, img.height - barH * 0.28);

      resolve(canvas.toDataURL("image/jpeg", 0.88));
    };
    img.src = dataUrl;
  });
}

export function PODCapture({ onCapture, foto, gps }: PODCaptureProps) {
  const [preview, setPreview] = useState<string | null>(foto ?? null);
  const [processing, setProcessing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setProcessing(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const raw = reader.result as string;
      const watermarked = await applyWatermark(raw, gps ?? null);
      setPreview(watermarked);
      onCapture(watermarked);
      setProcessing(false);
    };
    reader.readAsDataURL(file);
  }

  function handleClear() {
    setPreview(null);
    if (inputRef.current) inputRef.current.value = "";
    onCapture("");
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileChange}
      />

      {preview ? (
        <div className="relative rounded-2xl overflow-hidden border-2 border-green-400 shadow-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="Foto da entrega" className="w-full h-56 object-cover" />
          <div className="absolute top-3 right-3 flex gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="bg-white/90 backdrop-blur rounded-full p-2.5 shadow-md"
            >
              <RotateCcw size={16} className="text-gray-700" />
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="bg-white/90 backdrop-blur rounded-full p-2.5 shadow-md"
            >
              <X size={16} className="text-red-500" />
            </button>
          </div>
          <div className="absolute top-3 left-3 bg-green-500 rounded-full p-1.5 shadow-md">
            <CheckCircle size={14} className="text-white" />
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={processing}
          className="w-full h-44 border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center gap-3 bg-gray-50 active:bg-gray-100 transition-colors disabled:opacity-50"
        >
          {processing ? (
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center">
                <Camera size={30} className="text-blue-600" />
              </div>
              <div className="text-center px-4">
                <p className="text-sm font-bold text-gray-700">Tirar Foto</p>
                <p className="text-xs text-gray-400 mt-0.5">Foto obrigatória · GPS + horário automáticos</p>
              </div>
            </>
          )}
        </button>
      )}
    </div>
  );
}
