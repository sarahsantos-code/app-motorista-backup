"use client";

import dynamic from "next/dynamic";
import { useState, useMemo } from "react";
import {
  Search, UserCheck, Truck, AlertTriangle, WifiOff,
  MapPin, Clock, Plus, X, Route, Package,
  Play, StopCircle, Check, ScanLine, Star,
} from "lucide-react";
import { StatCard } from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import type { DriverPin, DriverStop, HeatPoint } from "@/components/MotoristasMapa";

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
  horaCriacao?: string;
  horaUltimaAtualizacao?: string;
}

const motoristasMock: DriverWithRoute[] = [
  { id: "1",  nome: "Roberto Ferreira",    status: "ON_ROUTE", statusLabel: "Em rota",    lat: -23.5614, lng: -46.6565, placa: "ABC-1D34", slaMedia: 91.8, ultimaParada: "Rua Augusta, 123 — 10:47",    previsaoFinalizacao: "13:20", rotaAtual: "Rota Canoas/NH",        horaCriacao: "08:30", horaUltimaAtualizacao: "10:47" },
  { id: "2",  nome: "Marcos Oliveira",     status: "ON_ROUTE", statusLabel: "Em rota",    lat: -23.5489, lng: -46.6388, placa: "DEF-2E56", slaMedia: 88.2, ultimaParada: "Av. Paulista, 456 — 11:03",  previsaoFinalizacao: "14:45", rotaAtual: "Rota POA Sul",          horaCriacao: "09:15", horaUltimaAtualizacao: "11:03" },
  { id: "3",  nome: "Paulo Santos",        status: "ACTIVE",   statusLabel: "Disponível", lat: -23.5832, lng: -46.6827, placa: "GHI-3F78", slaMedia: 96.6, rotaAtual: "Rota Gravataí",              horaCriacao: "07:45", horaUltimaAtualizacao: "09:30", previsaoFinalizacao: "11:45" },
  { id: "4",  nome: "Thiago Ramos",        status: "INACTIVE", statusLabel: "Inativo",    lat: -23.5391, lng: -46.6514, placa: "JKL-4G90", slaMedia: 97.2 },
  { id: "5",  nome: "Ana Costa",           status: "BLOCKED",  statusLabel: "Bloqueado",  lat: -23.5972, lng: -46.6392, placa: "MNO-5H12", slaMedia: 76.0 },
  { id: "6",  nome: "Ricardo Lima",        status: "ACTIVE",   statusLabel: "Disponível", lat: -23.5430, lng: -46.6720, placa: "PQR-6I23", slaMedia: 94.1 },
  { id: "7",  nome: "Felipe Souza",        status: "ACTIVE",   statusLabel: "Disponível", lat: -23.5550, lng: -46.6810, placa: "STU-7J45", slaMedia: 89.7 },
  { id: "8",  nome: "Gustavo Pereira",     status: "ON_ROUTE", statusLabel: "Em rota",    lat: -23.5700, lng: -46.6450, placa: "VWX-8K67", slaMedia: 92.3, ultimaParada: "R. Vergueiro, 300 — 10:55", previsaoFinalizacao: "14:10", rotaAtual: "Rota Campo Bom",       horaCriacao: "08:00", horaUltimaAtualizacao: "10:55" },
  { id: "9",  nome: "Bruno Alves",         status: "ACTIVE",   statusLabel: "Disponível", lat: -23.5480, lng: -46.6600, placa: "YZA-9L89", slaMedia: 85.4 },
  { id: "10", nome: "Diego Martins",       status: "INACTIVE", statusLabel: "Inativo",    lat: -23.5340, lng: -46.6480, placa: "BCD-0M01", slaMedia: 93.5 },
  { id: "11", nome: "Eduardo Rocha",       status: "ACTIVE",   statusLabel: "Disponível", lat: -23.5610, lng: -46.6700, placa: "EFG-1N23", slaMedia: 91.2 },
  { id: "12", nome: "Fernando Costa",      status: "ON_ROUTE", statusLabel: "Em rota",    lat: -23.5760, lng: -46.6530, placa: "HIJ-2O45", slaMedia: 87.6, ultimaParada: "Av. Brasil, 450 — 11:18",   previsaoFinalizacao: "15:00", rotaAtual: "Rota Esteio/Canoas",   horaCriacao: "09:00", horaUltimaAtualizacao: "11:18" },
  { id: "13", nome: "Leonardo Santos",     status: "ACTIVE",   statusLabel: "Disponível", lat: -23.5390, lng: -46.6640, placa: "KLM-3P67", slaMedia: 95.8 },
  { id: "14", nome: "Marcelo Nascimento",  status: "BLOCKED",  statusLabel: "Bloqueado",  lat: -23.5900, lng: -46.6310, placa: "NOP-4Q89", slaMedia: 72.3 },
  { id: "15", nome: "Nicolas Barbosa",     status: "ACTIVE",   statusLabel: "Disponível", lat: -23.5460, lng: -46.6750, placa: "QRS-5R01", slaMedia: 88.9 },
  { id: "16", nome: "Rodrigo Carvalho",    status: "INACTIVE", statusLabel: "Inativo",    lat: -23.5510, lng: -46.6490, placa: "TUV-6S23", slaMedia: 90.1 },
  { id: "17", nome: "Sebastião Ferreira",  status: "ACTIVE",   statusLabel: "Disponível", lat: -23.5580, lng: -46.6580, placa: "WXY-7T45", slaMedia: 93.7 },
  { id: "18", nome: "Vinícius Lima",       status: "ON_ROUTE", statusLabel: "Em rota",    lat: -23.5650, lng: -46.6660, placa: "ZAB-8U67", slaMedia: 86.2, ultimaParada: "R. XV de Novembro, 200 — 11:30", previsaoFinalizacao: "14:30", rotaAtual: "Rota Novo Hamburgo", horaCriacao: "08:45", horaUltimaAtualizacao: "11:30" },
  { id: "19", nome: "Wendell Oliveira",    status: "ACTIVE",   statusLabel: "Disponível", lat: -23.5420, lng: -46.6560, placa: "CDE-9V89", slaMedia: 89.4 },
  { id: "20", nome: "Alexandre Pereira",   status: "ACTIVE",   statusLabel: "Disponível", lat: -23.5730, lng: -46.6470, placa: "FGH-0W01", slaMedia: 94.6 },
];

