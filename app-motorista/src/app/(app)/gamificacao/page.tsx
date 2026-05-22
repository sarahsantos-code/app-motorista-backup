"use client";

import { useState } from "react";
import {
  Trophy, Flame, Star, Target, CheckCircle, Lock,
  TrendingUp, Package, Clock, Zap, Shield, Award,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ─── mock data ────────────────────────────────────────────────────────────────

const metaDiaria = { meta: 15, atual: 11, label: "Entregas hoje" };
const metaSemanal = { meta: 80, atual: 63, label: "Entregas esta semana" };

const streakInfo = { dias: 7, melhorStreak: 14, entregasConsecutivas: 7 };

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

const posicaoGeral = { posicao: 3, total: 28, percentil: 89 };

// ─── components ───────────────────────────────────────────────────────────────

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
        {restam > 0 && <span className="text-xs text-gray-400">Faltam {restam}</span>}
        {restam <= 0 && <span className="text-xs text-green-600 font-semibold">Meta atingida!</span>}
      </div>
    </div>
  );
}

// ─── main page ────────────────────────────────────────────────────────────────

type Tab = "metas" | "conquistas";

export default function GamificacaoPage() {
  const [tab, setTab] = useState<Tab>("metas");
  const unlocked = conquistas.filter((c) => c.unlocked).length;
  const locked = conquistas.filter((c) => !c.unlocked).length;

  return (
    <div className="min-h-full bg-gray-50 pb-24">
      <header className="bg-gradient-to-br from-blue-700 to-indigo-800 px-4 pt-12 pb-6 text-white">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
            <Trophy size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-black">Conquistas & Metas</h1>
            <p className="text-blue-200 text-sm">{unlocked} de {conquistas.length} conquistas desbloqueadas</p>
          </div>
        </div>

        {/* Streak */}
        <div className="bg-white/15 rounded-2xl p-4 flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Flame size={28} className="text-orange-300" />
            <div>
              <p className="text-2xl font-black">{streakInfo.dias}</p>
              <p className="text-xs text-blue-200">dias seguidos</p>
            </div>
          </div>
          <div className="flex-1 border-l border-white/20 pl-4 space-y-1">
            <p className="text-xs text-blue-200">Melhor streak: <span className="text-white font-bold">{streakInfo.melhorStreak} dias</span></p>
            <div className="flex gap-1">
              {Array.from({ length: 7 }).map((_, i) => (
                <div key={i} className={cn("w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold",
                  i < streakInfo.dias ? "bg-orange-400 text-white" : "bg-white/20 text-blue-300"
                )}>
                  {["S","T","Q","Q","S","S","D"][i]}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Position indicator */}
        <div className="mt-3 bg-white/10 rounded-xl px-4 py-2.5 flex items-center justify-between">
          <span className="text-sm text-blue-200">Sua posição na equipe</span>
          <div className="flex items-center gap-1.5">
            <span className="text-xl font-black text-white">#{posicaoGeral.posicao}</span>
            <span className="text-xs text-blue-300">de {posicaoGeral.total} motoristas</span>
            <span className="text-xs font-bold text-green-300 bg-green-900/40 rounded-full px-2 py-0.5">
              Top {100 - posicaoGeral.percentil}%
            </span>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex bg-white border-b border-gray-100 sticky top-0 z-10">
        {([
          { id: "metas", label: "Metas" },
          { id: "conquistas", label: `Conquistas (${unlocked}/${conquistas.length})` },
        ] as { id: Tab; label: string }[]).map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={cn(
              "flex-1 py-3.5 text-sm font-semibold border-b-2 transition-colors",
              tab === id ? "border-blue-600 text-blue-600" : "border-transparent text-gray-400"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="px-4 py-4 space-y-4">
        {tab === "metas" && (
          <>
            <MetaBar label={metaDiaria.label} atual={metaDiaria.atual} meta={metaDiaria.meta} />
            <MetaBar label={metaSemanal.label} atual={metaSemanal.atual} meta={metaSemanal.meta} />

            {/* Next achievement hint */}
            {conquistas.filter((c) => !c.unlocked && c.progresso !== undefined)[0] && (() => {
              const next = conquistas.filter((c) => !c.unlocked && c.progresso !== undefined)
                .sort((a, b) => ((b.progresso ?? 0) / (b.meta ?? 1)) - ((a.progresso ?? 0) / (a.meta ?? 1)))[0];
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

            {/* Tips */}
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

        {tab === "conquistas" && (
          <>
            {/* Unlocked */}
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Desbloqueadas ({unlocked})</p>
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

            {/* Locked */}
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Em progresso ({locked})</p>
              <div className="grid grid-cols-1 gap-3">
                {conquistas.filter((c) => !c.unlocked).map((c) => {
                  const Icon = c.icon;
                  const pct = c.meta ? Math.round(((c.progresso ?? 0) / c.meta) * 100) : 0;
                  return (
                    <div key={c.id} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-3 opacity-80">
                      <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 bg-gray-100 relative">
                        <Icon size={22} className="text-gray-300" />
                        <div className="absolute inset-0 rounded-xl flex items-center justify-center">
                          <Lock size={10} className="text-gray-400 absolute bottom-1 right-1" />
                        </div>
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
  );
}
