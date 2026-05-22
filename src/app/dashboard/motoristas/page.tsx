"use client";

import dynamic from "next/dynamic";
import { useState, useMemo } from "react";
import {
  Search, UserCheck, Truck, AlertTriangle, WifiOff,
  MapPin, Clock, Plus, X, Route, Package,
  Play, StopCircle, Check,
} from "lucide-react";
import { StatCard } from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import type { DriverPin, HeatPoint } from "@/components/MotoristasMapa";

// ─── dynamic import ───────────────────────────────────────────────────────────

const MotoristasMapa = dynamic(() => import("@/components/MotoristasMapa"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-sky-50 rounded-xl flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  ),
});

// ─── mock data ────────────────────────────────────────────────────────────────

interface DriverWithRoute extends DriverPin {
  ultimaParada?: string;
  previsaoFinalizacao?: string;
  rotaAtual?: string;
}

const motoristasMock: DriverWithRoute[] = [
  { id: "1", nome: "Roberto Ferreira", status: "ON_ROUTE", statusLabel: "Em rota", lat: -23.5614, lng: -46.6565, placa: "ABC-1D34", slaMedia: 91.8, ultimaParada: "Rua Augusta, 123 — 10:47", previsaoFinalizacao: "13:20", rotaAtual: "Rota SP Centro" },
  { id: "2", nome: "Marcos Oliveira",  status: "ON_ROUTE", statusLabel: "Em rota", lat: -23.5489, lng: -46.6388, placa: "DEF-2E56", slaMedia: 88.2, ultimaParada: "Av. Paulista, 456 — 11:03", previsaoFinalizacao: "14:45", rotaAtual: "Rota SP Zona Sul" },
  { id: "3", nome: "Paulo Santos",     status: "ACTIVE",   statusLabel: "Disponível", lat: -23.5832, lng: -46.6827, placa: "GHI-3F78", slaMedia: 96.6 },
  { id: "4", nome: "Thiago Ramos",     status: "INACTIVE", statusLabel: "Inativo", lat: -23.5391, lng: -46.6514, placa: "JKL-4G90", slaMedia: 97.2 },
  { id: "5", nome: "Ana Costa",        status: "BLOCKED",  statusLabel: "Bloqueado", lat: -23.5972, lng: -46.6392, placa: "MNO-5H12", slaMedia: 76.0 },
];

const heatPointsPerDriver: Record<string, HeatPoint[]> = {
  "1": [
    { lat: -23.5614, lng: -46.6565, weight: 85 },
    { lat: -23.5580, lng: -46.6520, weight: 65 },
    { lat: -23.5650, lng: -46.6600, weight: 45 },
    { lat: -23.5540, lng: -46.6480, weight: 75 },
    { lat: -23.5490, lng: -46.6560, weight: 55 },
    { lat: -23.5620, lng: -46.6530, weight: 90 },
  ],
  "2": [
    { lat: -23.5489, lng: -46.6388, weight: 90 },
    { lat: -23.5510, lng: -46.6420, weight: 70 },
    { lat: -23.5470, lng: -46.6360, weight: 55 },
    { lat: -23.5530, lng: -46.6390, weight: 80 },
    { lat: -23.5460, lng: -46.6410, weight: 40 },
  ],
  "3": [
    { lat: -23.5832, lng: -46.6827, weight: 60 },
    { lat: -23.5860, lng: -46.6800, weight: 80 },
    { lat: -23.5800, lng: -46.6850, weight: 40 },
    { lat: -23.5870, lng: -46.6860, weight: 95 },
  ],
  "4": [
    { lat: -23.5391, lng: -46.6514, weight: 30 },
    { lat: -23.5410, lng: -46.6530, weight: 25 },
  ],
};

type StatusRota = "PLANEJADA" | "EM_ANDAMENTO" | "CONCLUIDA" | "CANCELADA";

interface RotaMock {
  id: string; nome: string; motorista: string; status: StatusRota;
  totalPedidos: number; pedidosEntregues: number;
  ultimaParada?: string; previsaoTermino?: string;
}

const rotasIniciaisMock: RotaMock[] = [
  { id: "1", nome: "Rota SP Centro — 10/05", motorista: "Roberto Ferreira", status: "EM_ANDAMENTO", totalPedidos: 12, pedidosEntregues: 7, ultimaParada: "10:47", previsaoTermino: "13:20" },
  { id: "2", nome: "Rota SP Zona Sul — 10/05", motorista: "Marcos Oliveira", status: "PLANEJADA", totalPedidos: 18, pedidosEntregues: 0, previsaoTermino: "13:15" },
  { id: "3", nome: "Rota SP ABC — 09/05", motorista: "Paulo Santos", status: "CONCLUIDA", totalPedidos: 24, pedidosEntregues: 22 },
];

