"use client";

import { useState, useRef } from "react";
import { X, ScanLine, CheckCircle, XCircle, MapPin, Package, User, Layers, Keyboard } from "lucide-react";
import { BarcodeScanner } from "@/components/BarcodeScanner";

export interface ScannedPedido {
  id: string;
  codigo: string;
  destinatario: string;
  endereco: string;
  cidade: string;
  cep: string;
}

interface ScannerModalProps {
  onConfirmarEntrega: (pedido: ScannedPedido) => void;
  onRegistrarInsucesso: (pedido: ScannedPedido) => void;
  onClose: () => void;
  pedidoInicial?: ScannedPedido;
}

const MULTI_VOLUME_REGEX = /^(NATU\d{8})_(\d+)$/;

async function buscarPedidoPorCodigo(codigo: string): Promise<ScannedPedido | null> {
  try {
    const res = await fetch("/api/pedidos/buscar-por-codigo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ codigo }),
    });
    if (res.ok) return await res.json();
  } catch {
    // fall through to mock
  }
  const baseCode = codigo.replace(/_\d+$/, "");
  if (/^NATU\d{8}$/.test(baseCode)) {
    return {
      id: crypto.randomUUID(),
      codigo: baseCode,
      destinatario: "Sirlei Terezinha Sucolotti",
      endereco: "S Leopoldo, 945, Centro",
      cidade: "Portão/RS",
      cep: "93180-000",
    };
  }
  return null;
}

