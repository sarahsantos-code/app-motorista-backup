"use client";

import { useState } from "react";
import {
  X, CheckCircle, Loader2, MapPin, AlertCircle, Mic, PenLine,
  ChevronLeft, ChevronRight, User, FileText,
} from "lucide-react";
import { PODCapture } from "@/components/PODCapture";
import { SignaturePad } from "@/components/SignaturePad";
import { AudioRecorder } from "@/components/AudioRecorder";
import { useGeolocation } from "@/hooks/useGeolocation";
import { generatePOD } from "@/lib/pod-generator";

const GRAUS_PARENTESCO = [
  { value: "proprio", label: "Próprio destinatário" },
  { value: "mae_pai", label: "Mãe / Pai" },
  { value: "avo", label: "Avô / Avó" },
  { value: "filho", label: "Filho(a)" },
  { value: "irmao", label: "Irmão / Irmã" },
  { value: "cunhado", label: "Cunhado(a)" },
  { value: "tio", label: "Tio(a)" },
  { value: "marido_esposa", label: "Marido / Esposa" },
  { value: "vizinho", label: "Vizinho(a)" },
  { value: "portaria", label: "Portaria / Recepção" },
  { value: "seguranca", label: "Segurança" },
  { value: "zelador", label: "Zelador / Funcionário" },
  { value: "caixa_correio", label: "Caixa de Correio / Armário" },
];

export interface EntregaConfirmadaData {
  foto: string;
  assinatura: string;
  tipoAssinatura: "desenho" | "voz";
  audioBlob?: Blob;
  grauParentesco: string;
  nomeRecebedor: string;
  documentoRecebedor: string;
  tipoDocumento: "cpf" | "rg";
  observacoes: string;
  gps?: { latitude: number; longitude: number };
  podDataUrl?: string;
}

interface ModalConfirmarEntregaProps {
  pedidoId: string;
  codigoRastreio: string;
  destinatario: string;
  endereco: string;
  onConfirm: (data: EntregaConfirmadaData) => void;
  onClose: () => void;
}

const STEPS = ["Foto", "Assinatura", "Recebedor"];

async function verificarAssinaturaSimples(dataUrl: string): Promise<boolean> {
  return new Promise((resolve) => {
    if (!dataUrl || !dataUrl.startsWith("data:")) { resolve(false); return; }
    const img = new window.Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) { resolve(false); return; }
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let darkPixels = 0;
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
        if (a > 128 && r < 180 && g < 180 && b < 180) darkPixels++;
      }
      const total = canvas.width * canvas.height;
      resolve(darkPixels < total * 0.003); // < 0.3% pixels escuros = apenas um risco
    };
    img.onerror = () => resolve(false);
    img.src = dataUrl;
  });
}