const statusRotaColors: Record<StatusRota, string> = {
  PLANEJADA:    "bg-blue-100 text-blue-700",
  EM_ANDAMENTO: "bg-yellow-100 text-yellow-700",
  CONCLUIDA:    "bg-green-100 text-green-700",
  CANCELADA:    "bg-red-100 text-red-700",
};

const statusRotaLabels: Record<StatusRota, string> = {
  PLANEJADA: "Planejada", EM_ANDAMENTO: "Em andamento", CONCLUIDA: "Concluída", CANCELADA: "Cancelada",
};

const driverStatusColors: Record<DriverPin["status"], string> = {
  ON_ROUTE: "bg-green-100 text-green-700",
  ACTIVE:   "bg-blue-100 text-blue-700",
  INACTIVE: "bg-gray-100 text-gray-500",
  BLOCKED:  "bg-red-100 text-red-700",
};

const WIZARD_PEDIDOS = [
  { id: "p1", num: "#12345", dest: "João Souza", end: "Rua Augusta, 123", peso: 2.5 },
  { id: "p2", num: "#12346", dest: "Maria Lima", end: "Av. Paulista, 456", peso: 1.2 },
  { id: "p3", num: "#12347", dest: "Carlos Rocha", end: "R. Haddock Lobo, 789", peso: 3.8 },
  { id: "p4", num: "#12348", dest: "Ana Silva", end: "R. Oscar Freire, 321", peso: 0.9 },
  { id: "p5", num: "#12349", dest: "Pedro Alves", end: "Av. 9 de Julho, 654", peso: 4.1 },
];

// ─── wizard ───────────────────────────────────────────────────────────────────