const stopsPerDriver: Record<string, DriverStop[]> = {
  "1": [
    { lat: -23.5580, lng: -46.6520, label: "Rua Augusta, 123", done: true },
    { lat: -23.5650, lng: -46.6600, label: "Av. Paulista, 456", done: true },
    { lat: -23.5540, lng: -46.6480, label: "R. Haddock Lobo, 789", done: true },
    { lat: -23.5490, lng: -46.6560, label: "R. Oscar Freire, 321", done: false },
    { lat: -23.5620, lng: -46.6530, label: "Av. 9 de Julho, 654", done: false },
  ],
  "2": [
    { lat: -23.5489, lng: -46.6388, label: "R. Vergueiro, 100", done: true },
    { lat: -23.5510, lng: -46.6420, label: "Av. Brigadeiro, 200", done: true },
    { lat: -23.5470, lng: -46.6360, label: "R. da Consolação, 300", done: false },
    { lat: -23.5530, lng: -46.6390, label: "Pça. da República, 10", done: false },
    { lat: -23.5460, lng: -46.6410, label: "R. Libero Badaró, 50", done: false },
  ],
  "3": [
    { lat: -23.5832, lng: -46.6827, label: "Av. Interlagos, 1000", done: true },
    { lat: -23.5860, lng: -46.6800, label: "R. do Cursino, 200", done: true },
    { lat: -23.5800, lng: -46.6850, label: "Av. M Boi Mirim, 500", done: true },
    { lat: -23.5870, lng: -46.6860, label: "R. Piraporinha, 80", done: false },
  ],
  "4": [
    { lat: -23.5391, lng: -46.6514, label: "R. Voluntários, 12", done: false },
    { lat: -23.5410, lng: -46.6530, label: "Av. Santana, 45", done: false },
  ],
};

