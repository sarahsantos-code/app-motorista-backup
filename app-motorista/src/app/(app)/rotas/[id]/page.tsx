"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, MapPin, Navigation, CheckCircle,
  XCircle, Clock, Package, ChevronRight, FileText, AlertCircle, X, Map,
  Eye, Download, Share2, Printer, LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getRota, updateRota } from "@/lib/db";
import { rotasMock } from "@/lib/mock-data";
import { openGoogleMaps, openWaze, openAppleMaps, openFullRoute, isIOS } from "@/lib/maps";
import type { MapStop } from "@/lib/maps";
import type { Rota, Pedido, StatusEntrega } from "@/types";

const statusConfig: Record<StatusEntrega, { icon: React.ElementType; color: string; dot: string; label: string }> = {
  PENDENTE: { icon: Clock, color: "text-gray-400", dot: "bg-gray-300 border-gray-300", label: "Pendente" },
  EM_TRANSITO: { icon: Navigation, color: "text-blue-500", dot: "bg-blue-500 border-blue-500", label: "Em trânsito" },
  ENTREGUE: { icon: CheckCircle, color: "text-green-500", dot: "bg-green-500 border-green-500", label: "Entregue" },
  INSUCESSO: { icon: XCircle, color: "text-red-500", dot: "bg-red-500 border-red-500", label: "Insucesso" },
  OCORRENCIA: { icon: AlertCircle, color: "text-orange-500", dot: "bg-orange-500 border-orange-500", label: "Ocorrência" },
};

// ── Navigation modal ─────────────────────────────────────────────────────────

function NavModal({ stop, onClose }: { stop: MapStop; onClose: () => void }) {
  const showApple = isIOS();
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm px-4 pb-6">
      <div className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-900">Abrir navegação</h3>
          <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-gray-100">
            <X size={18} className="text-gray-400" />
          </button>
        </div>
        <div className="space-y-2">
          <NavOption
            emoji="🗺️"
            label="Google Maps"
            color="text-green-700 bg-green-50 border-green-200"
            onClick={() => { openGoogleMaps(stop); onClose(); }}
          />
          <NavOption
            emoji="🚗"
            label="Waze"
            color="text-blue-700 bg-blue-50 border-blue-200"
            onClick={() => { openWaze(stop); onClose(); }}
          />
          {showApple && (
            <NavOption
              emoji="🍎"
              label="Apple Maps"
              color="text-gray-700 bg-gray-50 border-gray-200"
              onClick={() => { openAppleMaps(stop); onClose(); }}
            />
          )}
        </div>
        <button onClick={onClose} className="mt-4 w-full py-3 text-sm text-gray-500 hover:text-gray-700 font-medium">
          Cancelar
        </button>
      </div>
    </div>
  );
}

function NavOption({ emoji, label, color, onClick }: { emoji: string; label: string; color: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn("w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl border-2 font-semibold text-sm transition-all active:scale-[0.98]", color)}
    >
      <span className="text-xl">{emoji}</span>
      {label}
    </button>
  );
}

// ─────────────────────────────────────────────────────────────────────────────

