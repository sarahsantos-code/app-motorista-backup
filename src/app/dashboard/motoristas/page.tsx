"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Plus, UserCheck, Car, Phone, CheckCircle, Search, Map, Flame } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { StatCard } from "@/components/ui/StatCard";
import { cn } from "@/lib/utils";
import { DRIVER_STATUS_LABELS, DRIVER_STATUS_COLORS } from "@/types";
import type { DriverStatus } from "@/types";
import type { DriverPin } from "@/components/DriversMap";
import type { HeatPoint } from "@/components/HeatmapMap";

const DriversMap = dynamic(() => import("@/components/DriversMap"), {
  ssr: false,
  loading: () => (
    <div className="h-full bg-gray-100 rounded-xl flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  ),
});

const HeatmapMap = dynamic(() => import("@/components/HeatmapMap"), {
  ssr: false,
  loading: () => (
    <div className="h-full bg-gray-100 rounded-xl flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
    </div>
  ),
});

const heatPoints: HeatPoint[] = [
  { lat: -23.5614, lng: -46.6565, weight: 85, label: "Consolação / Augusta", entregues: 42, insucessos: 3 },
  { lat: -23.5489, lng: -46.6388, weight: 72, label: "Paulista / Bela Vista", entregues: 38, insucessos: 5 },
  { lat: -23.5832, lng: -46.6827, weight: 55, label: "Lapa / Barra Funda", entregues: 29, insucessos: 2 },
  { lat: -23.5205, lng: -46.6245, weight: 40, label: "Santana / Mandaqui", entregues: 21, insucessos: 4 },
  { lat: -23.6100, lng: -46.6984, weight: 65, label: "Taboão / Osasco", entregues: 33, insucessos: 6 },
  { lat: -23.5453, lng: -46.6493, weight: 90, label: "Centro / Sé", entregues: 55, insucessos: 2 },
  { lat: -23.5350, lng: -46.6750, weight: 30, label: "Perdizes / Pompéia", entregues: 15, insucessos: 1 },
  { lat: -23.5700, lng: -46.6200, weight: 78, label: "Vila Mariana / Ibirapuera", entregues: 44, insucessos: 3 },
];

const motoristasMock = [
  {
    id: "1", nome: "Roberto Ferreira", cpf: "123.456.789-00",
    telefone: "(11) 99876-5432", tipoVeiculo: "Fiat Strada", placa: "ABC-1D34",
    status: "ON_ROUTE" as DriverStatus, totalEntregas: 312, entregasHoje: 7,
    slaMedia: 96.2, lat: -23.5614, lng: -46.6565,
  },
  {
    id: "2", nome: "Marcos Oliveira", cpf: "234.567.890-11",
    telefone: "(11) 98765-4321", tipoVeiculo: "VW Saveiro", placa: "DEF-2E56",
    status: "ACTIVE" as DriverStatus, totalEntregas: 198, entregasHoje: 0,
    slaMedia: 94.5, lat: -23.5489, lng: -46.6388,
  },
  {
    id: "3", nome: "Paulo Santos", cpf: "345.678.901-22",
    telefone: "(11) 97654-3210", tipoVeiculo: "Renault Master", placa: "GHI-3F78",
    status: "ACTIVE" as DriverStatus, totalEntregas: 445, entregasHoje: 0,
    slaMedia: 97.1, lat: -23.5832, lng: -46.6827,
  },
  {
    id: "4", nome: "Lucas Almeida", cpf: "456.789.012-33",
    telefone: "(11) 96543-2109", tipoVeiculo: "Honda CG 160", placa: "JKL-4G90",
    status: "BLOCKED" as DriverStatus, totalEntregas: 87, entregasHoje: 0,
    slaMedia: 88.3, lat: -23.5205, lng: -46.6245,
  },
  {
    id: "5", nome: "Thiago Ramos", cpf: "567.890.123-44",
    telefone: "(11) 95432-1098", tipoVeiculo: "Fiat Fiorino", placa: "MNO-5H12",
    status: "INACTIVE" as DriverStatus, totalEntregas: 203, entregasHoje: 0,
    slaMedia: 92.8, lat: -23.6100, lng: -46.6984,
  },
];

const STATUS_FILTERS = [
  { value: "", label: "Todos" },
  { value: "ON_ROUTE", label: "Em Rota" },
  { value: "ACTIVE", label: "Ativos" },
  { value: "BLOCKED", label: "Bloqueados" },
  { value: "INACTIVE", label: "Inativos" },
];

export default function MotoristasPage() {
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mapMode, setMapMode] = useState<"drivers" | "heatmap">("drivers");

  const ativos = motoristasMock.filter((m) => m.status === "ACTIVE" || m.status === "ON_ROUTE").length;
  const emRota = motoristasMock.filter((m) => m.status === "ON_ROUTE").length;
  const bloqueados = motoristasMock.filter((m) => m.status === "BLOCKED").length;
  const slaMedia = motoristasMock.reduce((acc, m) => acc + m.slaMedia, 0) / motoristasMock.length;

  const filtered = motoristasMock.filter((m) => {
    const matchStatus = !statusFilter || m.status === statusFilter;
    const matchSearch = !search || m.nome.toLowerCase().includes(search.toLowerCase()) || m.placa.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const pins: DriverPin[] = filtered.map((m) => ({
    id: m.id, nome: m.nome, status: m.status,
    statusLabel: DRIVER_STATUS_LABELS[m.status],
    lat: m.lat, lng: m.lng, placa: m.placa, slaMedia: m.slaMedia,
  }));

  return (
    <div className="space-y-4 h-full flex flex-col">
      <div className="flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Motoristas</h1>
          <p className="text-sm text-gray-500 mt-1">Gestão e localização em tempo real</p>
        </div>
        <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
          <Plus size={16} />
          Novo Motorista
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-shrink-0">
        <StatCard title="Ativos" value={ativos} subtitle={`de ${motoristasMock.length}`} icon={UserCheck} color="green" />
        <StatCard title="Em Rota" value={emRota} subtitle="Agora" icon={Car} color="blue" />
        <StatCard title="SLA Médio" value={`${slaMedia.toFixed(1)}%`} subtitle="Taxa de entrega" icon={CheckCircle} color={slaMedia >= 95 ? "green" : "yellow"} />
        <StatCard title="Bloqueados" value={bloqueados} subtitle="Requer ação" icon={Phone} color={bloqueados > 0 ? "red" : "green"} />
      </div>

      {/* Map mode toggle */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <div className="flex bg-gray-100 rounded-lg p-1 gap-1">
          <button
            onClick={() => setMapMode("drivers")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors",
              mapMode === "drivers" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
            )}
          >
            <Map size={13} /> Mapa de Motoristas
          </button>
          <button
            onClick={() => setMapMode("heatmap")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors",
              mapMode === "heatmap" ? "bg-white text-orange-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
            )}
          >
            <Flame size={13} /> Heatmap de Entregas
          </button>
        </div>
        {mapMode === "heatmap" && (
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-blue-600 inline-block" /> Baixo</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-green-600 inline-block" /> Médio</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-yellow-500 inline-block" /> Alto</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-red-600 inline-block" /> Intenso</span>
          </div>
        )}
      </div>

      {/* Main grid: map 70% + sidebar 30% */}
      <div className="flex gap-4 flex-1 min-h-0" style={{ height: "520px" }}>
        {/* Map */}
        <div className="flex-[7] rounded-xl overflow-hidden border border-gray-200 shadow-sm">
          {mapMode === "drivers" ? <DriversMap drivers={pins} /> : <HeatmapMap points={heatPoints} />}
        </div>

        {/* Sidebar */}
        <div className="flex-[3] flex flex-col min-h-0">
          {/* Search */}
          <div className="relative mb-3 flex-shrink-0">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por nome ou placa..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
          </div>

          {/* Status filters */}
          <div className="flex flex-wrap gap-1.5 mb-3 flex-shrink-0">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => setStatusFilter(f.value)}
                className={cn(
                  "text-xs px-2.5 py-1 rounded-full font-medium transition-colors",
                  statusFilter === f.value
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Driver list */}
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {filtered.map((m) => (
              <div
                key={m.id}
                onClick={() => setSelectedId(selectedId === m.id ? null : m.id)}
                className={cn(
                  "bg-white rounded-xl border p-3 cursor-pointer transition-all",
                  selectedId === m.id ? "border-blue-400 shadow-sm ring-1 ring-blue-200" : "border-gray-100 hover:border-gray-300"
                )}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-50 rounded-full flex items-center justify-center text-xs font-bold text-blue-600">
                      {m.nome.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900 leading-tight">{m.nome}</p>
                      <p className="text-xs text-gray-400 font-mono">{m.placa}</p>
                    </div>
                  </div>
                  <Badge className={DRIVER_STATUS_COLORS[m.status]}>
                    {DRIVER_STATUS_LABELS[m.status]}
                  </Badge>
                </div>

                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>{m.tipoVeiculo}</span>
                  <span className={cn(
                    "font-bold",
                    m.slaMedia >= 95 ? "text-green-600" : m.slaMedia >= 90 ? "text-yellow-600" : "text-red-600"
                  )}>
                    {m.slaMedia.toFixed(1)}% SLA
                  </span>
                </div>

                {selectedId === m.id && (
                  <div className="mt-2.5 pt-2.5 border-t border-gray-100 grid grid-cols-2 gap-1.5 text-xs">
                    <div className="bg-gray-50 rounded-lg p-1.5 text-center">
                      <p className="font-bold text-gray-900">{m.totalEntregas}</p>
                      <p className="text-gray-400">Total entregas</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-1.5 text-center">
                      <p className="font-bold text-blue-600">{m.entregasHoje}</p>
                      <p className="text-gray-400">Hoje</p>
                    </div>
                    <button className="col-span-1 text-blue-600 border border-blue-200 rounded-lg py-1 hover:bg-blue-50">
                      Editar
                    </button>
                    <button className="col-span-1 text-gray-600 border border-gray-200 rounded-lg py-1 hover:bg-gray-50">
                      Ver rotas
                    </button>
                  </div>
                )}
              </div>
            ))}
            {filtered.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-6">Nenhum motorista encontrado</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
