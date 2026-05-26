"use client";

import { use, useEffect, useState, useCallback, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft, MapPin, CheckCircle, AlertTriangle, ScanLine,
  Navigation2, FileImage, Phone, Package, Weight,
  DollarSign, Hash, MessageSquare, X,
} from "lucide-react";
import { GPSTracker } from "@/components/GPSTracker";
import { ScannerModal } from "@/components/ScannerModal";
import { ModalConfirmarEntrega } from "@/components/ModalConfirmarEntrega";
import { ModalRegistrarInsucesso } from "@/components/ModalRegistrarInsucesso";
import { getRota, updateRota, addToSyncQueue } from "@/lib/db";
import { rotasMock } from "@/lib/mock-data";
import { openGoogleMaps } from "@/lib/maps";
import { cn } from "@/lib/utils";
import type { EntregaConfirmadaData } from "@/components/ModalConfirmarEntrega";
import type { InsucessoConfirmadoData } from "@/components/ModalRegistrarInsucesso";
import type { ScannedPedido } from "@/components/ScannerModal";
import type { Pedido, Rota } from "@/types";

function calcularDistanciaMetros(
  lat1: number, lng1: number, lat2: number, lng2: number
): number {
  const R = 6371e3;
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  PENDENTE:    { label: "Pendente",    color: "bg-yellow-100 text-yellow-700" },
  EM_TRANSITO: { label: "Em Trânsito", color: "bg-blue-100 text-blue-700" },
  ENTREGUE:    { label: "Entregue",    color: "bg-green-100 text-green-700" },
  INSUCESSO:   { label: "Insucesso",   color: "bg-red-100 text-red-700" },
  OCORRENCIA:  { label: "Ocorrência",  color: "bg-orange-100 text-orange-700" },
};

type Result = "ENTREGUE" | "INSUCESSO" | null;
type ModalState = "none" | "scanner" | "confirmar" | "insucesso";

