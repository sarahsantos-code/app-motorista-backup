"use client";

import { useRef, useState } from "react";
import { Camera, X, RotateCcw, CheckCircle, Loader2 } from "lucide-react";

interface CameraUploadProps {
  onCapture: (dataUrl: string) => void;
  value?: string;
  label?: string;
  hint?: string;
  accept?: string;
  required?: boolean;
  capture?: "environment" | "user";
}

export function CameraUpload({
  onCapture,
  value,
  label = "Tirar Foto",
  hint = "Aponte a câmera para o local",
  accept = "image/*",
  required = false,
  capture = "environment",
}: CameraUploadProps) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const [processing, setProcessing] = useState(false);

  async function handleFile(file: File) {
    setProcessing(true);
    const reader = new FileReader();
    reader.onload = () => {
      onCapture(reader.result as string);
      setProcessing(false);
    };
    reader.readAsDataURL(file);
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = "";
  }

  function handleClear() {
    onCapture("");
  }

  return (
    <div>
      <input ref={cameraRef} type="file" accept={accept} capture={capture} className="hidden" onChange={handleChange} />

      {value ? (
        <div className="relative rounded-2xl overflow-hidden border-2 border-green-400 shadow-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Captura" className="w-full h-52 object-cover" />
          <div className="absolute top-3 right-3 flex gap-2">
            <button type="button" onClick={() => cameraRef.current?.click()}
              className="bg-white/90 backdrop-blur rounded-full p-2.5 shadow-md">
              <RotateCcw size={16} className="text-gray-700" />
            </button>
            <button type="button" onClick={handleClear}
              className="bg-white/90 backdrop-blur rounded-full p-2.5 shadow-md">
              <X size={16} className="text-red-500" />
            </button>
          </div>
          <div className="absolute top-3 left-3 bg-green-500 rounded-full p-1.5 shadow-md">
            <CheckCircle size={14} className="text-white" />
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {required && (
            <p className="text-xs text-red-500 font-medium">* Foto obrigatória</p>
          )}
          <button
            type="button"
            onClick={() => cameraRef.current?.click()}
            disabled={processing}
            className="w-full flex flex-col items-center gap-2 p-5 border-2 border-dashed border-blue-300 rounded-2xl bg-blue-50 active:bg-blue-100 transition-colors disabled:opacity-50"
          >
            {processing ? (
              <Loader2 size={28} className="text-blue-500 animate-spin" />
            ) : (
              <Camera size={28} className="text-blue-600" />
            )}
            <span className="text-sm font-semibold text-blue-700">{label}</span>
          </button>
          {hint && <p className="text-xs text-gray-400 text-center">{hint}</p>}
        </div>
      )}
    </div>
  );
}