function CriarRotaWizard({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [nome, setNome] = useState("");
  const [data, setData] = useState(new Date().toISOString().slice(0, 10));
  const [selectedPedidos, setSelectedPedidos] = useState<string[]>([]);
  const [selectedMotorista, setSelectedMotorista] = useState("");
  const [loading, setLoading] = useState(false);

  function togglePedido(id: string) {
    setSelectedPedidos((prev) => prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]);
  }

  async function finalizar() {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="font-bold text-gray-900">Criar Nova Rota</h2>
            <p className="text-xs text-gray-400 mt-0.5">Passo {step} de 3</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100"><X size={18} className="text-gray-400" /></button>
        </div>

        <div className="flex px-6 py-3 gap-2">
          {([{n:1,l:"Informações"},{n:2,l:"Pedidos"},{n:3,l:"Motorista"}]).map(({n,l},idx) => (
            <div key={n} className="flex items-center gap-2 flex-1">
              <div className={cn("w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0",
                step > n ? "bg-green-500 text-white" : step === n ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-400"
              )}>
                {step > n ? <Check size={12} /> : n}
              </div>
              <span className={cn("text-xs font-medium", step >= n ? "text-gray-700" : "text-gray-400")}>{l}</span>
              {idx < 2 && <div className={cn("h-px flex-1 ml-1", step > n ? "bg-green-400" : "bg-gray-200")} />}
            </div>
          ))}
        </div>

        <div className="px-6 pb-6 pt-2 min-h-[260px]">
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nome da rota <span className="text-red-500">*</span></label>
                <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex: Rota SP Centro — 12/05" className="w-full border-2 border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-400" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Data</label>
                <input type="date" value={data} onChange={(e) => setData(e.target.value)} className="w-full border-2 border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-400" />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-2">
              <p className="text-sm text-gray-500 mb-3">{selectedPedidos.length} pedido(s) selecionado(s)</p>
              {WIZARD_PEDIDOS.map((p) => (
                <button key={p.id} onClick={() => togglePedido(p.id)} className={cn("w-full text-left flex items-center gap-3 p-3 rounded-xl border-2 transition-colors", selectedPedidos.includes(p.id) ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300")}>
                  <div className={cn("w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0", selectedPedidos.includes(p.id) ? "bg-blue-600 border-blue-600" : "border-gray-300")}>
                    {selectedPedidos.includes(p.id) && <Check size={12} className="text-white" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800">{p.num} — {p.dest}</p>
                    <p className="text-xs text-gray-400">{p.end} · {p.peso} kg</p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-2">
              <p className="text-sm text-gray-500 mb-3">Escolha o motorista disponível</p>
              {motoristasMock.filter((m) => m.status === "ACTIVE").map((m) => (
                <button key={m.id} onClick={() => setSelectedMotorista(m.id)} className={cn("w-full text-left flex items-center gap-3 p-3 rounded-xl border-2 transition-colors", selectedMotorista === m.id ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300")}>
                  <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {m.nome.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-800">{m.nome}</p>
                    <p className="text-xs text-gray-400">{m.placa} · SLA {m.slaMedia}%</p>
                  </div>
                  {selectedMotorista === m.id && <Check size={16} className="text-blue-600 flex-shrink-0" />}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-3 px-6 pb-6">
          {step > 1 && (
            <button onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3)} className="flex-1 py-2.5 border-2 border-gray-200 text-gray-700 font-semibold rounded-xl text-sm hover:bg-gray-50">
              Voltar
            </button>
          )}
          {step < 3 ? (
            <button onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3)} disabled={step === 1 && !nome.trim()} className="flex-1 py-2.5 bg-blue-600 text-white font-bold rounded-xl text-sm hover:bg-blue-700 disabled:opacity-50">
              Próximo
            </button>
          ) : (
            <button onClick={finalizar} disabled={loading || !selectedMotorista} className="flex-1 py-2.5 bg-green-600 text-white font-bold rounded-xl text-sm hover:bg-green-700 disabled:opacity-50 flex items-center justify-center gap-2">
              {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Check size={16} />}
              Criar Rota
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── main page ────────────────────────────────────────────────────────────────

type SidebarTab = "motoristas" | "rotas";

export default function MotoristasPage() {
  const [search, setSearch] = useState("");
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>("motoristas");
  const [selectedDriverId, setSelectedDriverId] = useState<string | null>(null);
  const [showWizard, setShowWizard] = useState(false);
  const [rotas, setRotas] = useState(rotasIniciaisMock);

  const filteredDrivers = useMemo(() =>
    motoristasMock.filter((m) =>
      !search || m.nome.toLowerCase().includes(search.toLowerCase()) || m.placa.toLowerCase().includes(search.toLowerCase())
    ), [search]);

  function handleDriverClick(id: string) {
    setSelectedDriverId((prev) => (prev === id ? null : id));
  }

  const activeHeatPoints = selectedDriverId ? (heatPointsPerDriver[selectedDriverId] ?? []) : [];

  const counts = {
    onRoute: motoristasMock.filter((m) => m.status === "ON_ROUTE").length,
    active: motoristasMock.filter((m) => m.status === "ACTIVE").length,
    inactive: motoristasMock.filter((m) => m.status === "INACTIVE").length,
    blocked: motoristasMock.filter((m) => m.status === "BLOCKED").length,
  };

  function toggleRota(id: string, action: "iniciar" | "finalizar") {
    setRotas((prev) => prev.map((r) =>
      r.id === id ? { ...r, status: action === "iniciar" ? "EM_ANDAMENTO" as StatusRota : "CONCLUIDA" as StatusRota } : r
    ));
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Motoristas</h1>
          <p className="text-sm text-gray-500 mt-1">Rastreamento em tempo real e gestão de rotas</p>
        </div>
        <button onClick={() => setShowWizard(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
          <Plus size={16} /> Criar Nova Rota
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard title="Em Rota" value={counts.onRoute} subtitle="ativos agora" icon={Truck} color="green" />
        <StatCard title="Disponíveis" value={counts.active} subtitle="prontos para atribuição" icon={UserCheck} color="blue" />
        <StatCard title="Inativos" value={counts.inactive} subtitle="fora de serviço" icon={WifiOff} color="yellow" />
        <StatCard title="Bloqueados" value={counts.blocked} subtitle="requer atenção" icon={AlertTriangle} color="red" />
      </div>

      <div className="flex gap-4" style={{ height: "calc(100vh - 320px)", minHeight: 500 }}>
        {/* Left sidebar */}
        <div className="w-80 flex-shrink-0 bg-white border border-gray-200 rounded-xl flex flex-col overflow-hidden">
          {/* Tab headers */}
          <div className="flex border-b border-gray-100">
            {([
              { key: "motoristas" as SidebarTab, label: "Motoristas", Icon: UserCheck },
              { key: "rotas" as SidebarTab, label: "Rotas", Icon: Route },
            ]).map(({ key, label, Icon }) => (
              <button key={key} onClick={() => setSidebarTab(key)} className={cn("flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-semibold transition-colors border-b-2", sidebarTab === key ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-700")}>
                <Icon size={14} /> {label}
              </button>
            ))}
          </div>

          {/* Motoristas list */}
          {sidebarTab === "motoristas" && (
            <>
              <div className="p-3 border-b border-gray-50">
                <div className="relative">
                  <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar motorista ou placa..." className="w-full pl-8 pr-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300" />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
                {filteredDrivers.map((driver) => {
                  const isSelected = selectedDriverId === driver.id;
                  return (
                    <button key={driver.id} onClick={() => handleDriverClick(driver.id)} className={cn("w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors border-l-[3px]", isSelected ? "bg-blue-50/60 border-l-blue-600" : "border-l-transparent")}>
                      <div className="flex items-start gap-3">
                        <div className={cn("w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0",
                          driver.status === "ON_ROUTE" ? "bg-green-100 text-green-700" :
                          driver.status === "ACTIVE" ? "bg-blue-100 text-blue-700" :
                          driver.status === "BLOCKED" ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-500"
                        )}>
                          {driver.nome.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                            <p className="text-sm font-bold text-gray-900 truncate">{driver.nome}</p>
                            <Badge className={driverStatusColors[driver.status]}>{driver.statusLabel}</Badge>
                          </div>
                          <p className="text-xs text-gray-400 font-mono">{driver.placa}</p>
                          {driver.rotaAtual && (
                            <p className="text-xs text-blue-600 font-medium mt-0.5 flex items-center gap-1">
                              <Route size={10} /> {driver.rotaAtual}
                            </p>
                          )}
                          {driver.ultimaParada && (
                            <p className="text-[11px] text-gray-400 mt-0.5 flex items-center gap-1">
                              <MapPin size={9} /> Última parada: {driver.ultimaParada}
                            </p>
                          )}
                          {driver.previsaoFinalizacao && (
                            <p className="text-[11px] text-gray-400 flex items-center gap-1">
                              <Clock size={9} /> Previsão: {driver.previsaoFinalizacao}
                            </p>
                          )}
                          {isSelected && (
                            <p className="text-[10px] text-blue-500 font-semibold mt-1">
                              Heatmap ativo — clique para ocultar
                            </p>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* Rotas list */}
          {sidebarTab === "rotas" && (
            <div className="flex-1 overflow-y-auto">
              {rotas.map((rota) => {
                const pct = rota.totalPedidos > 0 ? Math.round((rota.pedidosEntregues / rota.totalPedidos) * 100) : 0;
                return (
                  <div key={rota.id} className="p-4 border-b border-gray-50">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-gray-900 truncate">{rota.nome}</p>
                        <p className="text-xs text-gray-400">{rota.motorista}</p>
                      </div>
                      <Badge className={statusRotaColors[rota.status]}>{statusRotaLabels[rota.status]}</Badge>
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <Package size={12} className="text-gray-400" />
                      <span className="text-xs text-gray-500">{rota.pedidosEntregues}/{rota.totalPedidos} entregas</span>
                    </div>
                    {rota.totalPedidos > 0 && (
                      <div className="w-full bg-gray-100 rounded-full h-1.5 mb-2">
                        <div className={cn("h-1.5 rounded-full", rota.status === "CONCLUIDA" ? "bg-green-500" : "bg-blue-500")} style={{ width: `${pct}%` }} />
                      </div>
                    )}
                    {rota.ultimaParada && (
                      <p className="text-[11px] text-gray-400 mb-1 flex items-center gap-1"><MapPin size={9} /> Última parada: {rota.ultimaParada}</p>
                    )}
                    {rota.previsaoTermino && (
                      <p className="text-[11px] text-gray-400 mb-2 flex items-center gap-1"><Clock size={9} /> Previsão: {rota.previsaoTermino}</p>
                    )}
                    {rota.status === "PLANEJADA" && (
                      <button onClick={() => toggleRota(rota.id, "iniciar")} className="flex items-center gap-1.5 px-2.5 py-1.5 bg-green-600 text-white rounded-lg text-[11px] font-bold hover:bg-green-700">
                        <Play size={11} /> Iniciar
                      </button>
                    )}
                    {rota.status === "EM_ANDAMENTO" && (
                      <button onClick={() => toggleRota(rota.id, "finalizar")} className="flex items-center gap-1.5 px-2.5 py-1.5 bg-orange-500 text-white rounded-lg text-[11px] font-bold hover:bg-orange-600">
                        <StopCircle size={11} /> Finalizar
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Map */}
        <div className="flex-1 rounded-xl overflow-hidden border border-gray-200">
          <MotoristasMapa
            drivers={filteredDrivers}
            selectedDriverId={selectedDriverId}
            heatPoints={activeHeatPoints}
            onDriverClick={handleDriverClick}
          />
        </div>
      </div>

      {showWizard && <CriarRotaWizard onClose={() => setShowWizard(false)} />}
    </div>
  );
}