export default function EntregaPage({
  params,
}: {
  params: Promise<{ id: string; orderId: string }>;
}) {
  const { id: rotaId, orderId } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const tipoParam = searchParams.get("tipo") as "entrega" | "insucesso" | null;
  const autoTriggered = useRef(false);

  const [rota, setRota] = useState<Rota | null>(null);
  const [pedido, setPedido] = useState<Pedido | null>(null);
  const [gpsCoords, setGpsCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result>(null);
  const [podDataUrl, setPodDataUrl] = useState<string | null>(null);
  const [showPod, setShowPod] = useState(false);
  const [modal, setModal] = useState<ModalState>("none");
  const [scannedPedido, setScannedPedido] = useState<ScannedPedido | null>(null);
  const [proximidadeAlerta, setProximidadeAlerta] = useState<string | null>(null);

  const handleLocation = useCallback((c: { latitude: number; longitude: number }) => {
    setGpsCoords(c);
  }, []);

  useEffect(() => {
    async function load() {
      let r = await getRota(rotaId);
      if (!r) r = rotasMock.find((x) => x.id === rotaId);
      if (!r) return;
      setRota(r);
      setPedido(r.pedidos.find((x) => x.id === orderId) ?? null);
    }
    load();
  }, [rotaId, orderId]);

  useEffect(() => {
    if (!pedido || !tipoParam || autoTriggered.current) return;
    autoTriggered.current = true;
    verificarProximidade().then((ok) => {
      if (ok) setModal(tipoParam === "entrega" ? "confirmar" : "insucesso");
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pedido, tipoParam]);

  async function verificarProximidade(): Promise<boolean> {
    if (!pedido?.lat || !pedido?.lng) return true;
    return new Promise((resolve) => {
      if (!navigator.geolocation) { resolve(true); return; }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const dist = calcularDistanciaMetros(pos.coords.latitude, pos.coords.longitude, pedido.lat!, pedido.lng!);
          if (dist > 300) {
            setProximidadeAlerta(`Você está a ${Math.round(dist)}m do endereço. Aproxime-se até 300m para dar baixa.`);
            resolve(false);
          } else {
            setProximidadeAlerta(null);
            resolve(true);
          }
        },
        () => resolve(true),
        { enableHighAccuracy: true, timeout: 5000 }
      );
    });
  }

  async function handleConfirmarEntrega(data: EntregaConfirmadaData) {
    setLoading(true);
    setModal("none");
    try {
      const formData = new FormData();
      formData.append("codigoPedido", pedido?.numeroPedido ?? orderId);
      formData.append("grauParentesco", data.grauParentesco);
      formData.append("nomeRecebedor", data.nomeRecebedor);
      formData.append("documentoRecebedor", data.documentoRecebedor);
      formData.append("tipoDocumento", data.tipoDocumento);
      formData.append("tipoAssinatura", data.tipoAssinatura);
      formData.append("observacoes", data.observacoes);
      if (data.gps) formData.append("gps", JSON.stringify(data.gps));
      try {
        await fetch("/api/entregas/confirmar", { method: "POST", body: formData });
      } catch { /* offline */ }

      const payload = {
        pedidoId: orderId,
        fotoEntrega: data.foto,
        assinaturaEntrega: data.assinatura,
        tipoAssinatura: data.tipoAssinatura,
        nomeRecebedor: data.nomeRecebedor,
        grauParentesco: data.grauParentesco,
        documentoRecebedor: data.documentoRecebedor,
        tipoDocumento: data.tipoDocumento,
        observacoes: data.observacoes,
        dataEntrega: new Date().toISOString(),
        gps: data.gps ?? gpsCoords,
        podDataUrl: data.podDataUrl,
      };
      try {
        await fetch(`/api/motorista/pedidos/${orderId}/entregar`, {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
        });
      } catch {
        await addToSyncQueue({ tipo: "ENTREGA", payload });
      }

      if (rota) {
        await updateRota({
          ...rota,
          pedidosEntregues: rota.pedidosEntregues + 1,
          pedidos: rota.pedidos.map((p) =>
            p.id === orderId
              ? { ...p, status: "ENTREGUE" as const, fotoEntrega: data.foto, assinaturaEntrega: data.assinatura, dataEntrega: new Date().toISOString() }
              : p
          ),
        });
      }
      if (data.podDataUrl) setPodDataUrl(data.podDataUrl);
      setResult("ENTREGUE");
    } finally {
      setLoading(false);
    }
  }

  async function handleInsucesso(data: InsucessoConfirmadoData) {
    setLoading(true);
    setModal("none");
    try {
      const payload = {
        pedidoId: orderId,
        tipoInsucesso: data.tipoInsucesso,
        fotoInsucesso: data.foto,
        observacaoInsucesso: data.observacoes,
        gps: data.gps ?? gpsCoords,
      };
      try {
        await fetch(`/api/motorista/pedidos/${orderId}/insucesso`, {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
        });
      } catch {
        await addToSyncQueue({ tipo: "INSUCESSO", payload });
      }
      if (rota) {
        await updateRota({
          ...rota,
          pedidos: rota.pedidos.map((p) =>
            p.id === orderId
              ? { ...p, status: "INSUCESSO" as const, motivoInsucesso: data.tipoInsucesso as never, observacaoInsucesso: data.observacoes }
              : p
          ),
        });
      }
      setResult("INSUCESSO");
    } finally {
      setLoading(false);
    }
  }

  // ─── result screen ─────────────────────────────────────────────────────────
  if (result) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-6 text-center">
        <div className={cn(
          "w-24 h-24 rounded-full flex items-center justify-center mb-5",
          result === "ENTREGUE" ? "bg-green-100" : "bg-red-100"
        )}>
          {result === "ENTREGUE"
            ? <CheckCircle size={48} className="text-green-500" />
            : <AlertTriangle size={48} className="text-red-500" />}
        </div>
        <h2 className="text-2xl font-black text-gray-900 mb-2">
          {result === "ENTREGUE" ? "Entrega confirmada!" : "Insucesso registrado"}
        </h2>
        <p className="text-gray-500 text-sm mb-6">
          {result === "ENTREGUE"
            ? "Comprovante POD salvo com GPS, assinatura e dados do recebedor."
            : "Ocorrência registrada e sincronizada com a torre de controle."}
        </p>
        <div className="w-full max-w-xs space-y-3">
          {result === "ENTREGUE" && podDataUrl && (
            <button
              onClick={() => setShowPod(true)}
              className="w-full py-3.5 border-2 border-blue-300 text-blue-600 font-bold rounded-2xl text-sm flex items-center justify-center gap-2 active:bg-blue-50"
            >
              <FileImage size={18} /> Ver Comprovante (POD)
            </button>
          )}
          <button
            onClick={() => router.push(`/rotas/${rotaId}`)}
            className="w-full py-4 bg-blue-600 text-white font-black rounded-2xl text-base active:scale-95 transition-transform"
          >
            Próxima Parada →
          </button>
        </div>

        {showPod && podDataUrl && (
          <div className="fixed inset-0 z-50 bg-black/80 flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 bg-white">
              <h3 className="font-bold text-gray-900">Comprovante POD</h3>
              <button onClick={() => setShowPod(false)} className="p-1.5 rounded-xl bg-gray-100">
                <X size={18} className="text-gray-500" />
              </button>
            </div>
            <div className="flex-1 overflow-auto flex items-center justify-center p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={podDataUrl} alt="POD" className="max-w-full rounded-xl shadow-2xl" />
            </div>
            <div className="bg-white px-4 py-4 flex gap-3">
              <button
                onClick={() => {
                  const a = document.createElement("a");
                  a.href = podDataUrl;
                  a.download = `pod-${orderId}.jpg`;
                  a.click();
                }}
                className="flex-1 py-3 border-2 border-gray-200 rounded-xl font-bold text-sm text-gray-700 flex items-center justify-center gap-2"
              >
                <Navigation2 size={16} /> Baixar
              </button>
              <button
                onClick={async () => {
                  if (navigator.share) await navigator.share({ title: "POD", url: podDataUrl });
                }}
                className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2"
              >
                Compartilhar
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ─── loading skeleton ──────────────────────────────────────────────────────
  if (!pedido) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const stop = { address: `${pedido.enderecoLogradouro} ${pedido.enderecoNumero}, ${pedido.enderecoCEP}` };
  const statusInfo = STATUS_LABELS[pedido.status] ?? STATUS_LABELS.PENDENTE;

  return (
    <div className="min-h-full bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 px-4 pt-12 pb-4 sticky top-0 z-10 shadow-sm">
        <button onClick={() => router.back()} className="flex items-center gap-1.5 text-gray-500 mb-3 -ml-1">
          <ArrowLeft size={18} />
          <span className="text-sm font-medium">Rota</span>
        </button>
        <div className="flex items-center gap-2 mb-2">
          <span className="font-mono text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-lg">
            {pedido.numeroPedido}
          </span>
          <span className={cn("text-xs font-bold px-2 py-0.5 rounded-lg", statusInfo.color)}>
            {statusInfo.label}
          </span>
        </div>
        <h1 className="text-xl font-black text-gray-900 leading-tight">{pedido.nomeDestinatario}</h1>
        <div className="mt-2">
          <GPSTracker onLocation={handleLocation} showStatus />
        </div>
      </header>

      {/* Body */}
      <div className="px-4 py-5 space-y-4 pb-8">

        {/* ─── Proximity alert ─── */}
        {proximidadeAlerta && (
          <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 flex items-start gap-3">
            <AlertTriangle size={20} className="text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-amber-800 font-medium">{proximidadeAlerta}</p>
          </div>
        )}

        {/* ─── Full order info card ─── */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {/* Card header */}
          <div className="bg-gray-50 px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Dados do Pedido</p>
            <button
              onClick={() => openGoogleMaps(stop)}
              className="flex items-center gap-1.5 text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-xl active:bg-blue-100"
            >
              <MapPin size={13} /> Abrir Mapa
            </button>
          </div>

          <div className="divide-y divide-gray-50">
            {/* Destinatário + Telefone */}
            <div className="px-4 py-3 flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Package size={15} className="text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[11px] text-gray-400 font-medium uppercase tracking-wide mb-0.5">Destinatário</p>
                <p className="font-bold text-gray-900 text-sm">{pedido.nomeDestinatario}</p>
                {pedido.telefoneDestinatario && (
                  <a
                    href={`tel:${pedido.telefoneDestinatario}`}
                    className="mt-1 inline-flex items-center gap-1.5 text-xs text-blue-600 font-semibold bg-blue-50 px-2.5 py-1 rounded-lg active:bg-blue-100"
                  >
                    <Phone size={11} /> {pedido.telefoneDestinatario}
                  </a>
                )}
              </div>
            </div>

            {/* Endereço */}
            <div className="px-4 py-3 flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-purple-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                <MapPin size={15} className="text-purple-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[11px] text-gray-400 font-medium uppercase tracking-wide mb-0.5">Endereço</p>
                <p className="font-semibold text-gray-900 text-sm leading-snug">
                  {pedido.enderecoLogradouro}, {pedido.enderecoNumero}
                  {pedido.enderecoComplemento ? ` — ${pedido.enderecoComplemento}` : ""}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  CEP {pedido.enderecoCEP} · {pedido.enderecoCidade}/{pedido.enderecoUF}
                </p>
              </div>
            </div>

            {/* Peso + Valor */}
            <div className="px-4 py-3 grid grid-cols-2 gap-4">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-green-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Weight size={15} className="text-green-600" />
                </div>
                <div>
                  <p className="text-[11px] text-gray-400 font-medium uppercase tracking-wide mb-0.5">Peso</p>
                  <p className="font-bold text-gray-900 text-sm">{pedido.pesoKg.toFixed(2)} kg</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <DollarSign size={15} className="text-emerald-600" />
                </div>
                <div>
                  <p className="text-[11px] text-gray-400 font-medium uppercase tracking-wide mb-0.5">Valor</p>
                  <p className="font-bold text-gray-900 text-sm">
                    R$ {pedido.valorDeclarado.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                  </p>
                </div>
              </div>
            </div>

            {/* Código de rastreio */}
            {pedido.codigoRastreio && (
              <div className="px-4 py-3 flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-orange-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Hash size={15} className="text-orange-600" />
                </div>
                <div>
                  <p className="text-[11px] text-gray-400 font-medium uppercase tracking-wide mb-0.5">Rastreio</p>
                  <p className="font-mono text-sm text-gray-800">{pedido.codigoRastreio}</p>
                </div>
              </div>
            )}

            {/* Observações */}
            {pedido.observacoes && (
              <div className="px-4 py-3 flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-yellow-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <MessageSquare size={15} className="text-yellow-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] text-gray-400 font-medium uppercase tracking-wide mb-0.5">Observações</p>
                  <p className="text-sm text-gray-700 leading-snug">{pedido.observacoes}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ─── Scanner gate info box ─── */}
        <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-4 flex items-start gap-3">
          <ScanLine size={20} className="text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-blue-800">Escaneie a etiqueta antes de dar baixa</p>
            <p className="text-xs text-blue-600 mt-0.5">
              O código de barras da embalagem será verificado antes de confirmar.
            </p>
          </div>
        </div>

        {/* ─── Action buttons ─── */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={async () => {
              const ok = await verificarProximidade();
              if (ok) setModal(tipoParam === "entrega" ? "confirmar" : "scanner");
            }}
            disabled={loading}
            className="py-5 bg-green-600 text-white font-black rounded-2xl text-base flex flex-col items-center justify-center gap-1.5 active:scale-[0.97] transition-all shadow-lg shadow-green-200 disabled:opacity-50"
          >
            {loading
              ? <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
              : <CheckCircle size={26} />}
            <span className="text-sm font-black">ENTREGA</span>
          </button>

          <button
            onClick={async () => {
              const ok = await verificarProximidade();
              if (ok) setModal("insucesso");
            }}
            disabled={loading}
            className="py-5 bg-red-600 text-white font-black rounded-2xl text-base flex flex-col items-center justify-center gap-1.5 active:scale-[0.97] transition-all shadow-lg shadow-red-200 disabled:opacity-50"
          >
            {loading
              ? <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
              : <AlertTriangle size={26} />}
            <span className="text-sm font-black">INSUCESSO</span>
          </button>
        </div>
      </div>

      {/* ─── Modals ───────────────────────────────────────────────────────────── */}

      {modal === "scanner" && (
        <ScannerModal
          pedidoInicial={scannedPedido ?? undefined}
          onConfirmarEntrega={(p) => { setScannedPedido(p); setModal("confirmar"); }}
          onRegistrarInsucesso={(p) => { setScannedPedido(p); setModal("insucesso"); }}
          onClose={() => setModal("none")}
        />
      )}

      {modal === "confirmar" && (
        <ModalConfirmarEntrega
          pedidoId={orderId}
          codigoRastreio={scannedPedido?.codigo ?? pedido.numeroPedido}
          destinatario={scannedPedido?.destinatario ?? pedido.nomeDestinatario}
          endereco={scannedPedido ? `${scannedPedido.endereco}, ${scannedPedido.cidade}` : `${pedido.enderecoLogradouro}, ${pedido.enderecoNumero}`}
          onConfirm={handleConfirmarEntrega}
          onClose={() => setModal(tipoParam ? "none" : "scanner")}
        />
      )}

      {modal === "insucesso" && (
        <ModalRegistrarInsucesso
          pedidoId={orderId}
          codigoRastreio={scannedPedido?.codigo ?? pedido.numeroPedido}
          destinatario={scannedPedido?.destinatario ?? pedido.nomeDestinatario}
          endereco={scannedPedido ? `${scannedPedido.endereco}, ${scannedPedido.cidade}` : `${pedido.enderecoLogradouro}, ${pedido.enderecoNumero}`}
          onConfirm={handleInsucesso}
          onClose={() => setModal(tipoParam ? "none" : "scanner")}
        />
      )}
    </div>
  );
}
