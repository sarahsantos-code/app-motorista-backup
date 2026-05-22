"use client";

import { useEffect, useRef, useState } from "react";
import { ScanLine, X, Camera, CameraOff } from "lucide-react";

const NATU_REGEX = /^NATU\d{8}(_\d+)?$/;
const BCM_REGEX = /^BCM\d+$/i;

interface BarcodeScannerProps {
  onScan: (code: string) => void;
  expectedCode?: string;
}

export function BarcodeScanner({ onScan, expectedCode }: BarcodeScannerProps) {
  const [manualCode, setManualCode] = useState("");
  const [status, setStatus] = useState<"idle" | "match" | "invalid">("idle");
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const scannerRef = useRef<InstanceType<typeof import("html5-qrcode").Html5Qrcode> | null>(null);
  const divId = "qr-reader-container";

  async function startCamera() {
    setCameraError(null);
    setCameraActive(true);
    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      const scanner = new Html5Qrcode(divId);
      scannerRef.current = scanner;
      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 240, height: 100 } },
        (decodedText) => {
          if (navigator.vibrate) navigator.vibrate([80, 40, 80]);
          validateAndSubmit(decodedText);
          stopCamera();
        },
        undefined
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setCameraError(msg.includes("Permission") ? "Câmera bloqueada — verifique permissões" : "Câmera indisponível");
      setCameraActive(false);
    }
  }

  async function stopCamera() {
    try {
      if (scannerRef.current?.isScanning) {
        await scannerRef.current.stop();
      }
    } catch {
      // ignore
    }
    scannerRef.current = null;
    setCameraActive(false);
  }

  function validateAndSubmit(code: string) {
    const normalized = code.trim().toUpperCase();
    if (!NATU_REGEX.test(normalized) && !BCM_REGEX.test(normalized)) {
      setStatus("invalid");
      return;
    }
    setStatus("match");
    onScan(normalized);
  }

  function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!manualCode.trim()) return;
    validateAndSubmit(manualCode.trim());
  }

  function handleClear() {
    setManualCode("");
    setStatus("idle");
  }

  useEffect(() => {
    return () => { stopCamera(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-3">
      {/* Camera viewfinder */}
      <div className="bg-gray-900 rounded-2xl overflow-hidden relative">
        <div id={divId} className={cameraActive ? "min-h-[200px]" : "hidden"} />
        {!cameraActive && (
          <div className="flex flex-col items-center gap-3 p-6">
            <ScanLine size={48} className="text-green-400" />
            <p className="text-gray-300 text-sm text-center">
              Ative a câmera ou digite o código manualmente
            </p>
          </div>
        )}
        {cameraActive && (
          <div className="absolute inset-x-0 bottom-0 p-3 flex justify-center">
            <div className="w-60 h-14 border-2 border-green-400 rounded-lg opacity-70 pointer-events-none" />
          </div>
        )}
      </div>

      {cameraError && (
        <p className="text-red-600 text-xs bg-red-50 rounded-lg px-3 py-2">{cameraError}</p>
      )}

      {/* Camera toggle */}
      <button
        type="button"
        onClick={cameraActive ? stopCamera : startCamera}
        className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-colors ${
          cameraActive
            ? "bg-red-100 text-red-700 active:bg-red-200"
            : "bg-green-100 text-green-700 active:bg-green-200"
        }`}
      >
        {cameraActive ? <CameraOff size={16} /> : <Camera size={16} />}
        {cameraActive ? "Desativar câmera" : "Ativar câmera"}
      </button>

      {/* Manual entry */}
      <form onSubmit={handleManualSubmit} className="flex gap-2">
        <input
          type="text"
          value={manualCode}
          onChange={(e) => { setManualCode(e.target.value.toUpperCase()); setStatus("idle"); }}
          placeholder="NATU00000000 ou BCM000..."
          maxLength={20}
          className={`flex-1 border-2 rounded-xl px-4 py-3 text-sm font-mono focus:outline-none ${
            status === "match"
              ? "border-green-500 bg-green-50"
              : status === "invalid"
              ? "border-red-500 bg-red-50"
              : "border-gray-200"
          }`}
        />
        {manualCode && (
          <button type="button" onClick={handleClear}
            className="px-3 border-2 border-gray-200 rounded-xl text-gray-500">
            <X size={16} />
          </button>
        )}
        <button
          type="submit"
          disabled={!manualCode.trim()}
          className="px-4 bg-blue-600 text-white rounded-xl text-sm font-semibold disabled:opacity-50"
        >
          OK
        </button>
      </form>

      {status === "invalid" && (
        <p className="text-red-600 text-xs bg-red-50 rounded-lg px-3 py-2">
          Formato inválido. Aceito: <span className="font-mono font-bold">NATU</span> + 8 dígitos (ex: NATU14937104) ou <span className="font-mono font-bold">BCM</span> + números (ex: BCM123456)
        </p>
      )}
      {status === "match" && (
        <p className="text-green-600 text-xs bg-green-50 rounded-lg px-3 py-2">
          ✓ Código verificado com sucesso
        </p>
      )}
    </div>
  );
}
