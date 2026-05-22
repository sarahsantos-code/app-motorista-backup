"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle, XCircle, Package, Star,
  Trophy, TrendingUp, Calendar, ChevronDown, ChevronUp, Map,
  Flame, Target, Lock, Zap, Shield, Award, Clock,
} from "lucide-react";
import { getRotas } from "@/lib/db";
import { rotasMock } from "@/lib/mock-data";
import type { Rota } from "@/types";
import { cn } from "@/lib/utils";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell,
} from "recharts";

// ─── desempenho mock data ──────────────────────────────────────────────────────

const dailyMock = [
  { dia: "Seg", entregas: 18, insucessos: 2 },
  { dia: "Ter", entregas: 22, insucessos: 1 },
  { dia: "Qua", entregas: 15, insucessos: 3 },
  { dia: "Qui", entregas: 25, insucessos: 0 },
  { dia: "Sex", entregas: 20, insucessos: 2 },
  { dia: "Sáb", entregas: 12, insucessos: 1 },
  { dia: "Dom", entregas: 7, insucessos: 0 },
];

const minhaPosicao = { posicao: 3, total: 28, percentil: 89, sla: 94.5, entregas: 198 };

function getMesLabel(offset: number): string {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - offset);
  const mes = d.toLocaleDateString("pt-BR", { month: "long" });
  return `${mes.charAt(0).toUpperCase() + mes.slice(1)}/${d.getFullYear()}`;
}

const historicoMensal = [
  { mes: getMesLabel(0), entregas: 119, insucessos: 8, sla: "93.7%" },
  { mes: getMesLabel(1), entregas: 167, insucessos: 9, sla: "94.9%" },
  { mes: getMesLabel(2), entregas: 148, insucessos: 11, sla: "93.1%" },
];

// ─── conquistas mock data ──────────────────────────────────────────────────────

const metaDiaria = { meta: 15, atual: 11, label: "Entregas hoje" };
const metaSemanal = { meta: 80, atual: 63, label: "Entregas esta semana" };
const streakInfo = { dias: 7, melhorStreak: 14 };
const posicaoGeral = { posicao: 3, total: 28, percentil: 89 };

interface Conquista {
  id: string;
  titulo: string;
  descricao: string;
  icon: React.ElementType;
  color: string;
  unlocked: boolean;
  progresso?: number;
  meta?: number;
  unlockedEm?: string;
}

const conquistas: Conquista[] = [
  { id: "c1", titulo: "Primeira Entrega", descricao: "Realize sua primeira entrega", icon: Package, color: "text-blue-500 bg-blue-50", unlocked: true, unlockedEm: "01/03/2025" },
  { id: "c2", titulo: "Pontualidade", descricao: "Entregue 10 pedidos dentro do prazo", icon: Clock, color: "text-green-500 bg-green-50", unlocked: true, unlockedEm: "15/03/2025" },
  { id: "c3", titulo: "Velocista", descricao: "Complete 5 rotas em menos de 4h", icon: Zap, color: "text-yellow-500 bg-yellow-50", unlocked: true, unlockedEm: "22/03/2025" },
  { id: "c4", titulo: "Centena", descricao: "100 entregas realizadas", icon: Trophy, color: "text-purple-500 bg-purple-50", unlocked: true, unlockedEm: "10/04/2025" },
  { id: "c5", titulo: "Semana Perfeita", descricao: "Entregue todos os dias da semana sem falta", icon: Star, color: "text-amber-500 bg-amber-50", unlocked: true, unlockedEm: "05/05/2025" },
  { id: "c6", titulo: "Zero Ocorrências", descricao: "30 dias sem ocorrências", icon: Shield, color: "text-teal-500 bg-teal-50", unlocked: false, progresso: 7, meta: 30 },
  { id: "c7", titulo: "Tricentena", descricao: "300 entregas realizadas", icon: Award, color: "text-indigo-500 bg-indigo-50", unlocked: false, progresso: 245, meta: 300 },
  { id: "c8", titulo: "Streak 14", descricao: "14 dias consecutivos de entregas", icon: Flame, color: "text-red-500 bg-red-50", unlocked: false, progresso: 7, meta: 14 },
  { id: "c9", titulo: "Mestre das Rotas", descricao: "Conclua 50 rotas completas", icon: TrendingUp, color: "text-cyan-500 bg-cyan-50", unlocked: false, progresso: 31, meta: 50 },
];