async function aplicarMarcaDagua(params: {
  photoUrl: string;
  nomeCliente: string;
  cpf: string;
  endereco: string;
  assinaturaUrl?: string;
  coords?: { latitude: number; longitude: number };
}): Promise<string> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0);

      const fontSize = Math.max(11, img.width * 0.025);
      const lineH = fontSize * 1.65;
      const overlayH = Math.max(160, lineH * 6.8);
      const pad = 12;
      const overlayTop = img.height - overlayH;
      const sigColW = img.width * 0.32;
      const textMaxW = img.width - sigColW - pad * 3;

      function truncate(text: string, maxW: number): string {
        if (ctx.measureText(text).width <= maxW) return text;
        let t = text;
        while (t.length > 0 && ctx.measureText(t + "…").width > maxW) t = t.slice(0, -1);
        return t + "…";
      }

      function drawTextOverlay() {
        ctx.fillStyle = "rgba(0,0,0,0.74)";
        ctx.fillRect(0, overlayTop, img.width, overlayH);

        // Row 1 — nome do cliente
        ctx.font = `bold ${fontSize}px Arial`;
        ctx.fillStyle = "#ffffff";
        ctx.textBaseline = "middle";
        ctx.fillText(truncate(params.nomeCliente, textMaxW), pad, overlayTop + lineH * 0.9);

        // Row 2 — endereço
        ctx.font = `${Math.round(fontSize * 0.82)}px Arial`;
        ctx.fillStyle = "#c8d8ff";
        ctx.fillText(truncate(params.endereco, textMaxW), pad, overlayTop + lineH * 2.05);

        // Row 3 — documento
        ctx.fillStyle = "#bbbbbb";
        ctx.fillText(`Doc: ${params.cpf}`, pad, overlayTop + lineH * 3.1);

        // Row 4 — horário da baixa
        const ts = new Date().toLocaleString("pt-BR", {
          day: "2-digit", month: "2-digit", year: "numeric",
          hour: "2-digit", minute: "2-digit", second: "2-digit",
        });
        ctx.fillStyle = "#dddddd";
        ctx.fillText(ts, pad, overlayTop + lineH * 4.15);

        // Row 5 — coordenadas
        if (params.coords) {
          ctx.fillStyle = "#88ffaa";
          ctx.fillText(
            `GPS ${params.coords.latitude.toFixed(5)}, ${params.coords.longitude.toFixed(5)}`,
            pad, overlayTop + lineH * 5.2
          );
        }
      }

      function drawSignature(onDone: () => void) {
        if (params.assinaturaUrl && params.assinaturaUrl.startsWith("data:")) {
          const sig = new window.Image();
          sig.onload = () => {
            const sigW = Math.min(sigColW - pad, img.width * 0.28);
            const sigH = (sig.height / sig.width) * sigW;
            const sigX = img.width - sigW - pad;
            const sigY = overlayTop + (overlayH - sigH) / 2;

            // White background behind signature
            ctx.globalAlpha = 0.15;
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(sigX - 4, sigY - 4, sigW + 8, sigH + 8);
            ctx.globalAlpha = 0.88;
            ctx.drawImage(sig, sigX, sigY, sigW, sigH);
            ctx.globalAlpha = 1;
            onDone();
          };
          sig.onerror = onDone;
          sig.src = params.assinaturaUrl;
        } else {
          onDone();
        }
      }

      function finalize() {
        resolve(canvas.toDataURL("image/jpeg", 0.88));
      }

      const logo = new window.Image();
      logo.onload = () => {
        const logoW = Math.min(130, img.width * 0.20);
        const logoH = (logo.height / logo.width) * logoW;
        const logoPad = 10;
        ctx.globalAlpha = 0.90;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(logoPad, logoPad, logoW + logoPad * 2, logoH + logoPad * 2);
        ctx.globalAlpha = 1;
        ctx.drawImage(logo, logoPad * 2, logoPad * 2, logoW, logoH);
        drawTextOverlay();
        drawSignature(finalize);
      };
      logo.onerror = () => {
        drawTextOverlay();
        drawSignature(finalize);
      };
      logo.src = "/cubbo-logo.svg";
    };
    img.onerror = () => resolve(params.photoUrl);
    img.src = params.photoUrl;
  });
}