function buildHeatPoints(): HeatPoint[] {
  const pts: HeatPoint[] = [];

  function scatter(lat: number, lng: number, weight: number, n: number, r: number) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * Math.PI + Math.random() * 0.8;
      const d = (0.3 + Math.random() * 0.7) * r;
      pts.push({ lat: lat + Math.sin(a) * d, lng: lng + Math.cos(a) * d, weight });
    }
  }

  function transit(lat1: number, lng1: number, lat2: number, lng2: number, steps: number, w: number) {
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      pts.push({ lat: lat1 + (lat2 - lat1) * t, lng: lng1 + (lng2 - lng1) * t, weight: w });
    }
  }

  for (const [driverId, stops] of Object.entries(stopsPerDriver)) {
    const driver = motoristasMock.find(d => d.id === driverId);
    for (let i = 0; i < stops.length; i++) {
      const s = stops[i];
      if (s.done) {
        pts.push({ lat: s.lat, lng: s.lng, weight: 1.0 });
        scatter(s.lat, s.lng, 0.75, 4, 0.0025); // lingering right at the stop
        scatter(s.lat, s.lng, 0.5, 2, 0.006);   // a bit farther (parked nearby)
        if (i + 1 < stops.length) {
          transit(s.lat, s.lng, stops[i + 1].lat, stops[i + 1].lng, 5, 0.35);
        }
      } else {
        pts.push({ lat: s.lat, lng: s.lng, weight: 0.45 });
      }
    }
    if (driver) {
      const w = driver.status === "ON_ROUTE" ? 0.9 : driver.status === "ACTIVE" ? 0.55 : 0.3;
      pts.push({ lat: driver.lat, lng: driver.lng, weight: w });
      if (driver.status === "ON_ROUTE") scatter(driver.lat, driver.lng, 0.5, 3, 0.004);
    }
  }

  // Add positions of all drivers not already covered by stopsPerDriver
  for (const driver of motoristasMock) {
    if (!stopsPerDriver[driver.id]) {
      const w = driver.status === "ON_ROUTE" ? 0.9 : driver.status === "ACTIVE" ? 0.55 : 0.3;
      pts.push({ lat: driver.lat, lng: driver.lng, weight: w });
      if (driver.status === "ON_ROUTE") scatter(driver.lat, driver.lng, 0.5, 3, 0.004);
    }
  }

  return pts;
}

const heatPointsMock = buildHeatPoints();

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
  { id: "p01", num: "#10234", dest: "Supermercado Sete Irmãos", end: "Av. Victor Barreto, 2900 — Canoas", peso: 8.2 },
  { id: "p02", num: "#10235", dest: "Gustavo Lima", end: "Rua das Acácias, 78 — Novo Hamburgo", peso: 2.1 },
  { id: "p03", num: "#10236", dest: "Loja Havan Gravataí", end: "Av. Dorival Cândido, 888 — Gravataí", peso: 14.7 },
  { id: "p04", num: "#10237", dest: "Fernanda Oliveira", end: "Av. Nações Unidas, 1200 — Porto Alegre", peso: 1.8 },
  { id: "p05", num: "#10238", dest: "Comprebem Cachoeirinha", end: "Rua Independência, 456 — Cachoeirinha", peso: 22.5 },
  { id: "p06", num: "#10239", dest: "Márcio Rocha", end: "Rua Três de Maio, 33 — Esteio", peso: 3.3 },
  { id: "p07", num: "#10240", dest: "Posto Ipiranga Esteio", end: "Rua Alberto Pasqualini, 500 — Esteio", peso: 6.8 },
  { id: "p08", num: "#10241", dest: "Daniele Schaefer", end: "Rua Coberta, 12 — Campo Bom", peso: 0.9 },
];

// ─── wizard ───────────────────────────────────────────────────────────────────

const ROTA_HABITUAIS = ["3", "1", "7"]; // Paulo Santos, Roberto Ferreira, Felipe Souza
const PENDENCIAS_MOTORISTA: Record<string, number> = { "3": 2 };

type WizardStep = 1 | 2 | 3 | 4 | 5 | 6;

const STEP_LABELS: Record<WizardStep, string> = {
  1: "Nome da Rota", 2: "Pedidos", 3: "Entregador",
  4: "Pendências", 5: "Coleta", 6: "Confirmação",
};