// ─── sub-components ────────────────────────────────────────────────────────────

function MetaBar({ label, atual, meta }: { label: string; atual: number; meta: number }) {
  const pct = Math.min(100, Math.round((atual / meta) * 100));
  const restam = meta - atual;
  return (
    <div className="bg-white rounded-2xl p-4 border border-gray-100">
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm font-bold text-gray-700">{label}</p>
        <span className="text-xs font-bold text-blue-600">{atual}/{meta}</span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
        <div
          className={cn("h-3 rounded-full transition-all", pct >= 100 ? "bg-green-500" : pct >= 70 ? "bg-blue-500" : "bg-amber-400")}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="flex justify-between mt-1.5">
        <span className="text-xs text-gray-400">{pct}% concluído</span>
        {restam > 0
          ? <span className="text-xs text-gray-400">Faltam {restam}</span>
          : <span className="text-xs text-green-600 font-semibold">Meta atingida!</span>}
      </div>
    </div>
  );
}

function SectionTitle({ label }: { label: string }) {
  return <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{label}</p>;
}

function StatCard({ icon, label, value, bg }: {
  icon: React.ReactNode; label: string; value: string | number; bg: string;
}) {
  return (
    <div className="bg-white rounded-2xl p-4 border border-gray-100">
      <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mb-2`}>{icon}</div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-xs text-gray-500 mt-0.5">{label}</p>
    </div>
  );
}

// ─── main page ────────────────────────────────────────────────────────────────

type MainTab = "desempenho" | "conquistas";
type ConquTab = "metas" | "conquistas";

export default function DashboardPage() {
  const [rotas, setRotas] = useState<Rota[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedMes, setExpandedMes] = useState<string | null>(null);
  const [tab, setTab] = useState<MainTab>("desempenho");
  const [conquTab, setConquTab] = useState<ConquTab>("metas");

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/motorista/rotas");
        if (res.ok) setRotas(await res.json());
        else throw new Error();
      } catch {
        const cached = await getRotas();
        setRotas(cached.length > 0 ? cached : rotasMock);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const allPedidos = rotas.flatMap((r) => r.pedidos);
  const entreguesHoje = allPedidos.filter((p) => p.status === "ENTREGUE").length;
  const insucessosHoje = allPedidos.filter((p) => p.status === "INSUCESSO").length;
  const pendentesHoje = allPedidos.filter((p) => p.status === "PENDENTE").length;
  const slaHoje = entreguesHoje + insucessosHoje > 0
    ? Math.round((entreguesHoje / (entreguesHoje + insucessosHoje)) * 100)
    : 100;
  const totalSemana = dailyMock.reduce((a, d) => a + d.entregas + d.insucessos, 0);
  const entreguesSemana = dailyMock.reduce((a, d) => a + d.entregas, 0);
  const insucessosSemana = dailyMock.reduce((a, d) => a + d.insucessos, 0);
  const slaSemana = totalSemana > 0 ? Math.round((entreguesSemana / totalSemana) * 100) : 0;

  const unlockedCount = conquistas.filter((c) => c.unlocked).length;
  const lockedCount = conquistas.filter((c) => !c.unlocked).length;

  return (
    <div className="min-h-full bg-gray-50">
      <header className="bg-blue-700 text-white px-4 pt-12 pb-4">
        <h1 className="text-xl font-bold">Início</h1>
      </header>

      {/* Main tab switcher — stays sticky at top when scrolling */}
      <div className="flex bg-white border-b border-gray-100 sticky top-0 z-10">
        {(["desempenho", "conquistas"] as MainTab[]).map((id) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={cn(
              "flex-1 py-3.5 text-sm font-semibold border-b-2 transition-colors capitalize",
              tab === id ? "border-blue-600 text-blue-600" : "border-transparent text-gray-400"
            )}
          >
            {id === "desempenho" ? "Desempenho" : "Conquistas"}
          </button>
        ))}
      </div>

      {/* ── DESEMPENHO TAB ── */}
      {tab === "desempenho" && (
        <div className="px-4 py-4 space-y-4 pb-8">
          <SectionTitle label="Hoje" />
          <div className="grid grid-cols-2 gap-3">
            <StatCard icon={<CheckCircle size={22} className="text-green-500" />} label="Entregues" value={entreguesHoje} bg="bg-green-50" />
            <StatCard icon={<XCircle size={22} className="text-red-500" />} label="Insucessos" value={insucessosHoje} bg="bg-red-50" />
            <StatCard icon={<Package size={22} className="text-blue-500" />} label="Pendentes" value={pendentesHoje} bg="bg-blue-50" />
            <StatCard icon={<Star size={22} className="text-yellow-500" />} label="SLA" value={`${slaHoje}%`} bg="bg-yellow-50" />
          </div>

          <SectionTitle label="Esta semana" />
          <div className="grid grid-cols-2 gap-3">
            <StatCard icon={<Package size={22} className="text-blue-500" />} label="Total" value={totalSemana} bg="bg-blue-50" />
            <StatCard icon={<CheckCircle size={22} className="text-green-500" />} label="Entregues" value={entreguesSemana} bg="bg-green-50" />
            <StatCard icon={<XCircle size={22} className="text-red-500" />} label="Insucessos" value={insucessosSemana} bg="bg-red-50" />
            <StatCard icon={<Star size={22} className="text-yellow-500" />} label="SLA" value={`${slaSemana}%`} bg="bg-yellow-50" />
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="flex items-center gap-2 px-4 pt-4 pb-2">
              <TrendingUp size={18} className="text-blue-600" />
              <h2 className="font-bold text-gray-900 text-sm">Entregas por dia</h2>
            </div>
            <div className="px-2 pb-3">
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={dailyMock} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                  <XAxis dataKey="dia" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="entregas" name="Entregues" fill="#22c55e" radius={[3, 3, 0, 0]}>
                    {dailyMock.map((_, i) => (
                      <Cell key={i} fill={i === (new Date().getDay() + 6) % 7 ? "#16a34a" : "#86efac"} />
                    ))}
                  </Bar>
                  <Bar dataKey="insucessos" name="Insucessos" fill="#fca5a5" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="flex items-center gap-2 px-4 pt-4 pb-3">
              <Trophy size={18} className="text-yellow-500" />
              <h2 className="font-bold text-gray-900 text-sm">Sua posição no mês</h2>
            </div>
            <div className="px-4 pb-4 flex items-center gap-4">
              <div className="w-16 h-16 bg-yellow-50 rounded-2xl flex flex-col items-center justify-center border-2 border-yellow-200 flex-shrink-0">
                <span className="text-2xl font-black text-yellow-600">#{minhaPosicao.posicao}</span>
                <span className="text-[9px] text-yellow-500 font-semibold">lugar</span>
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-400 mb-1">de {minhaPosicao.total} entregadores</p>
                <div className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${minhaPosicao.percentil >= 80 ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                  {minhaPosicao.percentil >= 80 ? "📈" : "📊"} Top {100 - minhaPosicao.percentil}% da região
                </div>
                <p className="text-xs text-gray-400 mt-1.5">{minhaPosicao.entregas} entregas · SLA {minhaPosicao.sla}%</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="flex items-center gap-2 px-4 pt-4 pb-3">
              <Map size={18} className="text-blue-600" />
              <h2 className="font-bold text-gray-900 text-sm">Abrir rota no app</h2>
            </div>
            <div className="grid grid-cols-2 gap-2 px-4 pb-4">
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

          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="flex items-center gap-2 px-4 pt-4 pb-3">
              <Calendar size={18} className="text-purple-600" />
              <h2 className="font-bold text-gray-900 text-sm">Histórico mensal</h2>
            </div>
            <div className="divide-y divide-gray-50">
              {historicoMensal.map((m) => (
                <div key={m.mes}>
                  <button
                    className="w-full flex items-center justify-between px-4 py-3 active:bg-gray-50"
                    onClick={() => setExpandedMes(expandedMes === m.mes ? null : m.mes)}
                  >
                    <span className="text-sm font-semibold text-gray-800">{m.mes}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-green-600">{m.sla} SLA</span>
                      {expandedMes === m.mes
                        ? <ChevronUp size={14} className="text-gray-400" />
                        : <ChevronDown size={14} className="text-gray-400" />}
                    </div>
                  </button>
                  {expandedMes === m.mes && (
                    <div className="px-4 pb-4 grid grid-cols-2 gap-2">
                      <div className="bg-gray-50 rounded-xl p-2.5 text-center">
                        <p className="text-base font-black text-gray-900">{m.entregas}</p>
                        <p className="text-xs text-gray-400">entregas</p>
                      </div>
                      <div className="bg-gray-50 rounded-xl p-2.5 text-center">
                        <p className="text-base font-black text-red-500">{m.insucessos}</p>
                        <p className="text-xs text-gray-400">insucessos</p>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── CONQUISTAS TAB ── */}
      {tab === "conquistas" && (
        <div className="pb-24">
          {/* Streak + Position hero */}
          <div className="bg-gradient-to-br from-blue-700 to-indigo-800 px-4 pt-4 pb-5 text-white">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-white/20 rounded-2xl flex items-center justify-center">
                <Trophy size={20} className="text-white" />
              </div>
              <p className="text-sm font-black">{unlockedCount} de {conquistas.length} conquistas desbloqueadas</p>
            </div>

            <div className="bg-white/15 rounded-2xl p-3 flex items-center gap-4 mb-2">
              <div className="flex items-center gap-2">
                <Flame size={24} className="text-orange-300" />
                <div>
                  <p className="text-xl font-black">{streakInfo.dias}</p>
                  <p className="text-xs text-blue-200">dias seguidos</p>
                </div>
              </div>
              <div className="flex-1 border-l border-white/20 pl-4 space-y-1">
                <p className="text-xs text-blue-200">Melhor: <span className="text-white font-bold">{streakInfo.melhorStreak} dias</span></p>
                <div className="flex gap-1">
                  {Array.from({ length: 7 }).map((_, i) => (
                    <div key={i} className={cn("w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold",
                      i < streakInfo.dias ? "bg-orange-400 text-white" : "bg-white/20 text-blue-300"
                    )}>
                      {["S","T","Q","Q","S","S","D"][i]}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white/10 rounded-xl px-3 py-2 flex items-center justify-between">
              <span className="text-xs text-blue-200">Posição na equipe</span>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-black text-white">#{posicaoGeral.posicao}</span>
                <span className="text-xs text-blue-300">de {posicaoGeral.total} motoristas</span>
                <span className="text-xs font-bold text-green-300 bg-green-900/40 rounded-full px-2 py-0.5">
                  Top {100 - posicaoGeral.percentil}%
                </span>
              </div>
            </div>
          </div>

          {/* Inner tabs: Metas | Conquistas — sticks below main tab bar */}
          <div className="flex bg-white border-b border-gray-100 sticky top-[49px] z-10">
            {([
              { id: "metas" as ConquTab, label: "Metas" },
              { id: "conquistas" as ConquTab, label: `Conquistas (${unlockedCount}/${conquistas.length})` },
            ]).map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setConquTab(id)}
                className={cn(
                  "flex-1 py-3 text-sm font-semibold border-b-2 transition-colors",
                  conquTab === id ? "border-blue-600 text-blue-600" : "border-transparent text-gray-400"
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="px-4 py-4 space-y-4">
            {conquTab === "metas" && (
              <>
                <MetaBar label={metaDiaria.label} atual={metaDiaria.atual} meta={metaDiaria.meta} />
                <MetaBar label={metaSemanal.label} atual={metaSemanal.atual} meta={metaSemanal.meta} />

                {/* Next achievement closest to completion */}
                {(() => {
                  const candidates = conquistas.filter((c) => !c.unlocked && c.progresso !== undefined);
                  if (!candidates.length) return null;
                  const next = candidates.sort(
                    (a, b) => ((b.progresso ?? 0) / (b.meta ?? 1)) - ((a.progresso ?? 0) / (a.meta ?? 1))
                  )[0];
                  const Icon = next.icon;
                  const pct = Math.round(((next.progresso ?? 0) / (next.meta ?? 1)) * 100);
                  return (
                    <div className="bg-white rounded-2xl border border-amber-200 p-4">
                      <p className="text-xs font-bold text-amber-600 uppercase tracking-wider mb-3">Próxima conquista</p>
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${next.color}`}>
                          <Icon size={20} />
                        </div>
                        <div className="flex-1">
                          <p className="font-bold text-gray-900 text-sm">{next.titulo}</p>
                          <p className="text-xs text-gray-400">{next.descricao}</p>
                          <div className="mt-2 w-full bg-gray-100 rounded-full h-2">
                            <div className="h-2 rounded-full bg-amber-400" style={{ width: `${pct}%` }} />
                          </div>
                          <p className="text-xs text-gray-400 mt-1">{next.progresso}/{next.meta} — {pct}%</p>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                <div className="bg-blue-50 rounded-2xl p-4 border border-blue-100">
                  <p className="text-xs font-bold text-blue-700 mb-2 flex items-center gap-1.5">
                    <Target size={13} /> Dicas para avançar
                  </p>
                  <ul className="space-y-1.5 text-xs text-blue-600">
                    <li>• Entregue mais {metaDiaria.meta - metaDiaria.atual} pedidos hoje para atingir sua meta diária</li>
                    <li>• Continue seu streak de {streakInfo.dias} dias entregando amanhã</li>
                    <li>• Mantenha zero ocorrências para desbloquear "Zero Ocorrências"</li>
                  </ul>
                </div>
              </>
            )}

            {conquTab === "conquistas" && (
              <>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Desbloqueadas ({unlockedCount})</p>
                  <div className="grid grid-cols-1 gap-3">
                    {conquistas.filter((c) => c.unlocked).map((c) => {
                      const Icon = c.icon;
                      return (
                        <div key={c.id} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-3">
                          <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${c.color}`}>
                            <Icon size={22} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="font-bold text-gray-900 text-sm">{c.titulo}</p>
                              <CheckCircle size={13} className="text-green-500 flex-shrink-0" />
                            </div>
                            <p className="text-xs text-gray-400 truncate">{c.descricao}</p>
                          </div>
                          {c.unlockedEm && <p className="text-[10px] text-gray-300 flex-shrink-0">{c.unlockedEm}</p>}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Em progresso ({lockedCount})</p>
                  <div className="grid grid-cols-1 gap-3">
                    {conquistas.filter((c) => !c.unlocked).map((c) => {
                      const Icon = c.icon;
                      const pct = c.meta ? Math.round(((c.progresso ?? 0) / c.meta) * 100) : 0;
                      return (
                        <div key={c.id} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-3 opacity-80">
                          <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 bg-gray-100 relative">
                            <Icon size={22} className="text-gray-300" />
                            <Lock size={10} className="text-gray-400 absolute bottom-1 right-1" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-gray-500 text-sm">{c.titulo}</p>
                            <p className="text-xs text-gray-400 truncate">{c.descricao}</p>
                            {c.meta && (
                              <>
                                <div className="mt-1.5 w-full bg-gray-100 rounded-full h-1.5">
                                  <div className="h-1.5 rounded-full bg-blue-400" style={{ width: `${pct}%` }} />
                                </div>
                                <p className="text-[10px] text-gray-400 mt-0.5">{c.progresso}/{c.meta}</p>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