export default function RotaDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [rota, setRota] = useState<Rota | null>(null);
  const [loading, setLoading] = useState(true);
  const [navStop, setNavStop] = useState<MapStop | null>(null);
  const [showRomaneio, setShowRomaneio] = useState(false);

  function handleLogout() {
    router.push("/sair");
  }

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/motorista/rotas/${id}`);
        if (res.ok) {
          const data: Rota = await res.json();
          await updateRota(data);
          setRota(data);
        } else throw new Error();
      } catch {
        const cached = await getRota(id);
        setRota(cached ?? rotasMock.find((r) => r.id === id) ?? null);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) return <LoadingScreen />;
  if (!rota) return <NotFound onBack={() => router.back()} />;

  const pendentes = rota.pedidos.filter((p) => p.status === "PENDENTE" || p.status === "EM_TRANSITO");
  const proximaParada = pendentes[0] ?? null;
  const pct = rota.totalPedidos > 0 ? Math.round((rota.pedidosEntregues / rota.totalPedidos) * 100) : 0;
  const insucessos = rota.pedidos.filter((p) => p.status === "INSUCESSO").length;

  const mediaMinPorEntrega = 8;
  const minutosRestantes = pendentes.length * mediaMinPorEntrega;
  const previsaoHora = new Date(Date.now() + minutosRestantes * 60000).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const tempoRestanteStr = minutosRestantes >= 60
    ? `${Math.floor(minutosRestantes / 60)}h ${minutosRestantes % 60}min`
    : `${minutosRestantes}min`;

  const allStops: MapStop[] = rota.pedidos
    .filter((p) => p.status === "PENDENTE" || p.status === "EM_TRANSITO")
    .map((p) => ({ address: `${p.enderecoLogradouro} ${p.enderecoNumero}, ${p.enderecoCEP}` }));

  return (
    <div className="min-h-full bg-gray-50">
      {navStop && <NavModal stop={navStop} onClose={() => setNavStop(null)} />}
      {showRomaneio && rota && <RomaneioModal rota={rota} onClose={() => setShowRomaneio(false)} />}

      {/* Header */}
      <header className="bg-blue-700 text-white px-4 pt-12 pb-24">
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => router.back()} className="flex items-center gap-1.5 text-blue-300 -ml-1">
            <ArrowLeft size={18} />
            <span className="text-sm">Rotas</span>
          </button>
          <div className="flex items-center gap-2">
            {allStops.length >= 2 && (
              <button
                onClick={() => openFullRoute(allStops)}
                className="flex items-center gap-1.5 bg-white/15 text-white text-xs font-bold px-3 py-2 rounded-xl"
              >
                <Map size={14} />
                Rota Completa
              </button>
            )}
            <button
              onClick={handleLogout}
              className="p-2.5 rounded-xl bg-white/15 text-white"
              title="Sair"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
        {pendentes.length > 0 ? (
          <div className="flex items-center gap-2 mt-1">
            <div className="flex items-center gap-2 bg-white/15 rounded-xl px-3 py-1.5">
              <Clock size={13} className="text-blue-200" />
              <span className="text-xs text-blue-200 font-medium">Previsão</span>
              <span className="text-sm text-white font-black">{previsaoHora}</span>
            </div>
            <div className="bg-white/10 rounded-xl px-3 py-1.5">
              <span className="text-xs text-blue-300 font-medium">{tempoRestanteStr} restantes</span>
            </div>
          </div>
        ) : (
          <p className="text-green-300 text-sm mt-1 font-semibold">✓ Rota concluída</p>
        )}
      </header>

      {/* Floating progress card */}
      <div className="px-4 -mt-16 mb-4">
        <div className="bg-white rounded-2xl p-4 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <div className="flex gap-4 text-center">
              <div>
                <p className="text-2xl font-black text-blue-600">{rota.pedidosEntregues}</p>
                <p className="text-xs text-gray-400">entregues</p>
              </div>
              <div>
                <p className="text-2xl font-black text-amber-500">{pendentes.length}</p>
                <p className="text-xs text-gray-400">pendentes</p>
              </div>
              <div>
                <p className="text-2xl font-black text-red-500">{insucessos}</p>
                <p className="text-xs text-gray-400">insucessos</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-3xl font-black text-gray-900">{pct}%</p>
              <p className="text-xs text-gray-400">concluído</p>
            </div>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-3 mt-2">
            <div className="h-3 bg-blue-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      <div className="px-4 pb-4 space-y-4">
        {/* Próxima Parada */}
        {proximaParada && (
          <section>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Próxima Parada</p>
            <ProximaParadaCard pedido={proximaParada} rotaId={id} onNavigate={setNavStop} />
          </section>
        )}

        {/* Romaneio */}
        <button
          onClick={() => setShowRomaneio(true)}
          className="w-full bg-white rounded-2xl p-4 border border-gray-100 flex items-center gap-3 active:bg-gray-50 transition-colors text-left"
        >
          <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center">
            <FileText size={20} className="text-purple-600" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-gray-900">Romaneio PDF</p>
            <p className="text-xs text-gray-400">Gerar e baixar comprovante da rota</p>
          </div>
          <ChevronRight size={18} className="text-gray-300" />
        </button>

        {/* Timeline */}
        {rota.pedidos.length > 0 && (
          <section>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">
              Todas as Paradas ({rota.pedidos.length})
            </p>
            <div className="relative">
              {/* vertical line */}
              <div className="absolute left-[19px] top-4 bottom-4 w-0.5 bg-gray-200 z-0" />
              <div className="space-y-0">
                {rota.pedidos.map((pedido, idx) => (
                  <TimelineItem
                    key={pedido.id}
                    pedido={pedido}
                    index={idx + 1}
                    rotaId={id}
                    isLast={idx === rota.pedidos.length - 1}
                    isNext={pedido.id === proximaParada?.id}
                    onNavigate={setNavStop}
                  />
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function ProximaParadaCard({ pedido, rotaId, onNavigate }: { pedido: Pedido; rotaId: string; onNavigate: (s: MapStop) => void }) {
  const stop: MapStop = { address: `${pedido.enderecoLogradouro} ${pedido.enderecoNumero}, ${pedido.enderecoCEP}` };

  return (
    <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-5 text-white shadow-lg shadow-blue-200">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <p className="font-mono text-blue-300 text-xs mb-1">{pedido.numeroPedido}</p>
          <h2 className="text-xl font-black leading-tight">{pedido.nomeDestinatario}</h2>
        </div>
      </div>

      <div className="bg-white/10 rounded-xl px-3 py-2.5 mb-4">
        <p className="text-sm font-medium leading-snug">
          {pedido.enderecoLogradouro}, {pedido.enderecoNumero}
          {pedido.enderecoComplemento ? ` — ${pedido.enderecoComplemento}` : ""}
        </p>
        <p className="text-blue-300 text-xs mt-0.5">CEP {pedido.enderecoCEP}</p>
      </div>

      <div className="flex gap-2">
        <Link
          href={`/rotas/${rotaId}/entrega/${pedido.id}?tipo=entrega`}
          className="flex-1 bg-green-500 text-white font-black py-3.5 rounded-xl text-sm text-center active:scale-95 transition-transform"
        >
          ENTREGA
        </Link>
        <Link
          href={`/rotas/${rotaId}/entrega/${pedido.id}?tipo=insucesso`}
          className="flex-1 bg-red-500 text-white font-black py-3.5 rounded-xl text-sm text-center active:scale-95 transition-transform"
        >
          INSUCESSO
        </Link>
        <button
          onClick={() => onNavigate(stop)}
          className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center active:bg-white/30 flex-shrink-0"
        >
          <Navigation size={20} />
        </button>
      </div>
    </div>
  );
}

function TimelineItem({
  pedido, index, rotaId, isNext, onNavigate,
}: {
  pedido: Pedido;
  index: number;
  rotaId: string;
  isLast: boolean;
  isNext: boolean;
  onNavigate: (s: MapStop) => void;
}) {
  const cfg = statusConfig[pedido.status];
  const Icon = cfg.icon;
  const isDone = pedido.status === "ENTREGUE" || pedido.status === "INSUCESSO";
  const stop: MapStop = { address: `${pedido.enderecoLogradouro} ${pedido.enderecoNumero}, ${pedido.enderecoCEP}` };

  return (
    <div className={cn("flex gap-3 pb-3 relative z-10", isNext && "pt-1")}>
      {/* dot */}
      <div className="flex-shrink-0 flex flex-col items-center">
        <div className={cn(
          "w-10 h-10 rounded-full border-2 flex items-center justify-center bg-white",
          cfg.dot,
          isNext && "ring-4 ring-blue-200 scale-110"
        )}>
          {isDone ? (
            <Icon size={18} className={cn("text-white")} />
          ) : (
            <span className="text-xs font-black text-gray-500">{index}</span>
          )}
        </div>
      </div>

      {/* content */}
      <div className={cn(
        "flex-1 bg-white rounded-2xl p-3.5 border",
        isNext ? "border-blue-300 shadow-sm shadow-blue-100" : "border-gray-100",
        isDone && "opacity-60"
      )}>
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-gray-900 text-sm leading-tight">{pedido.nomeDestinatario}</p>
            <p className="text-xs text-gray-400 mt-0.5 truncate">
              {pedido.enderecoLogradouro}, {pedido.enderecoNumero}
              {pedido.enderecoComplemento ? ` — ${pedido.enderecoComplemento}` : ""}
            </p>
          </div>
          <span className={cn("text-xs font-semibold ml-2 flex-shrink-0", cfg.color)}>
            {cfg.label}
          </span>
        </div>

        {!isDone && (
          <div className="flex gap-2 mt-3">
            <Link
              href={`/rotas/${rotaId}/entrega/${pedido.id}?tipo=entrega`}
              className="flex-1 text-center text-xs font-black text-white bg-green-500 rounded-xl py-2.5 active:scale-95 transition-transform"
            >
              ENTREGA
            </Link>
            <Link
              href={`/rotas/${rotaId}/entrega/${pedido.id}?tipo=insucesso`}
              className="flex-1 text-center text-xs font-black text-white bg-red-500 rounded-xl py-2.5 active:scale-95 transition-transform"
            >
              INSUCESSO
            </Link>
            <button
              onClick={() => onNavigate(stop)}
              className="w-10 h-10 flex items-center justify-center rounded-xl border border-gray-200 text-gray-500 active:bg-gray-50 flex-shrink-0"
            >
              <MapPin size={16} />
            </button>
          </div>
        )}

        {pedido.status === "ENTREGUE" && pedido.dataEntrega && (
          <p className="text-xs text-green-600 mt-2 font-medium">
            ✓ Entregue · {new Date(pedido.dataEntrega).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
          </p>
        )}
        {pedido.status === "INSUCESSO" && pedido.motivoInsucesso && (
          <p className="text-xs text-red-500 mt-2 font-medium">✗ {pedido.observacaoInsucesso || pedido.motivoInsucesso}</p>
        )}
      </div>
    </div>
  );
}

function RomaneioModal({ rota, onClose }: { rota: Rota; onClose: () => void }) {
  const [preview, setPreview] = useState(false);
  const dataEmissao = new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
  const dataSaida = new Date().toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
  const totalPeso = rota.pedidos.reduce((acc, p) => acc + (p.pesoKg ?? 0), 0);
  const totalValor = rota.pedidos.reduce((acc, p) => acc + (p.valorDeclarado ?? 0), 0);
  const cidades = [...new Set(rota.pedidos.map((p) => p.enderecoCidade))].length;
  const motoristaData = typeof window !== "undefined" ? {
    nome: localStorage.getItem("motorista_nome") ?? "—",
    cpf: localStorage.getItem("motorista_cpf") ?? "—",
  } : { nome: "—", cpf: "—" };

  function handleShare() {
    if (navigator.share) {
      navigator.share({ title: `Romaneio — ${rota.id}`, text: `Romaneio Cubbo · ${rota.totalPedidos} pedidos · Emissão: ${dataEmissao}` })
        .catch(() => null);
    }
    onClose();
  }

  function handlePrint() {
    setPreview(true);
    setTimeout(() => window.print(), 300);
  }

  if (preview) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-white">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 print:hidden">
          <button onClick={() => setPreview(false)} className="text-blue-600 text-sm font-semibold flex items-center gap-1">
            <ArrowLeft size={14} /> Voltar
          </button>
          <h3 className="font-bold text-gray-900 text-sm">Romaneio de Carga</h3>
          <button onClick={() => { window.print(); }} className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded-xl font-bold">Imprimir / PDF</button>
        </div>

        <div className="flex-1 overflow-y-auto bg-white">
          <div className="max-w-2xl mx-auto p-4 text-xs text-gray-800" style={{ fontFamily: "Arial, sans-serif" }}>
            {/* Header */}
            <div className="flex items-start justify-between mb-4 pb-3 border-b-2 border-blue-700">
              <div>
                <p className="font-black text-blue-700 text-base leading-tight">CUBBO BRASIL</p>
                <p className="text-[10px] text-gray-500 leading-snug">CNPJ 39.574.088/0001-90</p>
                <p className="text-[10px] text-gray-500 leading-snug">Rua Lenine Queiroz, 333 — Distrito Industrial</p>
                <p className="text-[10px] text-gray-500 leading-snug">Águas Mortas, Cachoeirinha/RS — CEP 94.931-350</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">ROMANEIO DE CARGA</p>
                <p className="text-[9px] text-gray-400">EXPEDIÇÃO · LAST-MILE</p>
                <div className="mt-1 bg-blue-700 text-white px-3 py-1 rounded text-right">
                  <p className="text-[9px] font-bold">Nº DO ROMANEIO</p>
                  <p className="font-black text-sm">{rota.id.toUpperCase()}</p>
                </div>
              </div>
            </div>

            {/* 01 — Dados da carga */}
            <div className="mb-3">
              <div className="bg-blue-700 text-white px-3 py-1 rounded-t text-[10px] font-black">01 DADOS DA CARGA · MOTORISTA · VEÍCULO</div>
              <div className="border border-gray-300 rounded-b p-3 grid grid-cols-2 gap-2">
                <div><p className="text-[9px] font-bold text-gray-400 uppercase">Data de Emissão</p><p className="font-semibold">{dataEmissao}</p></div>
                <div><p className="text-[9px] font-bold text-gray-400 uppercase">Data/Hora de Saída</p><p className="font-semibold">{dataSaida}</p></div>
                <div><p className="text-[9px] font-bold text-gray-400 uppercase">Motorista</p><p className="font-semibold">{motoristaData.nome}</p></div>
                <div><p className="text-[9px] font-bold text-gray-400 uppercase">CPF</p><p className="font-semibold">{motoristaData.cpf}</p></div>
                <div><p className="text-[9px] font-bold text-gray-400 uppercase">Placa do Veículo</p><p className="font-semibold">—</p></div>
                <div><p className="text-[9px] font-bold text-gray-400 uppercase">Modelo / Tipo</p><p className="font-semibold">—</p></div>
              </div>
            </div>

            {/* 02 — Totais */}
            <div className="mb-3">
              <div className="bg-blue-700 text-white px-3 py-1 rounded-t text-[10px] font-black">02 TOTAIS CONSOLIDADOS</div>
              <div className="border border-gray-300 rounded-b p-3 grid grid-cols-5 gap-2 text-center">
                {[
                  { label: "PEDIDOS", value: rota.totalPedidos },
                  { label: "VOLUMES", value: rota.totalPedidos },
                  { label: "PESO (KG)", value: totalPeso.toFixed(1) },
                  { label: "VALOR NF (R$)", value: `R$ ${totalValor.toFixed(0)}` },
                  { label: "CIDADES", value: cidades },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <p className="text-[8px] font-bold text-gray-400 uppercase">{label}</p>
                    <p className="font-black text-base text-blue-700">{value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* 03 — Lista de pedidos */}
            <div className="mb-3">
              <div className="bg-blue-700 text-white px-3 py-1 rounded-t text-[10px] font-black">03 PEDIDOS / NOTAS FISCAIS EMBARCADAS</div>
              <div className="border border-gray-300 rounded-b overflow-hidden">
                <table className="w-full text-[9px]">
                  <thead className="bg-gray-100 border-b border-gray-300">
                    <tr>
                      <th className="px-2 py-1 text-left font-bold text-gray-500">#</th>
                      <th className="px-2 py-1 text-left font-bold text-gray-500">PEDIDO / NF</th>
                      <th className="px-2 py-1 text-left font-bold text-gray-500">RASTREIO</th>
                      <th className="px-2 py-1 text-left font-bold text-gray-500">DESTINATÁRIO</th>
                      <th className="px-2 py-1 text-left font-bold text-gray-500">CIDADE</th>
                      <th className="px-2 py-1 text-left font-bold text-gray-500">CEP</th>
                      <th className="px-2 py-1 text-left font-bold text-gray-500">OBS.</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {rota.pedidos.map((p, i) => (
                      <tr key={p.id} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                        <td className="px-2 py-1.5 font-bold text-gray-400">{String(i + 1).padStart(2, "0")}</td>
                        <td className="px-2 py-1.5 font-mono">{p.numeroPedido}</td>
                        <td className="px-2 py-1.5 font-mono text-gray-500">{p.codigoRastreio ?? "—"}</td>
                        <td className="px-2 py-1.5 font-semibold">{p.nomeDestinatario}</td>
                        <td className="px-2 py-1.5">{p.enderecoCidade}/{p.enderecoUF}</td>
                        <td className="px-2 py-1.5">{p.enderecoCEP}</td>
                        <td className="px-2 py-1.5 text-gray-300">—</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-[8px] text-gray-400 mt-1 px-1">A coluna Obs. é livre para anotação pontual em campo. O registro oficial de cada entrega é feito pelo app do motorista no TMS Cubbo.</p>
            </div>

            {/* 04 — Observações */}
            <div className="mb-3">
              <div className="bg-blue-700 text-white px-3 py-1 rounded-t text-[10px] font-black">04 OBSERVAÇÕES GERAIS DA CARGA</div>
              <div className="border border-gray-300 rounded-b p-3 min-h-[60px]">
                <p className="text-[9px] text-gray-400">Use este espaço para registrar divergências identificadas no embarque, instruções específicas de rota ou intercorrências relevantes.</p>
              </div>
            </div>

            {/* 05 — Conferência */}
            <div className="mb-4">
              <div className="bg-blue-700 text-white px-3 py-1 rounded-t text-[10px] font-black">05 CONFERÊNCIA E RESPONSABILIDADE</div>
              <div className="border border-gray-300 rounded-b p-3 grid grid-cols-2 gap-4">
                <div className="text-center">
                  <p className="text-[9px] font-bold text-gray-400 uppercase mb-1">Conferente</p>
                  <p className="font-semibold mb-6">—</p>
                  <div className="border-t border-gray-400 pt-1">
                    <p className="text-[9px] font-bold text-gray-600">CONFERENTE / EXPEDIÇÃO</p>
                    <p className="text-[8px] text-gray-400">Confirmo a conferência dos volumes embarcados</p>
                  </div>
                </div>
                <div className="text-center">
                  <p className="text-[9px] font-bold text-gray-400 uppercase mb-1">Data e Hora de Saída</p>
                  <p className="font-semibold mb-6">{dataSaida}</p>
                  <div className="border-t border-gray-400 pt-1">
                    <p className="text-[9px] font-bold text-gray-600">MOTORISTA</p>
                    <p className="text-[8px] text-gray-400">Recebi os volumes listados e assumo a guarda da carga</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-gray-300 pt-2">
              <p className="text-[8px] text-gray-400 leading-snug">
                <strong>Aviso:</strong> Este romaneio é documento operacional interno de conferência de carga, gerado automaticamente pelo TMS Cubbo. Não substitui documentos fiscais (NF-e, CT-e, MDF-e).
              </p>
            </div>
            <p className="text-[8px] text-gray-300 text-center mt-3">Cubbo Brasil · Romaneio nº {rota.id.toUpperCase()} · Gerado em {dataEmissao} · Página 1 de 1</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm px-4 pb-6">
      <div className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-bold text-gray-900">Romaneio de Carga</h3>
            <p className="text-xs text-gray-400 mt-0.5">{rota.totalPedidos} pedidos · Emissão: {dataEmissao}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-gray-100">
            <X size={18} className="text-gray-400" />
          </button>
        </div>
        <div className="space-y-2">
          <RomaneioOption icon={<Eye size={20} className="text-purple-600" />} label="Visualizar" desc="Ver romaneio formatado" color="bg-purple-50 border-purple-200" onClick={() => setPreview(true)} />
          <RomaneioOption icon={<Printer size={20} className="text-blue-600" />} label="Imprimir / Salvar PDF" desc="Abrir diálogo de impressão" color="bg-blue-50 border-blue-200" onClick={handlePrint} />
          <RomaneioOption icon={<Share2 size={20} className="text-green-600" />} label="Compartilhar" desc="Enviar via WhatsApp, e-mail..." color="bg-green-50 border-green-200" onClick={handleShare} />
        </div>
        <button onClick={onClose} className="mt-4 w-full py-3 text-sm text-gray-500 font-medium">Cancelar</button>
      </div>
    </div>
  );
}

function RomaneioOption({ icon, label, desc, color, onClick }: {
  icon: React.ReactNode; label: string; desc: string; color: string; onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn("w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl border-2 transition-all active:scale-[0.98]", color)}
    >
      <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center shadow-sm flex-shrink-0">
        {icon}
      </div>
      <div className="text-left">
        <p className="font-bold text-gray-900 text-sm">{label}</p>
        <p className="text-xs text-gray-500">{desc}</p>
      </div>
    </button>
  );
}

function LoadingScreen() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

function NotFound({ onBack }: { onBack: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4 px-6 text-center">
      <Package size={48} className="text-gray-300" />
      <p className="text-gray-500">Rota não encontrada</p>
      <button onClick={onBack} className="text-blue-600 text-sm font-semibold">Voltar</button>
    </div>
  );
}