function CriarRotaWizard({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState<WizardStep>(1);
  const [nome, setNome] = useState("");
  const [data, setData] = useState(new Date().toISOString().slice(0, 10));
  const [selectedPedidos, setSelectedPedidos] = useState<string[]>([]);
  const [selectedMotorista, setSelectedMotorista] = useState("");
  const [pendenciaResolvida, setPendenciaResolvida] = useState(false);
  const [temColeta, setTemColeta] = useState<boolean | null>(null);
  const [coleta, setColeta] = useState({ endereco: "", nomeCliente: "", numeroPedido: "", observacoes: "" });
  const [loading, setLoading] = useState(false);
  const [bipInput, setBipInput] = useState("");
  const [lastBiped, setLastBiped] = useState<string | null>(null);
  const [bipError, setBipError] = useState(false);

  function canAdvance(): boolean {
    switch (step) {
      case 1: return nome.trim().length > 0;
      case 3: return selectedMotorista.length > 0;
      case 4: return (PENDENCIAS_MOTORISTA[selectedMotorista] ?? 0) === 0 || pendenciaResolvida;
      case 5: return temColeta !== null;
      default: return true;
    }
  }

  function advance() { if (step < 6) setStep((s) => (s + 1) as WizardStep); }
  function back() { if (step > 1) setStep((s) => (s - 1) as WizardStep); }

  async function finalizar() {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    onClose();
  }

  function bipar() {
    const raw = bipInput.trim();
    if (!raw) return;
    const found = WIZARD_PEDIDOS.find(
      (p) => p.num === raw || p.num === `#${raw}` || p.num.replace("#", "") === raw
    );
    if (found) {
      if (!selectedPedidos.includes(found.id)) {
        setSelectedPedidos((prev) => [...prev, found.id]);
        setLastBiped(found.id);
        setTimeout(() => setLastBiped(null), 1500);
      }
      setBipError(false);
    } else {
      setBipError(true);
      setTimeout(() => setBipError(false), 1500);
    }
    setBipInput("");
  }

  function addPedido(id: string) {
    setSelectedPedidos((prev) => [...prev, id]);
    setLastBiped(id);
    setTimeout(() => setLastBiped(null), 1500);
  }

  function removePedido(id: string) {
    setSelectedPedidos((prev) => prev.filter((p) => p !== id));
  }

  const bipados = WIZARD_PEDIDOS.filter((p) => selectedPedidos.includes(p.id));
  const disponiveis = WIZARD_PEDIDOS.filter((p) => !selectedPedidos.includes(p.id));
  const totalPeso = bipados.reduce((sum, p) => sum + p.peso, 0);
  const tempoMin = bipados.length * 15 + 30;
  const tempoStr = `${Math.floor(tempoMin / 60)}h${(tempoMin % 60).toString().padStart(2, "0")}min`;
  const motoristaSelecionado = motoristasMock.find((m) => m.id === selectedMotorista);
  const pendenciasCount = PENDENCIAS_MOTORISTA[selectedMotorista] ?? 0;
  const habituaisDisponiveis = motoristasMock.filter((m) => m.status === "ACTIVE" && ROTA_HABITUAIS.includes(m.id));
  const outrosDisponiveis = motoristasMock.filter((m) => m.status === "ACTIVE" && !ROTA_HABITUAIS.includes(m.id));

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="font-bold text-gray-900">Criar Nova Rota</h2>
            <p className="text-xs text-gray-400 mt-0.5">Passo {step} de 6 — {STEP_LABELS[step]}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100">
            <X size={18} className="text-gray-400" />
          </button>
        </div>

        {/* Step indicators */}
        <div className="flex items-center px-6 py-3 border-b border-gray-50">
          {([1, 2, 3, 4, 5, 6] as WizardStep[]).flatMap((n, idx) => {
            const isComplete = (step as number) > n;
            const isCurrent = step === n;
            const circle = (
              <div key={`s${n}`} className={cn(
                "w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0",
                isComplete ? "bg-green-500 text-white" : isCurrent ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-400"
              )}>
                {isComplete ? <Check size={9} /> : n}
              </div>
            );
            return idx < 5
              ? [circle, <div key={`l${n}`} className={cn("h-px flex-1", isComplete ? "bg-green-400" : "bg-gray-200")} />]
              : [circle];
          })}
        </div>

        {/* Content */}
        <div className="px-6 py-4 max-h-[58vh] overflow-y-auto space-y-4">

          {/* Step 1: Nome */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Nome da rota <span className="text-red-500">*</span>
                </label>
                <input
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Ex: Rota Canoas/NH — 26/05"
                  className="w-full border-2 border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-400"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Data</label>
                <input
                  type="date"
                  value={data}
                  onChange={(e) => setData(e.target.value)}
                  className="w-full border-2 border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-400"
                />
              </div>
            </div>
          )}

          {/* Step 2: Pedidos */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-gray-600 mb-2 flex items-center gap-1.5">
                  <ScanLine size={13} className="text-blue-500" />
                  Bipe ou digite o número do pedido e pressione Enter
                </p>
                <div className={cn(
                  "flex items-center gap-2 border-2 rounded-xl px-3 py-2 transition-colors",
                  bipError ? "border-red-400 bg-red-50" : lastBiped ? "border-green-400 bg-green-50" : "border-gray-200 focus-within:border-blue-400 bg-white"
                )}>
                  <ScanLine size={15} className={cn("flex-shrink-0", bipError ? "text-red-400" : "text-gray-400")} />
                  <input
                    autoFocus
                    value={bipInput}
                    onChange={(e) => setBipInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && bipar()}
                    placeholder="#12345"
                    className="flex-1 text-sm bg-transparent outline-none"
                  />
                  <button onClick={bipar} className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-blue-600 text-white hover:bg-blue-700 flex-shrink-0">
                    Adicionar
                  </button>
                </div>
                {bipError && (
                  <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1"><X size={11} /> Pedido não encontrado</p>
                )}
                {lastBiped && !bipError && (
                  <p className="text-xs text-green-600 mt-1.5 flex items-center gap-1"><Check size={11} /> Pedido adicionado com sucesso!</p>
                )}
              </div>

              {bipados.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Adicionados ({bipados.length})</p>
                  <div className="space-y-1.5">
                    {bipados.map((p) => (
                      <div key={p.id} className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-xl border-2 transition-all",
                        lastBiped === p.id ? "border-green-400 bg-green-50" : "border-green-200 bg-green-50/40"
                      )}>
                        <Check size={13} className="text-green-600 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-800">{p.num} — {p.dest}</p>
                          <p className="text-xs text-gray-400">{p.end} · {p.peso} kg</p>
                        </div>
                        <button onClick={() => removePedido(p.id)} className="p-1 rounded-lg hover:bg-red-100 text-gray-300 hover:text-red-500 transition-colors flex-shrink-0">
                          <X size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {disponiveis.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Disponíveis — clique para adicionar</p>
                  <div className="space-y-1.5">
                    {disponiveis.map((p) => (
                      <button key={p.id} onClick={() => addPedido(p.id)} className="w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-xl border-2 border-gray-200 hover:border-blue-300 hover:bg-blue-50/40 transition-colors">
                        <Package size={13} className="text-gray-300 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-700">{p.num} — {p.dest}</p>
                          <p className="text-xs text-gray-400">{p.end} · {p.peso} kg</p>
                        </div>
                        <Plus size={13} className="text-gray-300 flex-shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {disponiveis.length === 0 && bipados.length > 0 && (
                <p className="text-center text-xs text-green-600 font-semibold py-2">Todos os pedidos foram adicionados!</p>
              )}
            </div>
          )}

          {/* Step 3: Entregador */}
          {step === 3 && (
            <div className="space-y-4">
              {habituaisDisponiveis.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold text-amber-600 uppercase tracking-widest mb-2 flex items-center gap-1">
                    <Star size={10} className="fill-amber-400" /> Motoristas habituais desta rota
                  </p>
                  <div className="space-y-2">
                    {habituaisDisponiveis.map((m) => {
                      const p = PENDENCIAS_MOTORISTA[m.id] ?? 0;
                      return (
                        <button
                          key={m.id}
                          onClick={() => { setSelectedMotorista(m.id); setPendenciaResolvida(false); }}
                          className={cn(
                            "w-full text-left flex items-center gap-3 p-3 rounded-xl border-2 transition-colors",
                            selectedMotorista === m.id ? "border-amber-400 bg-amber-50" : "border-amber-200 bg-amber-50/30 hover:border-amber-300"
                          )}
                        >
                          <div className="w-9 h-9 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-xs font-bold flex-shrink-0">
                            {m.nome.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="text-sm font-semibold text-gray-800">{m.nome}</p>
                              <Star size={11} className="text-amber-400 fill-amber-400 flex-shrink-0" />
                            </div>
                            <p className="text-xs text-gray-400">{m.placa} · SLA {m.slaMedia}%</p>
                          </div>
                          {p > 0 && (
                            <span className="flex-shrink-0 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none">
                              {p} pend.
                            </span>
                          )}
                          {selectedMotorista === m.id && <Check size={16} className="text-amber-600 flex-shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {outrosDisponiveis.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Outros disponíveis</p>
                  <div className="space-y-2">
                    {outrosDisponiveis.map((m) => (
                      <button
                        key={m.id}
                        onClick={() => { setSelectedMotorista(m.id); setPendenciaResolvida(false); }}
                        className={cn(
                          "w-full text-left flex items-center gap-3 p-3 rounded-xl border-2 transition-colors",
                          selectedMotorista === m.id ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300"
                        )}
                      >
                        <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold flex-shrink-0">
                          {m.nome.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-800">{m.nome}</p>
                          <p className="text-xs text-gray-400">{m.placa} · SLA {m.slaMedia}%</p>
                        </div>
                        {selectedMotorista === m.id && <Check size={16} className="text-blue-600 flex-shrink-0" />}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 4: Pendências */}
          {step === 4 && (
            <div className="space-y-4">
              {motoristaSelecionado && (
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-bold flex-shrink-0">
                    {motoristaSelecionado.nome.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-800">{motoristaSelecionado.nome}</p>
                    <p className="text-xs text-gray-400">{motoristaSelecionado.placa} · SLA {motoristaSelecionado.slaMedia}%</p>
                  </div>
                </div>
              )}

              {pendenciasCount > 0 && !pendenciaResolvida ? (
                <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <AlertTriangle size={20} className="text-red-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-bold text-red-700">Pedidos não retornados</p>
                      <p className="text-xs text-red-600 mt-1">
                        {motoristaSelecionado?.nome} possui <strong>{pendenciasCount} pedido(s)</strong> não retornados da rota anterior que precisam ser resolvidos antes de iniciar uma nova rota.
                      </p>
                    </div>
                  </div>
                  <div className="bg-white rounded-lg border border-red-100 p-3 space-y-1.5">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Pendências</p>
                    <div className="flex items-center gap-2 text-xs text-red-700">
                      <Package size={11} className="flex-shrink-0" /><span>#10180 — Rota SP ABC — 09/05</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-red-700">
                      <Package size={11} className="flex-shrink-0" /><span>#10185 — Rota SP ABC — 09/05</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setPendenciaResolvida(true)}
                    className="w-full py-2.5 bg-red-600 text-white font-bold rounded-xl text-sm hover:bg-red-700 flex items-center justify-center gap-2"
                  >
                    <Check size={15} /> Registrar resolução
                  </button>
                </div>
              ) : pendenciasCount > 0 ? (
                <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                    <Check size={16} className="text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-green-700">Pendências resolvidas</p>
                    <p className="text-xs text-green-600">{pendenciasCount} pedido(s) marcados como resolvidos.</p>
                  </div>
                </div>
              ) : (
                <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                    <Check size={16} className="text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-green-700">Sem pendências</p>
                    <p className="text-xs text-green-600">Nenhum pedido não retornado para este motorista.</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 5: Coleta */}
          {step === 5 && (
            <div className="space-y-4">
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-3">Esta rota inclui coleta?</p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setTemColeta(true)}
                    className={cn(
                      "flex flex-col items-center gap-2 p-4 rounded-xl border-2 font-semibold text-sm transition-colors",
                      temColeta === true ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-500 hover:border-gray-300"
                    )}
                  >
                    <Truck size={24} className={temColeta === true ? "text-blue-500" : "text-gray-300"} />
                    Sim, tem coleta
                  </button>
                  <button
                    onClick={() => setTemColeta(false)}
                    className={cn(
                      "flex flex-col items-center gap-2 p-4 rounded-xl border-2 font-semibold text-sm transition-colors",
                      temColeta === false ? "border-gray-500 bg-gray-50 text-gray-700" : "border-gray-200 text-gray-500 hover:border-gray-300"
                    )}
                  >
                    <X size={24} className={temColeta === false ? "text-gray-500" : "text-gray-300"} />
                    Não, sem coleta
                  </button>
                </div>
              </div>

              {temColeta === true && (
                <div className="space-y-3 border-t border-gray-100 pt-3">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Dados da coleta</p>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Endereço de coleta</label>
                    <input
                      value={coleta.endereco}
                      onChange={(e) => setColeta((c) => ({ ...c, endereco: e.target.value }))}
                      placeholder="Rua, número, bairro, cidade"
                      className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Nome do cliente</label>
                    <input
                      value={coleta.nomeCliente}
                      onChange={(e) => setColeta((c) => ({ ...c, nomeCliente: e.target.value }))}
                      placeholder="Nome do cliente ou empresa"
                      className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Número do pedido</label>
                    <input
                      value={coleta.numeroPedido}
                      onChange={(e) => setColeta((c) => ({ ...c, numeroPedido: e.target.value }))}
                      placeholder="#XXXXX"
                      className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Observações</label>
                    <textarea
                      value={coleta.observacoes}
                      onChange={(e) => setColeta((c) => ({ ...c, observacoes: e.target.value }))}
                      placeholder="Instruções especiais, horário, etc."
                      rows={2}
                      className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400 resize-none"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 6: Confirmação */}
          {step === 6 && (
            <div className="space-y-4">
              <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-1">Rota</p>
                <p className="font-bold text-blue-800 text-base">{nome}</p>
                <p className="text-xs text-blue-500 mt-0.5">{data}</p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="bg-gray-50 rounded-xl p-3 text-center border border-gray-100">
                  <p className="text-2xl font-black text-gray-800">{bipados.length}</p>
                  <p className="text-[10px] text-gray-400 font-medium mt-0.5">Paradas</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3 text-center border border-gray-100">
                  <p className="text-base font-black text-gray-800 leading-tight">{tempoStr}</p>
                  <p className="text-[10px] text-gray-400 font-medium mt-0.5">Tempo estimado</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3 text-center border border-gray-100">
                  <p className="text-base font-black text-gray-800 leading-tight">{totalPeso.toFixed(1)}<span className="text-xs font-normal">kg</span></p>
                  <p className="text-[10px] text-gray-400 font-medium mt-0.5">Capacidade</p>
                </div>
              </div>

              {bipados.length > 0 && (
                <div className="border border-gray-100 rounded-xl overflow-hidden">
                  <div className="px-3 py-2 bg-gray-50 border-b border-gray-100">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Pedidos ({bipados.length})</p>
                  </div>
                  <div className="divide-y divide-gray-50 max-h-32 overflow-y-auto">
                    {bipados.map((p) => (
                      <div key={p.id} className="flex items-center gap-2 px-3 py-2">
                        <Check size={11} className="text-green-500 flex-shrink-0" />
                        <p className="text-xs text-gray-700 flex-1 min-w-0 truncate">{p.num} — {p.dest}</p>
                        <p className="text-[10px] text-gray-400 flex-shrink-0">{p.peso}kg</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {motoristaSelecionado && (
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {motoristaSelecionado.nome.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-gray-800">{motoristaSelecionado.nome}</p>
                    <p className="text-xs text-gray-400">{motoristaSelecionado.placa} · SLA {motoristaSelecionado.slaMedia}%</p>
                  </div>
                  {ROTA_HABITUAIS.includes(motoristaSelecionado.id) && (
                    <Star size={14} className="text-amber-400 fill-amber-400 flex-shrink-0" />
                  )}
                </div>
              )}

              {temColeta === true && (
                <div className="p-3 bg-orange-50 rounded-xl border border-orange-100 space-y-1">
                  <p className="text-[10px] font-bold text-orange-400 uppercase tracking-widest mb-1">Coleta incluída</p>
                  {coleta.nomeCliente && <p className="text-xs text-gray-700"><span className="font-semibold">Cliente:</span> {coleta.nomeCliente}</p>}
                  {coleta.endereco && <p className="text-xs text-gray-700"><span className="font-semibold">Endereço:</span> {coleta.endereco}</p>}
                  {coleta.numeroPedido && <p className="text-xs text-gray-700"><span className="font-semibold">Pedido:</span> {coleta.numeroPedido}</p>}
                  {coleta.observacoes && <p className="text-xs text-gray-700"><span className="font-semibold">Obs:</span> {coleta.observacoes}</p>}
                </div>
              )}
              {temColeta === false && (
                <p className="text-xs text-gray-400 text-center py-1">Sem coleta nesta rota</p>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 px-6 py-4 border-t border-gray-100">
          {step > 1 && (
            <button onClick={back} className="flex-1 py-2.5 border-2 border-gray-200 text-gray-700 font-semibold rounded-xl text-sm hover:bg-gray-50">
              Voltar
            </button>
          )}
          {step < 6 ? (
            <button
              onClick={advance}
              disabled={!canAdvance()}
              className="flex-1 py-2.5 bg-blue-600 text-white font-bold rounded-xl text-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {step === 2 && selectedPedidos.length > 0 ? `Próximo — ${selectedPedidos.length} pedido(s)` : "Próximo"}
            </button>
          ) : (
            <button
              onClick={finalizar}
              disabled={loading}
              className="flex-1 py-2.5 bg-green-600 text-white font-bold rounded-xl text-sm hover:bg-green-700 disabled:opacity-50 flex items-center justify-center gap-2"
            >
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

  const mapDrivers = useMemo(
    () => selectedDriverId ? filteredDrivers.filter((d) => d.id === selectedDriverId) : filteredDrivers,
    [filteredDrivers, selectedDriverId]
  );

  function handleDriverClick(id: string) {
    setSelectedDriverId((prev) => (prev === id ? null : id));
  }

  const activeStops = selectedDriverId ? (stopsPerDriver[selectedDriverId] ?? []) : [];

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

      <div className="flex gap-4 flex-row-reverse" style={{ height: "calc(100vh - 320px)", minHeight: 500 }}>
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
                  const stops = stopsPerDriver[driver.id] ?? [];
                  const doneCount = stops.filter(s => s.done).length;
                  const failedCount = stops.length - doneCount;
                  return (
                    <button key={driver.id} onClick={() => handleDriverClick(driver.id)} className={cn("w-full text-left px-3 py-3 hover:bg-gray-50 transition-colors border-l-[3px]", isSelected ? "bg-blue-50/60 border-l-blue-600" : "border-l-transparent")}>
                      {/* Header: avatar + name + badge */}
                      <div className="flex items-center gap-2.5 mb-1.5">
                        <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0",
                          driver.status === "ON_ROUTE" ? "bg-green-100 text-green-700" :
                          driver.status === "ACTIVE" ? "bg-blue-100 text-blue-700" :
                          driver.status === "BLOCKED" ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-500"
                        )}>
                          {driver.nome.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-gray-900 truncate leading-tight">{driver.nome}</p>
                          <p className="text-[10px] text-gray-400 font-mono leading-tight">{driver.placa}</p>
                        </div>
                        <Badge className={cn(driverStatusColors[driver.status], "flex-shrink-0 text-[10px]")}>{driver.statusLabel}</Badge>
                      </div>

                      {/* Route name */}
                      {driver.rotaAtual && (
                        <p className="text-[11px] text-blue-600 font-medium flex items-center gap-1 truncate mb-1">
                          <Route size={9} /> {driver.rotaAtual}
                        </p>
                      )}

                      {/* Three time fields */}
                      {(driver.horaCriacao || driver.horaUltimaAtualizacao || driver.previsaoFinalizacao) && (
                        <div className="flex divide-x divide-gray-200 mb-1.5 bg-gray-50 rounded-lg overflow-hidden">
                          {driver.horaCriacao && (
                            <div className="flex flex-col items-center flex-1 px-1 py-1">
                              <span className="text-[8px] text-gray-400 leading-tight">Criação</span>
                              <span className="text-[10px] text-gray-700 font-semibold leading-tight">{driver.horaCriacao}</span>
                            </div>
                          )}
                          {driver.horaUltimaAtualizacao && (
                            <div className="flex flex-col items-center flex-1 px-1 py-1">
                              <span className="text-[8px] text-gray-400 leading-tight">Últ. atualiz.</span>
                              <span className="text-[10px] text-orange-500 font-semibold leading-tight">{driver.horaUltimaAtualizacao}</span>
                            </div>
                          )}
                          {driver.previsaoFinalizacao && (
                            <div className="flex flex-col items-center flex-1 px-1 py-1">
                              <span className="text-[8px] text-gray-400 leading-tight">Previsão</span>
                              <span className="text-[10px] text-green-600 font-semibold leading-tight">{driver.previsaoFinalizacao}</span>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Success/failure bars */}
                      {stops.length > 0 && (
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <div className="flex items-center gap-0.5">
                            {Array.from({ length: doneCount }).map((_, i) => (
                              <div key={`ok-${i}`} className="w-3 h-1.5 rounded-sm bg-green-500" />
                            ))}
                            {Array.from({ length: failedCount }).map((_, i) => (
                              <div key={`fl-${i}`} className="w-3 h-1.5 rounded-sm bg-red-400" />
                            ))}
                          </div>
                          <span className="text-[9px] text-gray-500 font-medium">({doneCount}/{stops.length})</span>
                        </div>
                      )}

                      {/* Last stop */}
                      {driver.ultimaParada && (
                        <p className="text-[10px] text-gray-400 flex items-center gap-1 truncate">
                          <MapPin size={8} /> {driver.ultimaParada}
                        </p>
                      )}
                      {isSelected && (
                        <p className="text-[10px] text-blue-500 font-semibold mt-1">
                          {stops.length} paradas • clique para ocultar
                        </p>
                      )}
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
            drivers={mapDrivers}
            selectedDriverId={selectedDriverId}
            stops={activeStops}
            heatPoints={heatPointsMock}
            onDriverClick={handleDriverClick}
          />
        </div>
      </div>

      {showWizard && <CriarRotaWizard onClose={() => setShowWizard(false)} />}
    </div>
  );
}
