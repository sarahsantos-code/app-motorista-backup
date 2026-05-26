"use client";

import {
  Package, CheckCircle, AlertTriangle, Truck,
  TrendingUp, Clock, Activity, Users, Zap,
  TrendingDown, ShieldAlert,
} from "lucide-react";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

// ─── mock data ────────────────────────────────────────────────────────────────


const atividades = [
  { texto: "Entrega PED-002 confirmada",    sub: "Paulo Santos · Rio de Janeiro",        tempo: "há 3 min",  cor: "bg-green-500"  },
  { texto: "Ocorrência aberta em PED-004",  sub: "Roberto Ferreira · Curitiba",          tempo: "há 11 min", cor: "bg-orange-500" },
  { texto: "Nova rota atribuída",           sub: "Marcos Oliveira · 18 pedidos",         tempo: "há 25 min", cor: "bg-blue-500"   },
  { texto: "NF enviada por Paulo Santos",   sub: "Aguardando revisão",                   tempo: "há 1h",     cor: "bg-purple-500" },
  { texto: "SLA abaixo da meta",            sub: "Roberto Ferreira · 91.8%",             tempo: "há 2h",     cor: "bg-red-500"    },
];

// ─── SLA section ──────────────────────────────────────────────────────────────

const slaAlertas = [
  { motorista: "Marcos Oliveira",  sla: 90.6, meta: 95, ocorrencias: 12, atrasados: 4, tendencia: "down" as const },
  { motorista: "Roberto Ferreira", sla: 91.8, meta: 95, ocorrencias: 9,  atrasados: 3, tendencia: "down" as const },
];

const slaTabela = [
  { motorista: "Paulo Santos",     initials: "PS", sla: 96.6, entregues: 198, total: 205, ocorrencias: 2,  tendencia: "up"   as const },
  { motorista: "Thiago Ramos",     initials: "TR", sla: 96.7, entregues: 87,  total: 90,  ocorrencias: 1,  tendencia: "up"   as const },
  { motorista: "Roberto Ferreira", initials: "RF", sla: 91.8, entregues: 312, total: 340, ocorrencias: 9,  tendencia: "down" as const },
  { motorista: "Marcos Oliveira",  initials: "MO", sla: 90.6, entregues: 145, total: 160, ocorrencias: 12, tendencia: "down" as const },
  { motorista: "Ana Costa",        initials: "AC", sla: 76.0, entregues: 58,  total: 76,  ocorrencias: 21, tendencia: "down" as const },
];

