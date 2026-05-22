"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import {
  Package, MapPin, Search, Filter, CheckCircle, XCircle, Clock,
  Truck, RefreshCw, ChevronDown,
} from "lucide-react";
import { StatCard } from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import type { DriverPin } from "@/components/DriversMap";

const DriversMap = dynamic(() => import("@/components/DriversMap"), {
  ssr: false,
  loading: () => (
    <div className="h-full bg-gray-100 rounded-xl flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  ),
});

type PedidoStatus = "ENTREGUE" | "PENDENTE" | "INSUCESSO" | "EM_ROTA";

interface Pedido {
  id: string;
  codigo: string;
  destinatario: string;
  endereco: string;
  bairro: string;
  status: PedidoStatus;
  motoristaId: string;
  motoristaNome: string;
  placa: string;
  horarioPrevisto: string;
  horarioAtual?: string;
  lat: number;
  lng: number;
}

const pedidosMock: Pedido[] = [
  { id: "p1", codigo: "CBB-0001", destinatario: "Maria Silva", endereco: "R. das Flores, 123 — Pinheiros", bairro: "Pinheiros", status: "ENTREGUE", motoristaId: "1", motoristaNome: "Roberto Ferreira", placa: "ABC-1D34", horarioPrevisto: "09:00", horarioAtual: "09:14", lat: -23.5614, lng: -46.6565 },
  { id: "p2", codigo: "CBB-0002", destinatario: "João Alves", endereco: "Av. Paulista, 456 — Bela Vista", bairro: "Bela Vista", status: "EM_ROTA", motoristaId: "1", motoristaNome: "Roberto Ferreira", placa: "ABC-1D34", horarioPrevisto: "10:30", lat: -23.5489, lng: -46.6388 },
  { id: "p3", codigo: "CBB-0003", destinatario: "Ana Costa", endereco: "R. Oscar Freire, 789 — Jardins", bairro: "Jardins", status: "PENDENTE", motoristaId: "2", motoristaNome: "Marcos Oliveira", placa: "DEF-2E56", horarioPrevisto: "11:00", lat: -23.5621, lng: -46.6694 },
  { id: "p4", codigo: "CBB-0004", destinatario: "Carlos Rocha", endereco: "R. Augusta, 321 — Consolação", bairro: "Consolação", status: "INSUCESSO", motoristaId: "2", motoristaNome: "Marcos Oliveira", placa: "DEF-2E56", horarioPrevisto: "11:30", horarioAtual: "11:48", lat: -23.5534, lng: -46.6583 },
  { id: "p5", codigo: "CBB-0005", destinatario: "Lucia Mendes", endereco: "Av. Faria Lima, 1500 — Itaim", bairro: "Itaim Bibi", status: "ENTREGUE", motoristaId: "3", motoristaNome: "Paulo Santos", placa: "GHI-3F78", horarioPrevisto: "09:30", horarioAtual: "09:22", lat: -23.5832, lng: -46.6827 },
  { id: "p6", codigo: "CBB-0006", destinatario: "Pedro Lima", endereco: "R. Vergueiro, 2000 — Vila Mariana", bairro: "Vila Mariana", status: "EM_ROTA", motoristaId: "3", motoristaNome: "Paulo Santos", placa: "GHI-3F78", horarioPrevisto: "12:00", lat: -23.5972, lng: -46.6392 },
  { id: "p7", codigo: "CBB-0007", destinatario: "Sandra Nunes", endereco: "R. Consolação, 555 — Higienópolis", bairro: "Higienópolis", status: "PENDENTE", motoristaId: "2", motoristaNome: "Marcos Oliveira", placa: "DEF-2E56", horarioPrevisto: "13:00", lat: -23.5391, lng: -46.6514 },
  { id: "p8", codigo: "CBB-0008", destinatario: "Bruno Ferraz", endereco: "R. Bela Cintra, 90 — Cerqueira César", bairro: "Cerqueira César", status: "PENDENTE", motoristaId: "1", motoristaNome: "Roberto Ferreira", placa: "ABC-1D34", horarioPrevisto: "14:00", lat: -23.5473, lng: -46.6561 },
];

const STATUS_CONFIG: Record<PedidoStatus, { label: string; color: string; mapColor: string }> = {
  ENTREGUE: { label: "Entregue", color: "bg-green-100 text-green-700", mapColor: "#16a34a" },
  EM_ROTA: { label: "Em rota", color: "bg-blue-100 text-blue-700", mapColor: "#2563eb" },
  PENDENTE: { label: "Pendente", color: "bg-yellow-100 text-yellow-700", mapColor: "#d97706" },
  INSUCESSO: { label: "Insucesso", color: "bg-red-100 text-red-700", mapColor: "#dc2626" },
};

const STATUS_FILTERS: { value: PedidoStatus | ""; label: string }[] = [
  { value: "", label: "Todos" },
  { value: "EM_ROTA", label: "Em rota" },
  { value: "PENDENTE", label: "Pendentes" },
  { value: "ENTREGUE", label: "Entregues" },
  { value: "INSUCESSO", label: "Insucessos" },
];

export default function GestaoEntregasPage() {
  const [activeTab, setActiveTab] = useState<"pedidos" | "rastreamento">("pedidos");
  const [statusFilter, setStatusFilter] = useState<PedidoStatus | "">("");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const entregues = pedidosMock.filter((p) => p.status === "ENTREGUE").length;
  const emRota = pedidosMock.filter((p) => p.status === "EM_ROTA").length;
  const pendentes = pedidosMock.filter((p) => p.status === "PENDENTE").length;
  const insucessos = pedidosMock.filter((p) => p.status === "INSUCESSO").length;
  const sla = Math.round((entregues / (entregues + insucessos)) * 100);

  const filtered = pedidosMock.filter((p) => {
    const matchStatus = !statusFilter || p.status === statusFilter;
    const matchSearch = !search || p.destinatario.toLowerCase().includes(search.toLowerCase()) || p.codigo.toLowerCase().includes(search.toLowerCase()) || p.bairro.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const mapPins: DriverPin[] = filtered.map((p) => ({
    id: p.id,
    nome: p.destinatario,
    status: p.status,
    statusLabel: STATUS_CONFIG[p.status].label,
    lat: p.lat,
    lng: p.lng,
    placa: p.codigo,
    slaMedia: p.status === "ENTREGUE" ? 100 : p.status === "INSUCESSO" ? 0 : 50,
  }));

  return (
    <div className="space-y-4 h-full flex flex-col">
      <div className="flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestão de Entregas</h1>
          <p className="text-sm text-gray-500 mt-1">Pedidos e rastreamento em tempo real</p>
        </div>
        <button className="flex items-center gap-2 border border-gray-200 text-gray-600 px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
          <RefreshCw size={14} />
          Atualizar
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-shrink-0">
        <StatCard title="Entregues" value={entregues} subtitle={`de ${pedidosMock.length}`} icon={CheckCircle} color="green" />
        <StatCard title="Em rota" value={emRota} subtitle="agora" icon={Truck} color="blue" />
        <StatCard title="Pendentes" value={pendentes} subtitle="hoje" icon={Clock} color="yellow" />
        <StatCard title="SLA atual" value={`${sla}%`} subtitle={`${insucessos} insucesso${insucessos !== 1 ? "s" : ""}`} icon={Package} color={sla >= 90 ? "green" : "red"} />
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 flex-shrink-0">
        {(["pedidos", "rastreamento"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors",
              activeTab === tab ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-700"
            )}
          >
            {tab === "pedidos" ? (
              <span className="flex items-center gap-1.5"><Package size={14} /> Pedidos</span>
            ) : (
              <span className="flex items-center gap-1.5"><MapPin size={14} /> Rastreamento</span>
            )}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-shrink-0">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por destinatário, código ou bairro..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300"
          />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setStatusFilter(f.value)}
              className={cn(
                "text-xs px-2.5 py-1 rounded-full font-medium transition-colors whitespace-nowrap",
                statusFilter === f.value ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {activeTab === "pedidos" && (
        <div className="flex-1 overflow-y-auto space-y-2 min-h-0">
          {filtered.map((p) => {
            const cfg = STATUS_CONFIG[p.status];
            const isSelected = selectedId === p.id;
            return (
              <div
                key={p.id}
                onClick={() => setSelectedId(isSelected ? null : p.id)}
                className={cn(
                  "bg-white rounded-xl border p-3.5 cursor-pointer transition-all",
                  isSelected ? "border-blue-400 shadow-sm ring-1 ring-blue-200" : "border-gray-100 hover:border-gray-300"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-bold text-gray-900">{p.destinatario}</p>
                      <Badge className={cfg.color}>{cfg.label}</Badge>
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5 font-mono">{p.codigo}</p>
                    <p className="text-xs text-gray-500 mt-0.5 truncate">{p.endereco}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-xs text-gray-400">Prev. {p.horarioPrevisto}</p>
                    {p.horarioAtual && (
                      <p className={cn("text-xs font-semibold", p.status === "ENTREGUE" ? "text-green-600" : "text-red-500")}>
                        Real {p.horarioAtual}
                      </p>
                    )}
                  </div>
                </div>

                {isSelected && (
                  <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center gap-1.5">
                      <Truck size={12} />
                      <span>{p.motoristaNome}</span>
                      <span className="font-mono text-gray-400">{p.placa}</span>
                    </div>
                    <button className="text-blue-600 font-semibold hover:underline">Ver detalhes</button>
                  </div>
                )}
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="text-center py-10 text-gray-400">
              <Package size={32} className="mx-auto mb-2" />
              <p className="text-sm">Nenhum pedido encontrado</p>
            </div>
          )}
        </div>
      )}

      {activeTab === "rastreamento" && (
        <div className="flex-1 min-h-0 rounded-xl overflow-hidden border border-gray-200 shadow-sm" style={{ minHeight: "480px" }}>
          <DriversMap drivers={mapPins} />
        </div>
      )}
    </div>
  );
}
