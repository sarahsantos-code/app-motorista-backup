"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, ChevronRight, RefreshCw, UserCircle, LogOut, X, FileText, Camera, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { saveRotas, getRotas, getMotoristaData } from "@/lib/db";
import { rotasMock } from "@/lib/mock-data";
import { CameraUpload } from "@/components/CameraUpload";
import type { Rota, StatusRota, Motorista } from "@/types";

const statusColors: Record<StatusRota, string> = {
  PLANEJADA: "bg-blue-100 text-blue-700",
  EM_ANDAMENTO: "bg-amber-100 text-amber-700",
  CONCLUIDA: "bg-green-100 text-green-700",
  CANCELADA: "bg-gray-100 text-gray-400",
};
const statusLabels: Record<StatusRota, string> = {
  PLANEJADA: "Planejada",
  EM_ANDAMENTO: "Em andamento",
  CONCLUIDA: "Concluída",
  CANCELADA: "Cancelada",
};

export default function RotasPage() {
  const router = useRouter();
  const [rotas, setRotas] = useState<Rota[]>([]);
  const [motorista, setMotorista] = useState<Motorista | null>(null);
  const [loading, setLoading] = useState(true);
  const [redirected, setRedirected] = useState(false);
  const [assinaturaModal, setAssinaturaModal] = useState<{ rota: Rota } | null>(null);
  const [fotoAssinatura, setFotoAssinatura] = useState("");
  const [assinando, setAssinando] = useState(false);

  async function loadRotas(force = false) {
    if (!force) setLoading(true);
    try {
      const res = await fetch("/api/motorista/rotas");
      if (res.ok) {
        const data: Rota[] = await res.json();
        await saveRotas(data);
        setRotas(data);
        // auto-redirect to active route if exactly one
        if (!redirected) {
          const active = data.find((r) => r.status === "EM_ANDAMENTO");
          if (active) { setRedirected(true); router.replace(`/rotas/${active.id}`); return; }
        }
      } else throw new Error();
    } catch {
      const cached = await getRotas();
      const list = cached.length > 0 ? cached : rotasMock;
      setRotas(list);
      if (!redirected) {
        const active = list.find((r) => r.status === "EM_ANDAMENTO");
        if (active) { setRedirected(true); router.replace(`/rotas/${active.id}`); return; }
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getMotoristaData().then((d) => { if (d) setMotorista(d as Motorista); });
    loadRotas();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleAbrirRota(rota: Rota) {
    setFotoAssinatura("");
    setAssinaturaModal({ rota });
  }

  function handleConfirmarAssinatura() {
    if (!assinaturaModal || !fotoAssinatura) return;
    setAssinando(true);
    const id = assinaturaModal.rota.id;
    setAssinaturaModal(null);
    setFotoAssinatura("");
    setAssinando(false);
    router.push(`/rotas/${id}`);
  }

  function handleLogout() {
    router.push("/sair");
  }

  const hoje = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
  const entregues = rotas.flatMap((r) => r.pedidos).filter((p) => p.status === "ENTREGUE").length;
  const total = rotas.flatMap((r) => r.pedidos).length;

  return (
    <div className="min-h-full bg-gray-50">
      {/* Assinatura do romaneio modal */}
      {assinaturaModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-end">
          <div className="bg-white w-full rounded-t-3xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                  <FileText size={20} className="text-purple-600" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Assinar Romaneio</h2>
                  <p className="text-xs text-gray-500">{assinaturaModal.rota.pedidos.length} pedidos · confirme o recebimento da carga</p>
                </div>
              </div>
              <button onClick={() => setAssinaturaModal(null)} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                <X size={16} className="text-gray-600" />
              </button>
            </div>

            <div className="px-5 py-4 space-y-4">
              {/* Lista de pedidos */}
              <div className="bg-gray-50 rounded-2xl overflow-hidden">
                <div className="px-4 py-2 bg-gray-100 flex text-xs font-bold text-gray-500 uppercase tracking-wider">
                  <span className="flex-1">Pedido / Destinatário</span>
                  <span className="w-24 text-right">Endereço</span>
                </div>
                <div className="divide-y divide-gray-100 max-h-48 overflow-y-auto">
                  {assinaturaModal.rota.pedidos.map((p, i) => (
                    <div key={p.id} className="px-4 py-2.5 flex items-start gap-2">
                      <span className="text-xs font-black text-gray-300 w-5 flex-shrink-0 mt-0.5">{String(i + 1).padStart(2, "0")}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-mono text-gray-400">{p.numeroPedido}</p>
                        <p className="text-sm font-semibold text-gray-800 truncate">{p.nomeDestinatario}</p>
                      </div>
                      <p className="text-xs text-gray-400 w-28 text-right leading-snug">{p.enderecoCidade}/{p.enderecoUF}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Câmera para assinar */}
              <div>
                <p className="text-sm font-bold text-gray-800 mb-1">Foto de confirmação <span className="text-red-500">*</span></p>
                <p className="text-xs text-gray-400 mb-2">Tire uma foto segurando o romaneio impresso para confirmar o recebimento da carga</p>
                <CameraUpload
                  onCapture={setFotoAssinatura}
                  value={fotoAssinatura}
                  label="Fotografar romaneio"
                  hint="Motorista segurando o romaneio visível"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pb-2">
                <button
                  onClick={() => setAssinaturaModal(null)}
                  className="py-3.5 rounded-2xl border-2 border-gray-200 text-gray-700 font-semibold text-sm"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleConfirmarAssinatura}
                  disabled={!fotoAssinatura || assinando}
                  className="py-3.5 rounded-2xl bg-blue-600 text-white font-bold text-sm disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <CheckCircle size={16} />
                  Confirmar e Abrir
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <header className="bg-blue-700 text-white px-4 pt-12 pb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-blue-300 text-xs capitalize">{hoje}</p>
            <h1 className="text-xl font-bold mt-0.5">
              {motorista ? `Olá, ${motorista.nome.split(" ")[0]}!` : "Minhas Rotas"}
            </h1>
          </div>
          <div className="flex gap-2">
            <button onClick={() => loadRotas(true)} className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors">
              <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
            </button>
            <button onClick={handleLogout} className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors" title="Sair">
              <LogOut size={18} />
            </button>
          </div>
        </div>

        {total > 0 && (
          <div className="bg-white/10 rounded-2xl px-4 py-3">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-blue-200">Progresso do dia</span>
              <span className="font-bold">{entregues}/{total} entregas</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-2">
              <div className="h-2 bg-white rounded-full transition-all" style={{ width: total > 0 ? `${(entregues / total) * 100}%` : "0%" }} />
            </div>
          </div>
        )}
      </header>

      <div className="px-4 pt-4 pb-2">
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="px-4 pt-3 pb-1">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Abrir rota no app</p>
          </div>
          <div className="grid grid-cols-2 gap-2 px-4 pb-3">
            <button
              onClick={() => { window.open("circuit://plan", "_blank"); }}
              className="flex items-center justify-center gap-2 py-3 border-2 border-blue-100 bg-blue-50 rounded-xl text-sm font-bold text-blue-700 active:bg-blue-100"
            >
              <span className="text-base">🗺️</span> Circuit
            </button>
            <button
              onClick={() => { window.open("spoke://route", "_blank"); }}
              className="flex items-center justify-center gap-2 py-3 border-2 border-purple-100 bg-purple-50 rounded-xl text-sm font-bold text-purple-700 active:bg-purple-100"
            >
              <span className="text-base">🗺️</span> Spoke
            </button>
          </div>
        </div>
      </div>

      <div className="px-4 py-2 space-y-3">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12 gap-3">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-gray-400">Carregando rotas...</p>
          </div>
        ) : rotas.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <MapPin size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm">Nenhuma rota disponível para hoje</p>
          </div>
        ) : (
          rotas.map((r) => {
            const pct = r.totalPedidos > 0 ? Math.round((r.pedidosEntregues / r.totalPedidos) * 100) : 0;
            const isConcluida = r.status === "CONCLUIDA" || r.status === "CANCELADA";
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => isConcluida ? router.push(`/rotas/${r.id}`) : handleAbrirRota(r)}
                className="w-full text-left"
              >
                <div className={cn(
                  "bg-white rounded-2xl p-4 border-2 transition-all active:scale-[0.98]",
                  r.status === "EM_ANDAMENTO" ? "border-blue-400 shadow-md shadow-blue-100" : "border-gray-100"
                )}>
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1 min-w-0 pr-2">
                      {r.status === "EM_ANDAMENTO" && (
                        <p className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-1">▶ Rota ativa</p>
                      )}
                      <div className="flex items-center gap-2">
                        <p className="text-xs text-gray-400">{new Date(r.data).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}</p>
                        <p className="text-xs text-gray-300">·</p>
                        <p className="text-xs text-gray-400">{r.distanciaKm} km</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={cn("text-xs font-semibold px-2.5 py-1 rounded-full", statusColors[r.status])}>
                        {statusLabels[r.status]}
                      </span>
                      <ChevronRight size={18} className="text-gray-300" />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center mb-3">
                    <div className="bg-gray-50 rounded-xl py-2">
                      <p className="text-lg font-black text-gray-900">{r.totalPedidos}</p>
                      <p className="text-xs text-gray-400">pedidos</p>
                    </div>
                    <div className="bg-gray-50 rounded-xl py-2">
                      <p className="text-lg font-black text-green-600">{r.pedidosEntregues}</p>
                      <p className="text-xs text-gray-400">entregues</p>
                    </div>
                    <div className="bg-gray-50 rounded-xl py-2">
                      <p className="text-lg font-black text-gray-900">{pct}%</p>
                      <p className="text-xs text-gray-400">concluído</p>
                    </div>
                  </div>

                  {r.totalPedidos > 0 && (
                    <div className="w-full bg-gray-100 rounded-full h-1.5">
                      <div
                        className={cn("h-1.5 rounded-full", r.status === "CONCLUIDA" ? "bg-green-500" : "bg-blue-500")}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
