"use client";

import { useState } from "react";
import {
  Plus, Route, MapPin, Clock, Package, X, Check,
  ChevronRight, ChevronLeft, Loader2, UserCheck, Car,
  AlertTriangle, CheckCircle2, Play, StopCircle,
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
    id: "1", nome: "Rota SP Centro — 10/05", data: new Date("2025-05-10"),
    motorista: "Roberto Ferreira", veiculo: "Fiat Strada", placa: "ABC-1D34",
    status: "EM_ANDAMENTO", distanciaKm: 48.5, tempoEstimadoMin: 185,
    totalPedidos: 12, pedidosEntregues: 7,
    criadoEm: new Date("2025-05-10T07:45:00"), atribuidoEm: new Date("2025-05-10T08:00:00"), iniciadoEm: new Date("2025-05-10T08:30:00"),
    previsaoTermino: new Date("2025-05-10T11:35:00"),
  },
  {
    id: "2", nome: "Rota SP Zona Sul — 10/05", data: new Date("2025-05-10"),
    motorista: "Marcos Oliveira", veiculo: "VW Saveiro", placa: "DEF-2E56",
    status: "PLANEJADA", distanciaKm: 62.0, tempoEstimadoMin: 240,
    totalPedidos: 18, pedidosEntregues: 0,
    criadoEm: new Date("2025-05-10T08:00:00"), atribuidoEm: new Date("2025-05-10T08:15:00"),
    previsaoTermino: new Date("2025-05-10T13:15:00"),
  },
  {
    id: "3", nome: "Rota SP ABC — 09/05", data: new Date("2025-05-09"),
    motorista: "Paulo Santos", veiculo: "Renault Master", placa: "GHI-3F78",
    status: "CONCLUIDA", distanciaKm: 95.3, tempoEstimadoMin: 360,
    totalPedidos: 24, pedidosEntregues: 22,
    criadoEm: new Date("2025-05-09T07:30:00"), atribuidoEm: new Date("2025-05-09T07:45:00"), iniciadoEm: new Date("2025-05-09T08:15:00"),
    finalizadoEm: new Date("2025-05-09T14:22:00"),
    previsaoTermino: new Date("2025-05-09T14:15:00"),
  },
];

const pedidosMock = [
  { id: "p1", num: "#12345", dest: "João Souza", end: "Rua Augusta, 123 — Consolação", bairro: "Consolação", peso: 2.5 },
  { id: "p2", num: "#12346", dest: "Maria Lima", end: "Av. Paulista, 456 — Bela Vista", bairro: "Bela Vista", peso: 1.2 },
  { id: "p3", num: "#12347", dest: "Carlos Rocha", end: "Rua Haddock Lobo, 789 — Cerqueira César", bairro: "Cerqueira César", peso: 3.8 },
  { id: "p4", num: "#12348", dest: "Ana Silva", end: "Rua Oscar Freire, 321 — Jardins", bairro: "Jardins", peso: 0.9 },
  { id: "p5", num: "#12349", dest: "Pedro Alves", end: "Av. 9 de Julho, 654 — Jardim Paulista", bairro: "Jardim Paulista", peso: 4.1 },
  { id: "p6", num: "#12350", dest: "Fernanda Costa", end: "Rua da Consolação, 987 — Higienópolis", bairro: "Higienópolis", peso: 2.0 },
];

const motoristasDispMock = [
  { id: "m1", nome: "Marcos Oliveira", veiculo: "VW Saveiro", placa: "DEF-2E56", tipo: "Carro", capacidade: 500 },
  { id: "m2", nome: "Paulo Santos", veiculo: "Renault Master", placa: "GHI-3F78", tipo: "Van", capacidade: 1200 },
  { id: "m3", nome: "Thiago Ramos", veiculo: "Fiat Fiorino", placa: "MNO-5H12", tipo: "Carro", capacidade: 400 },
];

// ─── wizard form state ────────────────────────────────────────────────────────

interface WizardStep1 {
  nome: string; cidade: string; zona: string; data: string;
  horaInicio: string; tipo: string; observacoes: string;
}
interface WizardState {
  step1: WizardStep1;
  pedidosSelecionados: string[];
  motoristaSelecionado: string | null;
}