function formatCpf(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

export function ModalConfirmarEntrega({
  pedidoId, codigoRastreio, destinatario, endereco, onConfirm, onClose,
}: ModalConfirmarEntregaProps) {
  const [step, setStep] = useState(0);
  const [foto, setFoto] = useState("");
  const [tipoAssinatura, setTipoAssinatura] = useState<"desenho" | "voz">("desenho");
  const [assinatura, setAssinatura] = useState("");
  const [audioBlob, setAudioBlob] = useState<Blob | undefined>();
  const [grauParentesco, setGrauParentesco] = useState("");
  const [nomeRecebedor, setNomeRecebedor] = useState("");
  const [documentoRecebedor, setDocumentoRecebedor] = useState("");
  const [tipoDocumento, setTipoDocumento] = useState<"cpf" | "rg">("cpf");
  const [observacoes, setObservacoes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [assinaturaAlerta, setAssinaturaAlerta] = useState(false);

  const geo = useGeolocation();
  const gps = geo.latitude != null && geo.longitude != null
    ? { latitude: geo.latitude, longitude: geo.longitude }
    : undefined;

  const assinaturaValida = tipoAssinatura === "desenho" ? assinatura !== "" : audioBlob != null;

  function validateStep3() {
    const errs: string[] = [];
    if (!grauParentesco) errs.push("Grau de parentesco é obrigatório");
    if (!nomeRecebedor.trim()) errs.push("Nome do recebedor é obrigatório");
    if (!documentoRecebedor.trim()) errs.push("CPF ou RG é obrigatório");
    // Demo: aceita qualquer CPF com mínimo 4 dígitos
    if (tipoDocumento === "cpf" && documentoRecebedor.replace(/\D/g, "").length < 4) errs.push("Informe pelo menos 4 dígitos do CPF.");
    setErrors(errs);
    return errs.length === 0;
  }

  async function handleConfirm() {
    if (!validateStep3()) return;
    setSubmitting(true);
    let podDataUrl: string | undefined;
    try {
      const fotoComMarca = await aplicarMarcaDagua({
        photoUrl: foto,
        nomeCliente: nomeRecebedor || destinatario,
        cpf: documentoRecebedor,
        endereco,
        assinaturaUrl: tipoAssinatura === "desenho" ? assinatura : undefined,
        coords: gps,
      });

      podDataUrl = await generatePOD({
        pedidoId,
        codigoRastreio,
        destinatario,
        endereco,
        fotoDataUrl: fotoComMarca,
        assinaturaDataUrl: tipoAssinatura === "desenho" ? assinatura : undefined,
        latitude: gps?.latitude,
        longitude: gps?.longitude,
        timestamp: new Date(),
        nomeRecebedor,
        grauParentesco: GRAUS_PARENTESCO.find((g) => g.value === grauParentesco)?.label ?? grauParentesco,
        documentoRecebedor,
      });
      onConfirm({
        foto: fotoComMarca, assinatura, tipoAssinatura, audioBlob,
        grauParentesco, nomeRecebedor, documentoRecebedor, tipoDocumento,
        observacoes, gps, podDataUrl,
      });
    } catch {
      onConfirm({
        foto, assinatura, tipoAssinatura, audioBlob,
        grauParentesco, nomeRecebedor, documentoRecebedor, tipoDocumento,
        observacoes, gps, podDataUrl,
      });
    }
    setSubmitting(false);
  }

  async function handleProximoAssinatura() {
    if (!assinaturaValida) return;
    if (tipoAssinatura === "desenho" && assinatura) {
      const simples = await verificarAssinaturaSimples(assinatura);
      if (simples) {
        setAssinaturaAlerta(true);
        return;
      }
    }
    setAssinaturaAlerta(false);
    setStep(2);
  }

  function handleDocChange(v: string) {
    if (tipoDocumento === "cpf") setDocumentoRecebedor(formatCpf(v));
    else setDocumentoRecebedor(v.replace(/\D/g, "").slice(0, 9));
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-end">
      <div className="bg-white w-full rounded-t-3xl max-h-[96vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Confirmar Entrega</h2>
            <p className="text-xs text-gray-500 mt-0.5 font-mono">{codigoRastreio}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
            <X size={16} className="text-gray-600" />
          </button>
        </div>

        {/* Step indicator */}
        <div className="px-5 py-3 flex items-center gap-2">
          {STEPS.map((s, i) => {
            const done = step > i;
            const active = step === i;
            return (
              <div key={s} className="flex items-center flex-1">
                <div className="flex-1 flex flex-col items-center gap-1">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                    done ? "bg-green-500 text-white" : active ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-400"
                  }`}>
                    {done ? <CheckCircle size={14} /> : i + 1}
                  </div>
                  <span className={`text-[10px] font-semibold ${active ? "text-blue-600" : done ? "text-green-600" : "text-gray-400"}`}>{s}</span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`h-0.5 flex-1 mx-1 mb-3 ${done ? "bg-green-400" : "bg-gray-200"}`} />
                )}
              </div>
            );
          })}
        </div>

        <div className="px-5 pb-4 space-y-4">
          {/* Pedido info */}
          <div className="bg-blue-50 rounded-2xl p-3 flex items-start gap-2">
            <MapPin size={14} className="text-blue-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-xs font-bold text-blue-700">{destinatario}</p>
              <p className="text-xs text-blue-500">{endereco}</p>
            </div>
            <div className="ml-auto flex items-center gap-1 text-xs">
              {geo.loading && <Loader2 size={10} className="animate-spin text-blue-400" />}
              {gps && <span className="text-green-600 font-medium">GPS ✓</span>}
              {geo.error && <span className="text-orange-500">GPS ✗</span>}
            </div>
          </div>

          {/* ───── STEP 1: PHOTO ───── */}
          {step === 0 && (
            <div className="space-y-4">
              <div>
                <p className="text-sm font-bold text-gray-800 mb-1">
                  1/3 — Foto do comprovante <span className="text-red-500">*</span>
                </p>
                <p className="text-xs text-gray-400">GPS e horário são registrados automaticamente</p>
              </div>
              <PODCapture onCapture={setFoto} foto={foto} gps={gps} />
              {!foto && (
                <p className="text-xs text-red-500 bg-red-50 rounded-xl px-3 py-2">
                  ⚠️ Foto do comprovante é obrigatória
                </p>
              )}
              <button
                onClick={() => setStep(1)}
                disabled={!foto}
                className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold text-sm disabled:opacity-50 flex items-center justify-center gap-2"
              >
                Próximo <ChevronRight size={16} />
              </button>
            </div>
          )}

          {/* ───── STEP 2: SIGNATURE ───── */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <p className="text-sm font-bold text-gray-800 mb-1">
                  2/3 — Assinatura do cliente <span className="text-red-500">*</span>
                </p>
              </div>

              {/* Type toggle */}
              <div className="flex rounded-2xl border-2 border-gray-100 overflow-hidden">
                <button
                  type="button"
                  onClick={() => { setTipoAssinatura("desenho"); setAssinatura(""); setAudioBlob(undefined); }}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold transition-colors ${
                    tipoAssinatura === "desenho" ? "bg-blue-600 text-white" : "text-gray-500"
                  }`}
                >
                  <PenLine size={15} /> Assinar
                </button>
                <button
                  type="button"
                  onClick={() => { setTipoAssinatura("voz"); setAssinatura(""); setAudioBlob(undefined); }}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold transition-colors ${
                    tipoAssinatura === "voz" ? "bg-blue-600 text-white" : "text-gray-500"
                  }`}
                >
                  <Mic size={15} /> Voz
                </button>
              </div>

              {tipoAssinatura === "desenho" && (
                <div className="space-y-2">
                  <p className="text-xs text-gray-400">Solicite ao cliente que assine no espaço abaixo</p>
                  <SignaturePad onSign={setAssinatura} assinatura={assinatura} />
                  {assinatura && (
                    <p className="text-xs text-green-600 bg-green-50 rounded-xl px-3 py-2">
                      <CheckCircle size={11} className="inline mr-1.5" /> Assinatura registrada
                    </p>
                  )}
                </div>
              )}

              {tipoAssinatura === "voz" && (
                <div className="space-y-2">
                  <AudioRecorder
                    onSave={(blob, url) => { setAudioBlob(blob); setAssinatura(url); }}
                    onClear={() => { setAudioBlob(undefined); setAssinatura(""); }}
                    audioUrl={assinatura.startsWith("blob:") ? assinatura : undefined}
                  />
                </div>
              )}

              {!assinaturaValida && (
                <p className="text-xs text-red-500 bg-red-50 rounded-xl px-3 py-2">
                  ⚠️ Assinatura ou gravação de voz é obrigatória
                </p>
              )}

              {assinaturaAlerta && (
                <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl px-4 py-3">
                  <p className="text-sm font-bold text-amber-800 mb-1">⚠️ Assinatura muito simples</p>
                  <p className="text-xs text-amber-700">A assinatura parece ser apenas um risco. Para evitar contestações, solicite ao cliente que assine de forma completa e legível.</p>
                  <button
                    onClick={() => { setAssinaturaAlerta(false); setStep(2); }}
                    className="mt-2 text-xs text-amber-700 underline font-semibold"
                  >
                    Continuar mesmo assim
                  </button>
                </div>
              )}

              <div className="flex gap-3">
                <button onClick={() => { setStep(0); setAssinaturaAlerta(false); }} className="flex items-center gap-1.5 px-5 py-3.5 border-2 border-gray-200 rounded-2xl text-sm font-semibold text-gray-600">
                  <ChevronLeft size={16} /> Voltar
                </button>
                <button
                  onClick={handleProximoAssinatura}
                  disabled={!assinaturaValida}
                  className="flex-1 py-3.5 bg-blue-600 text-white rounded-2xl font-bold text-sm disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  Próximo <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* ───── STEP 3: RECIPIENT DATA ───── */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <p className="text-sm font-bold text-gray-800 mb-1">
                  3/3 — Dados do recebedor <span className="text-red-500">*</span>
                </p>
              </div>

              {/* Grau de parentesco */}
              <div>
                <label className="block text-xs text-gray-500 mb-1.5 font-medium">
                  Grau de parentesco / relação <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    value={grauParentesco}
                    onChange={(e) => setGrauParentesco(e.target.value)}
                    className={`w-full border-2 rounded-2xl px-4 py-3 text-sm focus:outline-none appearance-none pr-8 ${
                      grauParentesco ? "border-blue-400 bg-blue-50" : "border-gray-200"
                    }`}
                  >
                    <option value="">Selecione...</option>
                    {GRAUS_PARENTESCO.map((g) => (
                      <option key={g.value} value={g.value}>{g.label}</option>
                    ))}
                  </select>
                  <ChevronRight size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 rotate-90 pointer-events-none" />
                </div>
              </div>

              {/* Nome */}
              <div>
                <label className="block text-xs text-gray-500 mb-1.5 font-medium">
                  Nome do recebedor <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={nomeRecebedor}
                  onChange={(e) => setNomeRecebedor(e.target.value)}
                  placeholder="Nome completo"
                  className="w-full border-2 border-gray-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-blue-300"
                />
              </div>

              {/* Documento type */}
              <div>
                <label className="block text-xs text-gray-500 mb-1.5 font-medium">
                  Tipo de documento
                </label>
                <div className="flex gap-3">
                  {(["cpf", "rg"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => { setTipoDocumento(t); setDocumentoRecebedor(""); }}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 text-sm font-semibold transition-colors ${
                        tipoDocumento === t ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-600"
                      }`}
                    >
                      <div className={`w-4 h-4 rounded-full border-2 ${tipoDocumento === t ? "border-blue-600 bg-blue-600" : "border-gray-300"}`}>
                        {tipoDocumento === t && <div className="w-2 h-2 bg-white rounded-full mx-auto mt-0.5" />}
                      </div>
                      {t.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Document number */}
              <div>
                <label className="block text-xs text-gray-500 mb-1.5 font-medium">
                  {tipoDocumento === "cpf" ? "CPF" : "RG"} do recebedor <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={documentoRecebedor}
                  onChange={(e) => handleDocChange(e.target.value)}
                  placeholder={tipoDocumento === "cpf" ? "000.000.000-00" : "000000000"}
                  inputMode="numeric"
                  className="w-full border-2 border-gray-200 rounded-2xl px-4 py-3 text-sm font-mono focus:outline-none focus:border-blue-300"
                />
              </div>

              {/* Observações */}
              <div>
                <label className="block text-xs text-gray-500 mb-1.5 font-medium">
                  Observações (opcional)
                </label>
                <textarea
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                  placeholder="Informações adicionais sobre a entrega..."
                  rows={3}
                  className="w-full border-2 border-gray-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-blue-300 resize-none"
                />
              </div>

              {/* Errors */}
              {errors.length > 0 && (
                <div className="bg-red-50 rounded-2xl px-4 py-3 space-y-1">
                  {errors.map((e) => (
                    <p key={e} className="text-xs text-red-600">⚠️ {e}</p>
                  ))}
                </div>
              )}

              <div className="flex gap-3 pb-2">
                <button onClick={() => setStep(1)} className="flex items-center gap-1.5 px-5 py-3.5 border-2 border-gray-200 rounded-2xl text-sm font-semibold text-gray-600">
                  <ChevronLeft size={16} /> Voltar
                </button>
                <button
                  onClick={handleConfirm}
                  disabled={submitting}
                  className="flex-1 py-3.5 bg-green-600 text-white rounded-2xl font-bold text-sm disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <><Loader2 size={16} className="animate-spin" /> Confirmando...</>
                  ) : (
                    <><CheckCircle size={16} /> Confirmar Entrega ✅</>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
