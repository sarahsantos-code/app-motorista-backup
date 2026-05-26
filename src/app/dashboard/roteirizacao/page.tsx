"use client";

import { useState } from "react";
import {
  Plus, Route, MapPin, Clock, Package, X, Check,
  ChevronRight, ChevronLeft, Loader2, Car,
  AlertTriangle, CheckCircle2, Play, StopCircle, ScanLine,
  Star, RotateCcw, PackagePlus, FileCheck,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import type { StatusRota } from "@/types";

// ─── mock data ────────────────────────────────────────────────────────────────

const statusRotaColors: Record<StatusRota, string> = {
  PLANEJADA: "bg-blue-100 text-blue-700",
  EM_ANDAMENTO: "bg-yellow-100 text-yellow-700",
  CONCLUIDA: "bg-green-100 text-green-700",
  CANCELADA: "bg-red-100 text-red-700",
};
const statusRotaLabels: Record<StatusRota, string> = {
  PLANEJADA: "Planejada",
  EM_ANDAMENTO: "Em Andamento",
  CONCLUIDA: "Concluída",
  CANCELADA: "Cancelada",
};

interface RotaMock {
  id: string; nome: string; data: Date; motorista: string;
  veiculo: string; placa: string; status: StatusRota;
  distanciaKm: number; tempoEstimadoMin: number;
  totalPedidos: number; pedidosEntregues: number;
  criadoEm?: Date; atribuidoEm?: Date; iniciadoEm?: Date;
  finalizadoEm?: Date; previsaoTermino?: Date;
}

const rotasIniciaisMock: RotaMock[] = [
  {
    id: "1", nome: "Rota Canoas/NH — 26/05", data: new Date("2026-05-26"),
    motorista: "Roberto Ferreira", veiculo: "Fiat Strada", placa: "ABC-1D34",
    status: "EM_ANDAMENTO", distanciaKm: 48.5, tempoEstimadoMin: 185,
    totalPedidos: 12, pedidosEntregues: 7,
    criadoEm: new Date("2026-05-26T07:45:00"), atribuidoEm: new Date("2026-05-26T08:00:00"), iniciadoEm: new Date("2026-05-26T08:30:00"),
    previsaoTermino: new Date("2026-05-26T11:35:00"),
  },
  {
    id: "2", nome: "Rota Porto Alegre Sul — 26/05", data: new Date("2026-05-26"),
    motorista: "Marcos Oliveira", veiculo: "VW Saveiro", placa: "DEF-2E56",
    status: "PLANEJADA", distanciaKm: 62.0, tempoEstimadoMin: 240,
    totalPedidos: 18, pedidosEntregues: 0,
    criadoEm: new Date("2026-05-26T08:00:00"), atribuidoEm: new Date("2026-05-26T08:15:00"),
    previsaoTermino: new Date("2026-05-26T13:15:00"),
  },
  {
    id: "3", nome: "Rota Gravataí/Cachoeirinha — 25/05", data: new Date("2026-05-25"),
    motorista: "Paulo Santos", veiculo: "Renault Master", placa: "GHI-3F78",
    status: "CONCLUIDA", distanciaKm: 95.3, tempoEstimadoMin: 360,
    totalPedidos: 24, pedidosEntregues: 22,
    criadoEm: new Date("2026-05-25T07:30:00"), atribuidoEm: new Date("2026-05-25T07:45:00"), iniciadoEm: new Date("2026-05-25T08:15:00"),
    finalizadoEm: new Date("2026-05-25T14:22:00"),
    previsaoTermino: new Date("2026-05-25T14:15:00"),
  },
];

const pedidosMock = [
  { id: "p01", num: "#10234", dest: "Supermercado Sete Irmãos", end: "Av. Victor Barreto, 2900", bairro: "Canoas", peso: 8.2 },
  { id: "p02", num: "#10235", dest: "Gustavo Lima", end: "Rua das Acácias, 78", bairro: "Novo Hamburgo", peso: 2.1 },
  { id: "p03", num: "#10236", dest: "Loja Havan Gravataí", end: "Av. Dorival Cândido, 888", bairro: "Gravataí", peso: 14.7 },
  { id: "p04", num: "#10237", dest: "Fernanda Oliveira", end: "Av. Nações Unidas, 1200", bairro: "Porto Alegre", peso: 1.8 },
  { id: "p05", num: "#10238", dest: "Comprebem Cachoeirinha", end: "Rua Independência, 456", bairro: "Cachoeirinha", peso: 22.5 },
  { id: "p06", num: "#10239", dest: "Márcio Rocha", end: "Rua Três de Maio, 33", bairro: "Esteio", peso: 3.3 },
  { id: "p07", num: "#10240", dest: "Posto Ipiranga Esteio", end: "Rua Alberto Pasqualini, 500", bairro: "Esteio", peso: 6.8 },
  { id: "p08", num: "#10241", dest: "Daniele Schaefer", end: "Rua Coberta, 12", bairro: "Campo Bom", peso: 0.9 },
];

interface MotoristaDisp {
  id: string; nome: string; veiculo: string; placa: string;
  tipo: string; capacidade: number; sla: number;
  habitual: boolean; pendencias: number;
}

const motoristasDispMock: MotoristaDisp[] = [
  { id: "m1", nome: "Roberto Ferreira", veiculo: "Fiat Strada", placa: "ABC-1D34", tipo: "Pickup", capacidade: 600, sla: 91.8, habitual: true, pendencias: 0 },
  { id: "m2", nome: "Paulo Santos", veiculo: "Renault Master", placa: "GHI-3F78", tipo: "Van", capacidade: 1200, sla: 96.6, habitual: true, pendencias: 2 },
  { id: "m3", nome: "Ricardo Lima", veiculo: "VW Gol", placa: "PQR-6I23", tipo: "Carro", capacidade: 300, sla: 94.1, habitual: true, pendencias: 0 },
  { id: "m4", nome: "Marcos Oliveira", veiculo: "VW Saveiro", placa: "DEF-2E56", tipo: "Pickup", capacidade: 500, sla: 88.2, habitual: false, pendencias: 0 },
  { id: "m5", nome: "Felipe Souza", veiculo: "Fiat Ducato", placa: "STU-7J45", tipo: "Van", capacidade: 1500, sla: 89.7, habitual: false, pendencias: 0 },
  { id: "m6", nome: "Leonardo Santos", veiculo: "Mercedes Sprinter", placa: "KLM-3P67", tipo: "Van", capacidade: 1800, sla: 95.8, habitual: false, pendencias: 0 },
];

const PENDING_ITEMS = [
  { num: "#10198", dest: "Loja SportMax", motivo: "Destinatário ausente" },
  { num: "#10201", dest: "Fernanda Moura", motivo: "Endereço não localizado" },
];

// ─── wizard ───────────────────────────────────────────────────────────────────

const STEPS = ["Nome", "Pedidos", "Entregador", "Pendências", "Coleta", "Confirmação"];

function CriarRotaWizard({ onClose, onCreated }: { onClose: () => void; onCreated: (r: RotaMock) => void }) {
  const [step, setStep] = useState(0);
  const [nomeRota, setNomeRota] = useState("");
  const [data, setData] = useState(new Date().toISOString().slice(0, 10));
  const [selectedPedidos, setSelectedPedidos] = useState<string[]>([]);
  const [bipInput, setBipInput] = useState("");
  const [lastBiped, setLastBiped] = useState<string | null>(null);
  const [bipError, setBipError] = useState(false);
  const [selectedMotoristaId, setSelectedMotoristaId] = useState<string | null>(null);
  const [pendenciasResolvidas, setPendenciasResolvidas] = useState(false);
  const [addColeta, setAddColeta] = useState<boolean | null>(null);
  const [coleta, setColeta] = useState({ endereco: "", nomeCliente: "", numeroPedido: "", observacoes: "" });
  const [submitting, setSubmitting] = useState(false);

  const selectedMotorista = motoristasDispMock.find((m) => m.id === selectedMotoristaId) ?? null;
  const hasPendencias = (selectedMotorista?.pendencias ?? 0) > 0 && !pendenciasResolvidas;

  function canNext(): boolean {
    switch (step) {
      case 0: return nomeRota.trim().length > 0;
      case 2: return selectedMotoristaId !== null;
      case 3: return !hasPendencias;
      case 4:
        if (addColeta === null) return false;
        if (addColeta) return coleta.endereco.trim() !== "" && coleta.nomeCliente.trim() !== "" && coleta.numeroPedido.trim() !== "";
        return true;
      default: return true;
    }
  }

  function bipar() {
    const raw = bipInput.trim();
    if (!raw) return;
    const found = pedidosMock.find((p) => p.num === raw || p.num === `#${raw}` || p.num.replace("#", "") === raw);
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

  async function handleConfirm() {
    if (!selectedMotorista) return;
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 1000));
    const now = new Date();
    const pedidosCount = selectedPedidos.length + (addColeta ? 1 : 0);
    onCreated({
      id: String(Date.now()),
      nome: nomeRota,
      data: new Date(data),
      motorista: selectedMotorista.nome,
      veiculo: selectedMotorista.veiculo,
      placa: selectedMotorista.placa,
      status: "PLANEJADA",
      distanciaKm: Math.round(pedidosCount * 4.5 + Math.random() * 10),
      tempoEstimadoMin: pedidosCount * 15,
      totalPedidos: pedidosCount,
      pedidosEntregues: 0,
      criadoEm: now,
      atribuidoEm: now,
      previsaoTermino: new Date(now.getTime() + pedidosCount * 15 * 60000),
    });
    setSubmitting(false);
    onClose();
  }

  const bipados = pedidosMock.filter((p) => selectedPedidos.includes(p.id));
  const disponiveis = pedidosMock.filter((p) => !selectedPedidos.includes(p.id));
  const totalPedidosRota = selectedPedidos.length + (addColeta ? 1 : 0);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm px-0 sm:px-4">
      <div className="w-full sm:max-w-2xl bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl flex flex-col max-h-[92vh]">
        {/* header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
          <div>
            <p className="text-xs text-gray-400">Passo {step + 1} de {STEPS.length}</p>
            <h2 className="font-bold text-gray-900 text-lg">{STEPS[step]}</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100">
            <X size={20} className="text-gray-400" />
          </button>
        </div>

        {/* step indicators */}
        <div className="flex items-center px-6 py-3 gap-1.5 border-b border-gray-50 overflow-x-auto flex-shrink-0">
          {STEPS.map((label, i) => (
            <div key={i} className="flex items-center gap-1 flex-shrink-0">
              <div className={cn(
                "w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold",
                step > i ? "bg-green-500 text-white" : step === i ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-400"
              )}>
                {step > i ? <Check size={10} /> : i + 1}
              </div>
              <span className={cn("text-[10px] font-medium", step >= i ? "text-gray-600" : "text-gray-300")}>{label}</span>
              {i < STEPS.length - 1 && <div className={cn("w-4 h-px mx-1", step > i ? "bg-green-400" : "bg-gray-200")} />}
            </div>
          ))}
        </div>

        {/* body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">

          {/* Step 0: Nome */}
          {step === 0 && (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-1.5 block">Nome da rota <span className="text-red-500">*</span></label>
                <input
                  autoFocus
                  type="text"
                  value={nomeRota}
                  onChange={(e) => setNomeRota(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && canNext() && setStep(1)}
                  placeholder="Ex: Rota Canoas/NH — 26/05"
                  className="w-full border-2 border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-400"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-1.5 block">Data prevista</label>
                <input
                  type="date"
                  value={data}
                  onChange={(e) => setData(e.target.value)}
                  className="w-full border-2 border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-400"
                />
              </div>
            </div>
          )}

          {/* Step 1: Bipagem */}
          {step === 1 && (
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
                    placeholder="#10234"
                    className="flex-1 text-sm bg-transparent outline-none"
                  />
                  <button onClick={bipar} className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-blue-600 text-white hover:bg-blue-700 flex-shrink-0">
                    Adicionar
                  </button>
                </div>
                {bipError && <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1"><X size={11} /> Pedido não encontrado</p>}
                {lastBiped && !bipError && <p className="text-xs text-green-600 mt-1.5 flex items-center gap-1"><Check size={11} /> Pedido adicionado!</p>}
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
                          <p className="text-xs text-gray-400">{p.end} · {p.bairro} · {p.peso} kg</p>
                        </div>
                        <button onClick={() => setSelectedPedidos((prev) => prev.filter((x) => x !== p.id))} className="p-1 rounded-lg hover:bg-red-100 text-gray-300 hover:text-red-500 transition-colors flex-shrink-0">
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
                      <button
                        key={p.id}
                        onClick={() => {
                          setSelectedPedidos((prev) => [...prev, p.id]);
                          setLastBiped(p.id);
                          setTimeout(() => setLastBiped(null), 1500);
                        }}
                        className="w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-xl border-2 border-gray-200 hover:border-blue-300 hover:bg-blue-50/40 transition-colors"
                      >
                        <Package size={13} className="text-gray-300 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-700">{p.num} — {p.dest}</p>
                          <p className="text-xs text-gray-400">{p.end} · {p.bairro} · {p.peso} kg</p>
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

          {/* Step 2: Entregador */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
                <Star size={14} className="text-amber-500 flex-shrink-0" />
                <p className="text-xs text-amber-700 font-semibold">Motoristas habituais desta rota aparecem destacados</p>
              </div>

              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Habituais desta rota</p>
                <div className="space-y-2">
                  {motoristasDispMock.filter((m) => m.habitual).map((m) => {
                    const isSelected = selectedMotoristaId === m.id;
                    return (
                      <button
                        key={m.id}
                        onClick={() => { setSelectedMotoristaId(m.id); setPendenciasResolvidas(false); }}
                        className={cn(
                          "w-full flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all",
                          isSelected ? "border-blue-500 bg-blue-50" : "border-amber-200 bg-amber-50/30 hover:border-amber-300"
                        )}
                      >
                        <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center text-amber-700 font-bold text-sm flex-shrink-0">
                          {m.nome.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-gray-900">{m.nome}</p>
                            <Star size={10} className="text-amber-500 flex-shrink-0" />
                            {m.pendencias > 0 && (
                              <span className="text-[10px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded font-bold">
                                {m.pendencias} pendente{m.pendencias > 1 ? "s" : ""}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs text-gray-400 flex items-center gap-1"><Car size={10} /> {m.veiculo}</span>
                            <span className="text-xs font-mono text-gray-400">{m.placa}</span>
                            <span className="text-xs text-gray-400">· SLA {m.sla}%</span>
                          </div>
                        </div>
                        <div className={cn("w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center", isSelected ? "bg-blue-600 border-blue-600" : "border-gray-300")}>
                          {isSelected && <Check size={12} className="text-white" strokeWidth={3} />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Outros disponíveis</p>
                <div className="space-y-2">
                  {motoristasDispMock.filter((m) => !m.habitual).map((m) => {
                    const isSelected = selectedMotoristaId === m.id;
                    return (
                      <button
                        key={m.id}
                        onClick={() => { setSelectedMotoristaId(m.id); setPendenciasResolvidas(false); }}
                        className={cn(
                          "w-full flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all",
                          isSelected ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300"
                        )}
                      >
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-sm flex-shrink-0">
                          {m.nome.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-900">{m.nome}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs text-gray-400 flex items-center gap-1"><Car size={10} /> {m.veiculo}</span>
                            <span className="text-xs font-mono text-gray-400">{m.placa}</span>
                            <span className="text-xs text-gray-400">· SLA {m.sla}%</span>
                          </div>
                        </div>
                        <div className={cn("w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center", isSelected ? "bg-blue-600 border-blue-600" : "border-gray-300")}>
                          {isSelected && <Check size={12} className="text-white" strokeWidth={3} />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Pendências */}
          {step === 3 && selectedMotorista && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold text-sm flex-shrink-0">
                  {selectedMotorista.nome.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{selectedMotorista.nome}</p>
                  <p className="text-xs text-gray-400">{selectedMotorista.placa} · {selectedMotorista.veiculo} · SLA {selectedMotorista.sla}%</p>
                </div>
              </div>

              {selectedMotorista.pendencias > 0 && !pendenciasResolvidas ? (
                <div className="space-y-3">
                  <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                    <AlertTriangle size={18} className="text-red-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-bold text-red-700">Pendências de retorno encontradas</p>
                      <p className="text-xs text-red-600 mt-1">
                        Este motorista tem <strong>{selectedMotorista.pendencias} pedido{selectedMotorista.pendencias > 1 ? "s" : ""}</strong> pendente{selectedMotorista.pendencias > 1 ? "s" : ""} de retorno da rota anterior.
                        É necessário registrar a resolução antes de criar uma nova rota.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-red-200 overflow-hidden">
                    <div className="px-4 py-2 bg-red-50 text-[10px] font-bold text-red-500 uppercase tracking-widest">
                      Pedidos pendentes de retorno
                    </div>
                    {PENDING_ITEMS.slice(0, selectedMotorista.pendencias).map((p) => (
                      <div key={p.num} className="flex items-start gap-3 px-4 py-3 border-t border-red-100">
                        <Package size={14} className="text-red-400 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-semibold text-gray-800">{p.num} — {p.dest}</p>
                          <p className="text-xs text-red-500">{p.motivo}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => setPendenciasResolvidas(true)}
                    className="w-full flex items-center justify-center gap-2 py-3 bg-green-600 text-white font-bold rounded-xl text-sm hover:bg-green-700 transition-colors"
                  >
                    <RotateCcw size={15} /> Registrar resolução das pendências
                  </button>
                </div>
              ) : (
                <div className="flex items-start gap-3 bg-green-50 border border-green-200 rounded-xl px-4 py-3">
                  <CheckCircle2 size={18} className="text-green-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-green-700">
                      {pendenciasResolvidas ? "Pendências registradas como resolvidas" : "Sem pendências de retorno"}
                    </p>
                    <p className="text-xs text-green-600 mt-0.5">
                      {pendenciasResolvidas
                        ? "A resolução foi registrada. Pode prosseguir com a criação da rota."
                        : "Este motorista não possui pedidos pendentes de retorno. Pode prosseguir."}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 4: Coleta */}
          {step === 4 && (
            <div className="space-y-4">
              <p className="text-sm text-gray-600">Deseja incluir uma <strong>coleta</strong> nesta rota?</p>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setAddColeta(false)}
                  className={cn(
                    "py-5 rounded-xl border-2 text-sm font-bold flex flex-col items-center gap-2 transition-all",
                    addColeta === false ? "border-green-500 bg-green-50 text-green-700" : "border-gray-200 text-gray-500 hover:border-gray-300"
                  )}
                >
                  <X size={22} className={addColeta === false ? "text-green-600" : "text-gray-300"} />
                  Não, apenas entregas
                </button>
                <button
                  onClick={() => setAddColeta(true)}
                  className={cn(
                    "py-5 rounded-xl border-2 text-sm font-bold flex flex-col items-center gap-2 transition-all",
                    addColeta === true ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-500 hover:border-gray-300"
                  )}
                >
                  <PackagePlus size={22} className={addColeta === true ? "text-blue-600" : "text-gray-300"} />
                  Sim, adicionar coleta
                </button>
              </div>

              {addColeta && (
                <div className="space-y-3 bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <p className="text-xs font-bold text-blue-700 uppercase tracking-wider">Dados da coleta</p>
                  <div>
                    <label className="text-xs font-semibold text-gray-700 mb-1 block">Endereço de coleta <span className="text-red-500">*</span></label>
                    <input
                      value={coleta.endereco}
                      onChange={(e) => setColeta((c) => ({ ...c, endereco: e.target.value }))}
                      placeholder="Rua, número — Cidade/UF"
                      className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-400 bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-700 mb-1 block">Nome do cliente <span className="text-red-500">*</span></label>
                    <input
                      value={coleta.nomeCliente}
                      onChange={(e) => setColeta((c) => ({ ...c, nomeCliente: e.target.value }))}
                      placeholder="Empresa ou pessoa"
                      className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-400 bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-700 mb-1 block">Número do pedido <span className="text-red-500">*</span></label>
                    <input
                      value={coleta.numeroPedido}
                      onChange={(e) => setColeta((c) => ({ ...c, numeroPedido: e.target.value }))}
                      placeholder="#XXXXX"
                      className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-400 bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-700 mb-1 block">Observações</label>
                    <textarea
                      value={coleta.observacoes}
                      onChange={(e) => setColeta((c) => ({ ...c, observacoes: e.target.value }))}
                      placeholder="Instruções de coleta, contato..."
                      rows={2}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-400 bg-white resize-none"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 5: Confirmação */}
          {step === 5 && selectedMotorista && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-4 py-3">
                <FileCheck size={18} className="text-green-600 flex-shrink-0" />
                <p className="text-sm font-semibold text-green-700">Revise os dados antes de confirmar.</p>
              </div>

              <div className="bg-gray-50 rounded-xl p-4 space-y-1">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Rota</p>
                <p className="font-bold text-gray-900">{nomeRota}</p>
                <p className="text-xs text-gray-500">{new Date(data).toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long" })}</p>
              </div>

              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Pedidos de entrega</p>
                <p className="font-bold text-gray-900">{selectedPedidos.length} pedido{selectedPedidos.length !== 1 ? "s" : ""}</p>
                {selectedPedidos.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {bipados.map((p) => (
                      <span key={p.id} className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded font-mono">{p.num}</span>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Entregador</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold text-sm flex-shrink-0">
                    {selectedMotorista.nome.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{selectedMotorista.nome}</p>
                    <p className="text-xs text-gray-400">{selectedMotorista.veiculo} · {selectedMotorista.placa} · cap. {selectedMotorista.capacidade} kg</p>
                  </div>
                </div>
              </div>

              {addColeta && (
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest mb-2">Coleta incluída</p>
                  <p className="text-sm font-semibold text-gray-900">{coleta.nomeCliente} · {coleta.numeroPedido}</p>
                  <p className="text-xs text-gray-500">{coleta.endereco}</p>
                  {coleta.observacoes && <p className="text-xs text-gray-400 mt-1 italic">{coleta.observacoes}</p>}
                </div>
              )}

              {addColeta === false && (
                <div className="bg-gray-50 rounded-xl px-4 py-3">
                  <p className="text-xs text-gray-400">Sem coleta nesta rota</p>
                </div>
              )}

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-white border border-gray-200 rounded-xl py-2.5">
                  <p className="text-base font-black text-gray-900">{totalPedidosRota}</p>
                  <p className="text-[10px] text-gray-400">paradas</p>
                </div>
                <div className="bg-white border border-gray-200 rounded-xl py-2.5">
                  <p className="text-base font-black text-gray-900">
                    {Math.floor(totalPedidosRota * 15 / 60)}h{(totalPedidosRota * 15) % 60}m
                  </p>
                  <p className="text-[10px] text-gray-400">estimado</p>
                </div>
                <div className="bg-white border border-gray-200 rounded-xl py-2.5">
                  <p className="text-base font-black text-gray-900">{selectedMotorista.capacidade}kg</p>
                  <p className="text-[10px] text-gray-400">capacidade</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex gap-3 flex-shrink-0">
          {step > 0 && (
            <button
              onClick={() => setStep((s) => s - 1)}
              className="flex items-center gap-1.5 px-5 py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              <ChevronLeft size={16} /> Voltar
            </button>
          )}
          {step < STEPS.length - 1 ? (
            <button
              onClick={() => setStep((s) => s + 1)}
              disabled={!canNext()}
              className="flex-1 flex items-center justify-center gap-1.5 bg-blue-600 text-white py-3 rounded-xl text-sm font-bold hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              Próximo <ChevronRight size={16} />
            </button>
          ) : (
            <button
              onClick={handleConfirm}
              disabled={submitting}
              className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white py-3 rounded-xl text-sm font-bold hover:bg-green-700 disabled:opacity-50 transition-colors"
            >
              {submitting ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
              {submitting ? "Criando rota..." : "Confirmar e Criar Rota"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── main page ────────────────────────────────────────────────────────────────

export default function RoteirizacaoPage() {
  const [rotas, setRotas] = useState<RotaMock[]>(rotasIniciaisMock);
  const [showWizard, setShowWizard] = useState(false);

  function handleRotaCreated(rota: RotaMock) {
    setRotas((prev) => [rota, ...prev]);
  }

  const planejadas = rotas.filter((r) => r.status === "PLANEJADA").length;
  const emAndamento = rotas.filter((r) => r.status === "EM_ANDAMENTO").length;
  const concluidas = rotas.filter((r) => r.status === "CONCLUIDA").length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Roteirização</h1>
          <p className="text-sm text-gray-500 mt-1">Planejamento e acompanhamento de rotas de entrega</p>
        </div>
        <button
          onClick={() => setShowWizard(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          <Plus size={16} />
          Criar Nova Rota
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: "Planejadas", value: planejadas, color: "text-blue-600" },
          { label: "Em Andamento", value: emAndamento, color: "text-yellow-600" },
          { label: "Concluídas Hoje", value: concluidas, color: "text-green-600" },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white border border-gray-200 rounded-xl p-4 text-center">
            <p className={cn("text-3xl font-bold", color)}>{value}</p>
            <p className="text-sm text-gray-500 mt-1">{label}</p>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        {rotas.map((rota) => (
          <Card key={rota.id}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                    <Route size={20} className="text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{rota.nome}</h3>
                    <p className="text-xs text-gray-500">{rota.motorista} · {rota.placa}</p>
                  </div>
                </div>
                <Badge className={statusRotaColors[rota.status]}>
                  {statusRotaLabels[rota.status]}
                </Badge>
              </div>

              {(rota.criadoEm || rota.atribuidoEm || rota.iniciadoEm || rota.finalizadoEm) && (
                <div className="flex gap-x-4 gap-y-1 text-xs text-gray-400 mb-3 flex-wrap">
                  {rota.criadoEm && <span className="flex items-center gap-1"><Clock size={10} /> Criada {rota.criadoEm.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span>}
                  {rota.atribuidoEm && <span className="flex items-center gap-1"><Clock size={10} /> Atribuída {rota.atribuidoEm.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span>}
                  {rota.iniciadoEm && <span className="flex items-center gap-1 text-blue-500 font-medium"><Play size={10} /> Iniciada {rota.iniciadoEm.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span>}
                  {rota.finalizadoEm && <span className="flex items-center gap-1 text-green-600 font-medium"><CheckCircle2 size={10} /> Finalizada {rota.finalizadoEm.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span>}
                  {rota.previsaoTermino && !rota.finalizadoEm && (
                    <span className={cn("flex items-center gap-1 font-medium", rota.previsaoTermino < new Date() && rota.status === "EM_ANDAMENTO" ? "text-red-500" : "text-gray-400")}>
                      <Clock size={10} /> Prev. término {rota.previsaoTermino.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  )}
                </div>
              )}

              {rota.previsaoTermino && rota.previsaoTermino < new Date() && rota.status === "EM_ANDAMENTO" && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-3">
                  <AlertTriangle size={13} className="text-red-500 flex-shrink-0" />
                  <p className="text-xs text-red-700 font-medium">
                    Rota atrasada — previsão de término expirada
                    {rota.iniciadoEm && (
                      <span className="ml-1 text-red-500 font-normal">
                        ({Math.round((new Date().getTime() - rota.previsaoTermino.getTime()) / 60000)} min de atraso)
                      </span>
                    )}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <MapPin size={14} className="text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-400">Distância</p>
                    <p className="font-medium">{rota.distanciaKm} km</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Clock size={14} className="text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-400">Tempo estimado</p>
                    <p className="font-medium">{Math.floor(rota.tempoEstimadoMin / 60)}h{rota.tempoEstimadoMin % 60}min</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Package size={14} className="text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-400">Pedidos</p>
                    <p className="font-medium">{rota.pedidosEntregues}/{rota.totalPedidos} entregues</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Veículo / Placa</p>
                  <p className="font-medium">{rota.veiculo} · {rota.placa}</p>
                </div>
              </div>

              {rota.totalPedidos > 0 && (
                <div className="mt-4">
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>Progresso</span>
                    <span>{Math.round((rota.pedidosEntregues / rota.totalPedidos) * 100)}%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div className="h-2 rounded-full bg-blue-500" style={{ width: `${(rota.pedidosEntregues / rota.totalPedidos) * 100}%` }} />
                  </div>
                </div>
              )}

              <div className="mt-4 flex gap-2 flex-wrap">
                <button className="text-xs text-blue-600 border border-blue-200 rounded-lg px-3 py-1.5 hover:bg-blue-50 transition-colors">Ver mapa</button>
                <button className="text-xs text-gray-600 border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-50 transition-colors">Editar rota</button>
                {rota.status === "PLANEJADA" && (
                  <button
                    onClick={() => setRotas((prev) => prev.map((r) => r.id === rota.id ? { ...r, status: "EM_ANDAMENTO" as StatusRota, iniciadoEm: new Date(), previsaoTermino: new Date(Date.now() + r.tempoEstimadoMin * 60000) } : r))}
                    className="flex items-center gap-1 text-xs text-green-600 border border-green-200 rounded-lg px-3 py-1.5 hover:bg-green-50 transition-colors"
                  >
                    <Play size={11} /> Iniciar rota
                  </button>
                )}
                {rota.status === "EM_ANDAMENTO" && (
                  <button
                    onClick={() => setRotas((prev) => prev.map((r) => r.id === rota.id ? { ...r, status: "CONCLUIDA" as StatusRota, finalizadoEm: new Date() } : r))}
                    className="flex items-center gap-1 text-xs text-purple-600 border border-purple-200 rounded-lg px-3 py-1.5 hover:bg-purple-50 transition-colors"
                  >
                    <StopCircle size={11} /> Finalizar rota
                  </button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {showWizard && <CriarRotaWizard onClose={() => setShowWizard(false)} onCreated={handleRotaCreated} />}
    </div>
  );
}