function SlaSection() {
  return (
    <div className="space-y-5">
      {/* Alertas */}
      {slaAlertas.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <ShieldAlert size={16} className="text-red-600" />
            <p className="text-sm font-bold text-red-700">{slaAlertas.length} motorista(s) abaixo da meta de SLA (95%)</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {slaAlertas.map((a) => (
              <div key={a.motorista} className="bg-white border border-red-100 rounded-lg px-4 py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-gray-900">{a.motorista}</p>
                  <p className="text-xs text-gray-500">{a.ocorrencias} ocorrências · {a.atrasados} atrasos</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-black text-red-600">{a.sla.toFixed(1)}%</p>
                  <p className="text-[10px] text-red-400">meta: {a.meta}%</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tabela SLA */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>DSR Motorista — Hoje</CardTitle>
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <span className="flex items-center gap-1"><TrendingUp size={12} className="text-green-500" /> Melhora</span>
            <span className="flex items-center gap-1 ml-2"><TrendingDown size={12} className="text-red-400" /> Queda</span>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs text-gray-400 uppercase tracking-wider">
              <tr>
                {["Motorista", "SLA%", "Entregas", "Ocorrências", "Progresso", "Tendência"].map((h) => (
                  <th key={h} className="px-5 py-2.5 text-left font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {slaTabela.map((m) => {
                const isOk   = m.sla >= 95;
                const isWarn = m.sla >= 90 && m.sla < 95;
                const color  = isOk ? "text-green-600" : isWarn ? "text-amber-500" : "text-red-600";
                const barColor = isOk ? "bg-green-500" : isWarn ? "bg-amber-400" : "bg-red-500";
                return (
                  <tr key={m.motorista} className="hover:bg-gray-50/60">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className={cn("w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0",
                          isOk ? "bg-green-100 text-green-700" : isWarn ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"
                        )}>
                          {m.initials}
                        </div>
                        <span className="font-medium text-gray-800">{m.motorista}</span>
                      </div>
                    </td>
                    <td className={`px-5 py-3 font-black text-base ${color}`}>{m.sla.toFixed(1)}%</td>
                    <td className="px-5 py-3 text-gray-600">{m.entregues}/{m.total}</td>
                    <td className="px-5 py-3">
                      <span className={cn("text-xs font-bold px-2 py-0.5 rounded-full", m.ocorrencias > 10 ? "bg-red-100 text-red-700" : m.ocorrencias > 4 ? "bg-amber-100 text-amber-700" : "bg-gray-100 text-gray-600")}>
                        {m.ocorrencias}
                      </span>
                    </td>
                    <td className="px-5 py-3 w-32">
                      <div className="w-full bg-gray-100 rounded-full h-1.5">
                        <div className={`h-1.5 rounded-full ${barColor}`} style={{ width: `${m.sla}%` }} />
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      {m.tendencia === "up"
                        ? <span className="flex items-center gap-1 text-xs text-green-600 font-semibold"><TrendingUp size={13} /> Melhora</span>
                        : <span className="flex items-center gap-1 text-xs text-red-500 font-semibold"><TrendingDown size={13} /> Queda</span>
                      }
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* SLA meta summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <p className="text-2xl font-black text-green-600">
            {slaTabela.filter((m) => m.sla >= 95).length}
          </p>
          <p className="text-xs text-gray-500 mt-0.5">Dentro da meta ≥95%</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <p className="text-2xl font-black text-amber-500">
            {slaTabela.filter((m) => m.sla >= 90 && m.sla < 95).length}
          </p>
          <p className="text-xs text-gray-500 mt-0.5">Atenção 90–94%</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <p className="text-2xl font-black text-red-600">
            {slaTabela.filter((m) => m.sla < 90).length}
          </p>
          <p className="text-xs text-gray-500 mt-0.5">Crítico &lt;90%</p>
        </div>
      </div>
    </div>
  );
}

// ─── main page ────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const hoje = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
  const hojeCapitalized = hoje.charAt(0).toUpperCase() + hoje.slice(1);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-gray-900">Visão Geral</h1>
          <p className="text-xs text-gray-400 mt-0.5">{hojeCapitalized}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-green-50 border border-green-200 rounded-full px-3 py-1">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-xs font-semibold text-green-700">Sistema operacional</span>
          </div>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <StatCard title="Pedidos Hoje"        value="142"   subtitle="Total do dia"        icon={Package}       trend={{ value: 8,   positive: true  }} color="blue"   />
        <StatCard title="Entregues no Prazo"  value="94,2%" subtitle="SLA acumulado"       icon={CheckCircle}   trend={{ value: 1.3, positive: true  }} color="green"  />
        <StatCard title="Ocorrências Abertas" value="17"    subtitle="Requer atenção"      icon={AlertTriangle} trend={{ value: 4,   positive: false }} color="red"    />
        <StatCard title="Em Trânsito"         value="389"   subtitle="Aguardando entrega"  icon={Truck}                                                  color="purple" />
      </div>

      {/* Secondary stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3 flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
            <Users size={16} className="text-blue-600" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-medium">Motoristas ativos</p>
            <p className="text-lg font-black text-gray-900">4 <span className="text-sm text-gray-400 font-normal">de 5</span></p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3 flex items-center gap-3">
          <div className="w-9 h-9 bg-amber-50 rounded-xl flex items-center justify-center flex-shrink-0">
            <Clock size={16} className="text-amber-600" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-medium">Prazo médio entrega</p>
            <p className="text-lg font-black text-gray-900">2,8 <span className="text-sm text-gray-400 font-normal">dias úteis</span></p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3 flex items-center gap-3">
          <div className="w-9 h-9 bg-green-50 rounded-xl flex items-center justify-center flex-shrink-0">
            <Zap size={16} className="text-green-600" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-medium">Ticket médio</p>
            <p className="text-lg font-black text-gray-900">R$ 18,40</p>
          </div>
        </div>
      </div>

      {/* Atividade Recente */}
      <Card>
          <CardHeader className="flex flex-row items-center justify-between py-3">
            <CardTitle>Atividade Recente</CardTitle>
            <Activity size={14} className="text-gray-300" />
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-gray-50">
              {atividades.map((a, i) => (
                <div key={i} className="px-4 py-2.5 flex items-start gap-2.5">
                  <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${a.cor}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-800 leading-tight">{a.texto}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">{a.sub}</p>
                  </div>
                  <span className="text-[10px] text-gray-300 flex-shrink-0 mt-0.5">{a.tempo}</span>
                </div>
              ))}
            </div>
          </CardContent>
      </Card>

      {/* Torre de Controle SLA divider */}
      <div className="flex items-center gap-3 my-2">
        <div className="flex-1 h-px bg-gray-200" />
        <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-900 text-white rounded-lg">
          <ShieldAlert size={13} />
          <span className="text-xs font-bold tracking-wide">Torre de Controle SLA</span>
        </div>
        <div className="flex-1 h-px bg-gray-200" />
      </div>

      {/* Torre de Controle SLA */}
      <SlaSection />
    </div>
  );
}