export function ScannerModal({
  onConfirmarEntrega,
  onRegistrarInsucesso,
  onClose,
  pedidoInicial,
}: ScannerModalProps) {
  const [step, setStep] = useState<"scan" | "found" | "notfound" | "multivolume">(
    pedidoInicial ? "found" : "scan"
  );
  const [pedido, setPedido] = useState<ScannedPedido | null>(pedidoInicial ?? null);
  const [loading, setLoading] = useState(false);
  const [manualFallback, setManualFallback] = useState("");
  const [manualInput, setManualInput] = useState("");
  const manualRef = useRef<HTMLInputElement>(null);

  // Multi-volume state
  const [baseCodeMV, setBaseCodeMV] = useState<string>("");
  const [scannedVolumes, setScannedVolumes] = useState<string[]>([]);

  async function handleScan(rawCode: string) {
    const mvMatch = MULTI_VOLUME_REGEX.exec(rawCode);

    if (mvMatch) {
      const baseCode = mvMatch[1];
      const volumeLabel = rawCode; // e.g. NATU14937101_2

      if (step !== "multivolume" || baseCodeMV !== baseCode) {
        // First multi-volume scan — fetch pedido and enter multivolume step
        setLoading(true);
        const found = await buscarPedidoPorCodigo(baseCode);
        setLoading(false);
        if (found) {
          setPedido(found);
          setBaseCodeMV(baseCode);
          setScannedVolumes([volumeLabel]);
          setStep("multivolume");
        } else {
          setStep("notfound");
        }
      } else {
        // Additional volume for same base code
        if (!scannedVolumes.includes(volumeLabel)) {
          setScannedVolumes((prev) => [...prev, volumeLabel]);
        }
      }
      return;
    }

    // Single-volume code
    setLoading(true);
    const found = await buscarPedidoPorCodigo(rawCode);
    setLoading(false);
    if (found) {
      setPedido(found);
      setStep("found");
    } else {
      setStep("notfound");
    }
  }

  function handleScanAnother() {
    setStep("scan");
  }

  function handleConfirmAllVolumes() {
    if (pedido) setStep("found");
  }

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-end">
      <div className="bg-white w-full rounded-t-3xl max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
              <ScanLine size={20} className="text-blue-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {step === "scan" && "Escanear Etiqueta"}
                {step === "found" && "Pedido Encontrado"}
                {step === "notfound" && "Pedido Não Encontrado"}
                {step === "multivolume" && "Verificação de Volumes"}
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                {step === "scan" && "Leitura obrigatória antes de prosseguir"}
                {step === "found" && "Confirme os dados abaixo"}
                {step === "multivolume" && "Escaneie todos os volumes do pedido"}
                {step === "notfound" && "Verifique o código e tente novamente"}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
            <X size={16} className="text-gray-600" />
          </button>
        </div>

        <div className="px-5 py-4 space-y-4">
          {step === "scan" && (
            <>
              <div className="bg-blue-50 rounded-2xl p-4 text-sm text-blue-700 flex items-start gap-2">
                <ScanLine size={16} className="flex-shrink-0 mt-0.5" />
                <span>Posicione o código de barras dentro da área destacada ou digite o código abaixo.</span>
              </div>
              <BarcodeScanner onScan={handleScan} />
              {loading && (
                <div className="flex items-center gap-2 justify-center py-4">
                  <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                  <span className="text-sm text-gray-500">Buscando pedido...</span>
                </div>
              )}
              <div className="border-t border-gray-100 pt-4">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                  <Keyboard size={12} /> Digitar código manualmente
                </p>
                <div className="flex gap-2">
                  <input
                    ref={manualRef}
                    type="text"
                    value={manualInput}
                    onChange={(e) => setManualInput(e.target.value.toUpperCase())}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && manualInput.trim()) {
                        handleScan(manualInput.trim());
                        setManualInput("");
                      }
                    }}
                    placeholder="NATU00000000"
                    maxLength={15}
                    className="flex-1 border-2 border-gray-200 rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:border-blue-300 uppercase"
                  />
                  <button
                    onClick={() => { handleScan(manualInput.trim()); setManualInput(""); }}
                    disabled={!manualInput.trim() || loading}
                    className="px-5 bg-blue-600 text-white rounded-xl text-sm font-bold disabled:opacity-40 active:bg-blue-700"
                  >
                    Buscar
                  </button>
                </div>
              </div>
            </>
          )}

          {step === "multivolume" && pedido && (
            <>
              <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-4 flex items-center gap-3">
                <Layers size={20} className="text-amber-600 flex-shrink-0" />
                <div>
                  <p className="text-sm font-bold text-amber-700">Pedido com múltiplos volumes</p>
                  <p className="text-xs text-amber-600 font-mono mt-0.5">{baseCodeMV}</p>
                </div>
              </div>

              <div className="bg-gray-50 rounded-2xl p-4 space-y-3">
                <div className="flex items-start gap-2.5">
                  <User size={15} className="text-gray-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-400 font-medium">Destinatário</p>
                    <p className="text-sm font-bold text-gray-900">{pedido.destinatario}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin size={15} className="text-gray-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-400 font-medium">Endereço</p>
                    <p className="text-sm text-gray-700">{pedido.endereco}</p>
                    <p className="text-xs text-gray-500">{pedido.cep} {pedido.cidade}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white border-2 border-gray-100 rounded-2xl p-4 space-y-2">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Volumes escaneados</p>
                {scannedVolumes.map((vol) => (
                  <div key={vol} className="flex items-center gap-2.5">
                    <CheckCircle size={16} className="text-green-500 flex-shrink-0" />
                    <span className="text-sm font-mono text-gray-800">{vol}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-2.5 pb-2">
                <button
                  onClick={handleScanAnother}
                  className="w-full flex items-center justify-center gap-2 py-4 bg-blue-600 text-white rounded-2xl font-bold text-base active:bg-blue-700"
                >
                  <ScanLine size={20} /> Escanear próximo volume
                </button>
                <button
                  onClick={handleConfirmAllVolumes}
                  className="w-full flex items-center justify-center gap-2 py-3 border-2 border-green-500 text-green-700 rounded-2xl font-semibold text-sm active:bg-green-50"
                >
                  <CheckCircle size={16} /> Todos os volumes verificados
                </button>
              </div>
            </>
          )}

          {step === "found" && pedido && (
            <>
              <div className="bg-green-50 border-2 border-green-200 rounded-2xl p-4 flex items-center gap-3">
                <CheckCircle size={20} className="text-green-600 flex-shrink-0" />
                <div>
                  <p className="text-sm font-bold text-green-700">Pedido encontrado!</p>
                  <p className="text-xs text-green-600 font-mono mt-0.5">{pedido.codigo}</p>
                </div>
              </div>

              <div className="bg-gray-50 rounded-2xl p-4 space-y-3">
                <div className="flex items-start gap-2.5">
                  <Package size={15} className="text-gray-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-400 font-medium">Código</p>
                    <p className="text-sm font-bold text-gray-900 font-mono">{pedido.codigo}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <User size={15} className="text-gray-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-400 font-medium">Destinatário</p>
                    <p className="text-sm font-bold text-gray-900">{pedido.destinatario}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin size={15} className="text-gray-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-400 font-medium">Endereço</p>
                    <p className="text-sm text-gray-700">{pedido.endereco}</p>
                    <p className="text-xs text-gray-500">{pedido.cep} {pedido.cidade}</p>
                  </div>
                </div>
                {scannedVolumes.length > 0 && (
                  <div className="flex items-start gap-2.5">
                    <Layers size={15} className="text-gray-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-gray-400 font-medium">Volumes verificados</p>
                      <p className="text-sm text-gray-700">{scannedVolumes.length} volume{scannedVolumes.length > 1 ? "s" : ""}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2.5 pb-2">
                <button
                  onClick={() => onConfirmarEntrega(pedido)}
                  className="w-full flex items-center justify-center gap-2 py-4 bg-green-600 text-white rounded-2xl font-bold text-base active:bg-green-700"
                >
                  <CheckCircle size={20} /> Confirmar Entrega ✅
                </button>
                <button
                  onClick={() => onRegistrarInsucesso(pedido)}
                  className="w-full flex items-center justify-center gap-2 py-4 bg-red-600 text-white rounded-2xl font-bold text-base active:bg-red-700"
                >
                  <XCircle size={20} /> Registrar Insucesso ❌
                </button>
                <button
                  onClick={() => { setStep("scan"); setScannedVolumes([]); setBaseCodeMV(""); }}
                  className="w-full py-3 border-2 border-gray-200 text-gray-600 rounded-2xl font-semibold text-sm active:bg-gray-50"
                >
                  Escanear novamente
                </button>
              </div>
            </>
          )}

          {step === "notfound" && (
            <>
              <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-4 flex items-center gap-3">
                <XCircle size={20} className="text-red-600 flex-shrink-0" />
                <div>
                  <p className="text-sm font-bold text-red-700">Pedido não encontrado</p>
                  <p className="text-xs text-red-600 mt-0.5">Verifique o código e tente novamente</p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-bold text-gray-800">Tentar com outro código</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={manualFallback}
                    onChange={(e) => setManualFallback(e.target.value.toUpperCase())}
                    placeholder="NATU00000000"
                    maxLength={15}
                    className="flex-1 border-2 border-gray-200 rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:border-blue-300"
                  />
                  <button
                    onClick={() => handleScan(manualFallback)}
                    disabled={!manualFallback.trim()}
                    className="px-4 bg-blue-600 text-white rounded-xl text-sm font-bold disabled:opacity-50"
                  >
                    Buscar
                  </button>
                </div>
              </div>

              <button
                onClick={() => setStep("scan")}
                className="w-full py-3 border-2 border-gray-200 text-gray-600 rounded-2xl font-semibold text-sm"
              >
                Voltar ao scanner
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