const CIDADES = ["São Paulo", "Rio de Janeiro", "Curitiba", "Belo Horizonte"];
const ZONAS = ["Norte", "Sul", "Leste", "Oeste", "Centro"];
const TIPOS_ROTA = ["Entrega", "Coleta", "Mista"];

// ─── main page ────────────────────────────────────────────────────────────────

export default function RoteirizacaoPage() {
  const [rotas, setRotas] = useState<RotaMock[]>(rotasIniciaisMock);
  const [showWizard, setShowWizard] = useState(false);
  const [wizardStep, setWizardStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<WizardState>({
    step1: { nome: "", cidade: "São Paulo", zona: "Centro", data: new Date().toISOString().slice(0, 10), horaInicio: "08:00", tipo: "Entrega", observacoes: "" },
    pedidosSelecionados: [],
    motoristaSelecionado: null,
  });

  function openWizard() {
    setForm({
      step1: { nome: "", cidade: "São Paulo", zona: "Centro", data: new Date().toISOString().slice(0, 10), horaInicio: "08:00", tipo: "Entrega", observacoes: "" },
      pedidosSelecionados: [],
      motoristaSelecionado: null,
    });
    setWizardStep(0);
    setShowWizard(true);
  }

  async function handleConfirm() {
    if (!form.motoristaSelecionado) return;
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 1200));
    const motorista = motoristasDispMock.find((m) => m.id === form.motoristaSelecionado)!;
    const pedidosCount = form.pedidosSelecionados.length;
    const now = new Date();
    const newRota: RotaMock = {
      id: String(Date.now()),
      nome: form.step1.nome || `Rota ${form.step1.cidade} ${form.step1.zona} — ${new Date(form.step1.data).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}`,
      data: new Date(form.step1.data),
      motorista: motorista.nome,
      veiculo: motorista.veiculo,
      placa: motorista.placa,
      status: "PLANEJADA",
      distanciaKm: Math.round(pedidosCount * 4.5 + Math.random() * 10),
      tempoEstimadoMin: pedidosCount * 15,
      totalPedidos: pedidosCount,
      pedidosEntregues: 0,
      criadoEm: now,
      atribuidoEm: now,
      previsaoTermino: new Date(now.getTime() + pedidosCount * 15 * 60000),
    };
    setRotas((prev) => [newRota, ...prev]);
    setSubmitting(false);
    setShowWizard(false);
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
          onClick={openWizard}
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

              {/* timeline timestamps */}
              {(rota.criadoEm || rota.atribuidoEm || rota.iniciadoEm || rota.finalizadoEm) && (
                <div className="flex gap-x-4 gap-y-1 text-xs text-gray-400 mb-3 flex-wrap">
                  {rota.criadoEm && <span className="flex items-center gap-1"><Clock size={10} /> Criada {rota.criadoEm.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span>}
                  {rota.atribuidoEm && <span className="flex items-center gap-1"><Clock size={10} /> Atribuída {rota.atribuidoEm.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span>}
                  {rota.iniciadoEm && <span className="flex items-center gap-1 text-blue-500 font-medium"><Play size={10} /> Iniciada {rota.iniciadoEm.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span>}
                  {rota.finalizadoEm && <span className="flex items-center gap-1 text-green-600 font-medium"><CheckCircle2 size={10} /> Finalizada {rota.finalizadoEm.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span>}
                  {rota.previsaoTermino && !rota.finalizadoEm && (
                    <span className={cn(
                      "flex items-center gap-1 font-medium",
                      rota.previsaoTermino < new Date() && rota.status === "EM_ANDAMENTO"
                        ? "text-red-500" : "text-gray-400"
                    )}>
                      <Clock size={10} /> Prev. término {rota.previsaoTermino.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  )}
                </div>
              )}

              {/* Alert: overdue */}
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

      {/* ── Wizard ── */}
      {showWizard && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm px-0 sm:px-4">
          <div className="w-full sm:max-w-2xl bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl flex flex-col max-h-[92vh]">
            {/* wizard header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
              <div>
                <p className="text-xs text-gray-400">Passo {wizardStep + 1} de 3</p>
                <h2 className="font-bold text-gray-900 text-lg">
                  {["Informações Básicas", "Selecionar Pedidos", "Atribuir Motorista"][wizardStep]}
                </h2>
              </div>
              <button onClick={() => setShowWizard(false)} className="p-2 rounded-xl hover:bg-gray-100">
                <X size={20} className="text-gray-400" />
              </button>
            </div>

            {/* wizard body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {wizardStep === 0 && <WizardStep1 data={form.step1} onChange={(f) => setForm((s) => ({ ...s, step1: { ...s.step1, ...f } }))} />}
              {wizardStep === 1 && (
                <WizardStep2
                  selected={form.pedidosSelecionados}
                  onToggle={(id) => setForm((s) => ({
                    ...s,
                    pedidosSelecionados: s.pedidosSelecionados.includes(id)
                      ? s.pedidosSelecionados.filter((x) => x !== id)
                      : [...s.pedidosSelecionados, id],
                  }))}
                  onSelectAll={() => setForm((s) => ({
                    ...s,
                    pedidosSelecionados: pedidosMock.map((p) => p.id),
                  }))}
                />
              )}
              {wizardStep === 2 && (
                <WizardStep3
                  selected={form.motoristaSelecionado}
                  pedidosCount={form.pedidosSelecionados.length}
                  onSelect={(id) => setForm((s) => ({ ...s, motoristaSelecionado: id }))}
                />
              )}
            </div>

            {/* wizard footer */}
            <div className="px-6 py-4 border-t border-gray-100 flex gap-3 flex-shrink-0">
              {wizardStep > 0 && (
                <button
                  onClick={() => setWizardStep((s) => s - 1)}
                  className="flex items-center gap-1.5 px-5 py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  <ChevronLeft size={16} />
                  Voltar
                </button>
              )}
              {wizardStep < 2 ? (
                <button
                  onClick={() => setWizardStep((s) => s + 1)}
                  disabled={wizardStep === 1 && form.pedidosSelecionados.length === 0}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-blue-600 text-white py-3 rounded-xl text-sm font-bold hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  Próximo
                  <ChevronRight size={16} />
                </button>
              ) : (
                <button
                  onClick={handleConfirm}
                  disabled={!form.motoristaSelecionado || submitting}
                  className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white py-3 rounded-xl text-sm font-bold hover:bg-green-700 disabled:opacity-50 transition-colors"
                >
                  {submitting ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
                  {submitting ? "Criando rota..." : "Confirmar e Atribuir"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Wizard Step 1: Informações Básicas ──────────────────────────────────────

function WizardStep1({ data, onChange }: { data: WizardStep1Interface; onChange: (f: Partial<WizardStep1Interface>) => void }) {
  return (
    <div className="space-y-4">
      <div>
        <label className="text-sm font-semibold text-gray-700 mb-1.5 block">Nome da rota</label>
        <input
          type="text"
          placeholder={`Rota ${data.cidade} ${data.zona} — ${new Date(data.data).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}`}
          value={data.nome}
          onChange={(e) => onChange({ nome: e.target.value })}
          className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-400"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-sm font-semibold text-gray-700 mb-1.5 block">Cidade <span className="text-red-500">*</span></label>
          <select value={data.cidade} onChange={(e) => onChange({ cidade: e.target.value })} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-400 bg-white">
            {CIDADES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="text-sm font-semibold text-gray-700 mb-1.5 block">Zona <span className="text-red-500">*</span></label>
          <select value={data.zona} onChange={(e) => onChange({ zona: e.target.value })} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-400 bg-white">
            {ZONAS.map((z) => <option key={z}>{z}</option>)}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-sm font-semibold text-gray-700 mb-1.5 block">Data prevista</label>
          <input type="date" value={data.data} onChange={(e) => onChange({ data: e.target.value })} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-400" />
        </div>
        <div>
          <label className="text-sm font-semibold text-gray-700 mb-1.5 block">Horário início</label>
          <input type="time" value={data.horaInicio} onChange={(e) => onChange({ horaInicio: e.target.value })} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-400" />
        </div>
      </div>
      <div>
        <label className="text-sm font-semibold text-gray-700 mb-1.5 block">Tipo</label>
        <div className="flex gap-2">
          {TIPOS_ROTA.map((t) => (
            <button
              key={t} type="button"
              onClick={() => onChange({ tipo: t })}
              className={cn(
                "flex-1 py-2.5 rounded-xl text-sm font-medium border-2 transition-colors",
                data.tipo === t ? "bg-blue-600 border-blue-600 text-white" : "bg-white border-gray-200 text-gray-600"
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="text-sm font-semibold text-gray-700 mb-1.5 block">Observações</label>
        <textarea
          rows={2}
          placeholder="Instruções especiais, restrições..."
          value={data.observacoes}
          onChange={(e) => onChange({ observacoes: e.target.value })}
          className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-400 resize-none"
        />
      </div>
    </div>
  );
}

type WizardStep1Interface = WizardState["step1"];

// ─── Wizard Step 2: Selecionar Pedidos ───────────────────────────────────────

function WizardStep2({ selected, onToggle, onSelectAll }: {
  selected: string[];
  onToggle: (id: string) => void;
  onSelectAll: () => void;
}) {
  const totalPeso = pedidosMock
    .filter((p) => selected.includes(p.id))
    .reduce((acc, p) => acc + p.peso, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{selected.length} pedidos selecionados · {totalPeso.toFixed(1)} kg</p>
        <button onClick={onSelectAll} className="text-xs text-blue-600 font-semibold hover:text-blue-700">
          Selecionar todos
        </button>
      </div>
      <div className="space-y-2">
        {pedidosMock.map((p) => {
          const isSelected = selected.includes(p.id);
          return (
            <button
              key={p.id}
              onClick={() => onToggle(p.id)}
              className={cn(
                "w-full flex items-start gap-3 p-3.5 rounded-xl border-2 text-left transition-all",
                isSelected ? "border-blue-500 bg-blue-50" : "border-gray-200 bg-white hover:border-gray-300"
              )}
            >
              <div className={cn(
                "mt-0.5 w-5 h-5 rounded-md border-2 flex-shrink-0 flex items-center justify-center",
                isSelected ? "bg-blue-600 border-blue-600" : "border-gray-300"
              )}>
                {isSelected && <Check size={12} className="text-white" strokeWidth={3} />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-gray-400">{p.num}</span>
                  <span className="text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">{p.bairro}</span>
                </div>
                <p className="text-sm font-semibold text-gray-900 mt-0.5">{p.dest}</p>
                <p className="text-xs text-gray-400 truncate">{p.end}</p>
              </div>
              <span className="text-xs text-gray-400 flex-shrink-0">{p.peso} kg</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Wizard Step 3: Atribuir Motorista ───────────────────────────────────────

function WizardStep3({ selected, pedidosCount, onSelect }: {
  selected: string | null;
  pedidosCount: number;
  onSelect: (id: string) => void;
}) {
  const tempoEstimado = pedidosCount * 15;

  return (
    <div className="space-y-4">
      <div className="bg-blue-50 rounded-xl px-4 py-3 text-sm text-blue-700">
        <p><strong>{pedidosCount} pedidos</strong> selecionados · Tempo estimado: <strong>{Math.floor(tempoEstimado / 60)}h{tempoEstimado % 60}min</strong></p>
      </div>
      <div className="space-y-3">
        {motoristasDispMock.map((m) => {
          const isSelected = selected === m.id;
          return (
            <button
              key={m.id}
              onClick={() => onSelect(m.id)}
              className={cn(
                "w-full flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all",
                isSelected ? "border-blue-500 bg-blue-50" : "border-gray-200 bg-white hover:border-gray-300"
              )}
            >
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-sm flex-shrink-0">
                {m.nome.split(" ").map((n) => n[0]).slice(0, 2).join("")}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900">{m.nome}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="flex items-center gap-1 text-xs text-gray-400">
                    <Car size={11} />
                    {m.veiculo}
                  </span>
                  <span className="text-xs font-mono text-gray-400">{m.placa}</span>
                  <span className="text-xs text-gray-400">· {m.capacidade} kg</span>
                </div>
              </div>
              <div className={cn(
                "w-5 h-5 rounded-full border-2 flex-shrink-0",
                isSelected ? "bg-blue-600 border-blue-600" : "border-gray-300"
              )}>
                {isSelected && (
                  <div className="w-full h-full flex items-center justify-center">
                    <Check size={12} className="text-white" strokeWidth={3} />
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
      {selected && (
        <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3">
          <p className="text-sm text-green-700 font-medium flex items-center gap-2">
            <UserCheck size={16} />
            Motorista selecionado. Clique em "Confirmar e Atribuir" para criar a rota.
          </p>
        </div>
      )}
    </div>
  );
}
