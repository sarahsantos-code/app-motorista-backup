"use client";

import { useState } from "react";
import {
  AlertTriangle, CheckCircle, Clock, TrendingDown, TrendingUp,
  ChevronDown, ChevronUp, Camera, XCircle,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { StatCard } from "@/components/ui/StatCard";
import { cn } from "@/lib/utils";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer,
} from "recharts";

const motoristasSLA = [
  { nome: "Roberto Ferreira", meta: 95, atual: 91.8, pedidosAtraso: 28, tendencia: "down" },
  { nome: "Paulo Santos", meta: 95, atual: 96.6, pedidosAtraso: 7, tendencia: "up" },
  { nome: "Marcos Oliveira", meta: 95, atual: 90.6, pedidosAtraso: 15, tendencia: "down" },
  { nome: "Thiago Ramos", meta: 95, atual: 96.7, pedidosAtraso: 3, tendencia: "up" },
];

const alertasSLA = [
  {
    id: "1", tipo: "ATRASO_CRITICO", motorista: "Roberto Ferreira",
    descricao: "28 pedidos com mais de 2 dias de atraso",
    pedidos: ["PED-2025-031", "PED-2025-032", "PED-2025-033"], criticidade: "ALTA",
  },
  {
    id: "2", tipo: "SLA_ABAIXO_META", motorista: "Marcos Oliveira",
    descricao: "SLA de 90,6% — abaixo da meta de 95%", pedidos: [], criticidade: "MEDIA",
  },
  {
    id: "3", tipo: "OCORRENCIA_NAO_RESOLVIDA", motorista: "Roberto Ferreira",
    descricao: "12 ocorrências abertas há mais de 48h",
    pedidos: ["PED-2025-004", "PED-2025-018"], criticidade: "MEDIA",
  },
  {
    id: "4", tipo: "ENTREGA_EXPIRADA", motorista: "Roberto Ferreira",
    descricao: "5 pedidos com prazo vencido há mais de 5 dias",
    pedidos: ["PED-2025-021"], criticidade: "ALTA",
  },
];

const criticidadeColors: Record<string, string> = {
  ALTA: "bg-red-100 text-red-700",
  MEDIA: "bg-yellow-100 text-yellow-700",
  BAIXA: "bg-blue-100 text-blue-700",
};

const insucesosChart = [
  { nome: "Roberto F.", ausente: 6, recusado: 3, endereco: 2, outros: 1 },
  { nome: "Marcos O.", ausente: 4, recusado: 2, endereco: 1, outros: 1 },
  { nome: "Paulo S.", ausente: 2, recusado: 1, endereco: 0, outros: 0 },
  { nome: "Thiago R.", ausente: 2, recusado: 0, endereco: 0, outros: 0 },
];

const rankingInsucessos = [
  { nome: "Roberto Ferreira", total: 12, variacao: +3 },
  { nome: "Marcos Oliveira", total: 8, variacao: -1 },
  { nome: "Paulo Santos", total: 3, variacao: 0 },
  { nome: "Thiago Ramos", total: 2, variacao: -2 },
];

const historicoInsucessos = [
  {
    id: "hi1", data: "10/05/2026", motorista: "Roberto Ferreira",
    pedido: "PED-2026-031", destinatario: "Carlos Mendes",
    motivo: "Ausente", temFoto: true,
    obs: "Destinatário não atendeu a campainha por 3x",
  },
  {
    id: "hi2", data: "10/05/2026", motorista: "Roberto Ferreira",
    pedido: "PED-2026-032", destinatario: "Ana Lima",
    motivo: "Recusado", temFoto: true,
    obs: "Cliente recusou recebimento alegando produto errado",
  },
  {
    id: "hi3", data: "09/05/2026", motorista: "Marcos Oliveira",
    pedido: "PED-2026-021", destinatario: "João Gomes",
    motivo: "Endereço incorreto", temFoto: false,
    obs: "Número do imóvel não encontrado na rua informada",
  },
  {
    id: "hi4", data: "09/05/2026", motorista: "Paulo Santos",
    pedido: "PED-2026-015", destinatario: "Fernanda Costa",
    motivo: "Ausente", temFoto: true,
    obs: "Portão fechado, sem resposta no interfone",
  },
  {
    id: "hi5", data: "08/05/2026", motorista: "Marcos Oliveira",
    pedido: "PED-2026-009", destinatario: "Ricardo Souza",
    motivo: "Ausente", temFoto: true,
    obs: "Tentativas realizadas às 9h e 11h sem sucesso",
  },
];

export default function SLAPage() {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const totalAlertas = alertasSLA.length;
  const alertasAltos = alertasSLA.filter((a) => a.criticidade === "ALTA").length;
  const mediaGlobalSLA =
    motoristasSLA.reduce((acc, t) => acc + t.atual, 0) / motoristasSLA.length;
  const totalInsucessos = rankingInsucessos.reduce((a, r) => a + r.total, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Torre de Controle SLA</h1>
        <p className="text-sm text-gray-500 mt-1">
          Monitoramento de níveis de serviço, alertas críticos e análise de insucessos
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <StatCard
          title="SLA Global"
          value={`${mediaGlobalSLA.toFixed(1)}%`}
          subtitle="Média de todos os motoristas"
          icon={CheckCircle}
          color={mediaGlobalSLA >= 95 ? "green" : mediaGlobalSLA >= 90 ? "yellow" : "red"}
        />
        <StatCard
          title="Alertas Ativos"
          value={totalAlertas}
          subtitle={`${alertasAltos} de alta criticidade`}
          icon={AlertTriangle}
          color="red"
        />
        <StatCard
          title="Pedidos em Atraso"
          value={motoristasSLA.reduce((acc, t) => acc + t.pedidosAtraso, 0)}
          subtitle="Total na rede"
          icon={Clock}
          color="yellow"
        />
        <StatCard
          title="Motoristas Abaixo da Meta"
          value={motoristasSLA.filter((t) => t.atual < t.meta).length}
          subtitle={`de ${motoristasSLA.length} ativas`}
          icon={TrendingDown}
          color={motoristasSLA.filter((t) => t.atual < t.meta).length > 0 ? "red" : "green"}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>SLA por Motorista</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {motoristasSLA.map((t) => {
              const abaixoDaMeta = t.atual < t.meta;
              return (
                <div key={t.nome}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900">{t.nome}</span>
                      {t.tendencia === "up" ? (
                        <TrendingUp size={14} className="text-green-500" />
                      ) : (
                        <TrendingDown size={14} className="text-red-500" />
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400">meta: {t.meta}%</span>
                      <span className={cn("font-bold text-sm", abaixoDaMeta ? "text-red-600" : "text-green-600")}>
                        {t.atual.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                  <div className="relative w-full bg-gray-100 rounded-full h-3">
                    <div
                      className={cn("h-3 rounded-full transition-all", abaixoDaMeta ? "bg-red-500" : "bg-green-500")}
                      style={{ width: `${Math.min(t.atual, 100)}%` }}
                    />
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-blue-500"
                      style={{ left: `${t.meta}%` }}
                      title={`Meta: ${t.meta}%`}
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-1">{t.pedidosAtraso} pedidos em atraso</p>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Alertas da Torre de Controle</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {alertasSLA.map((alerta) => (
              <div
                key={alerta.id}
                className={cn(
                  "rounded-lg p-4 border",
                  alerta.criticidade === "ALTA" ? "bg-red-50 border-red-200" : "bg-yellow-50 border-yellow-200"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2">
                    <AlertTriangle
                      size={16}
                      className={alerta.criticidade === "ALTA" ? "text-red-500 mt-0.5" : "text-yellow-500 mt-0.5"}
                    />
                    <div>
                      <p className="text-sm font-medium text-gray-900">{alerta.motorista}</p>
                      <p className="text-xs text-gray-600 mt-0.5">{alerta.descricao}</p>
                      {alerta.pedidos.length > 0 && (
                        <p className="text-xs text-gray-400 mt-1 font-mono">
                          {alerta.pedidos.join(", ")}{alerta.pedidos.length < 3 ? "" : " e outros..."}
                        </p>
                      )}
                    </div>
                  </div>
                  <Badge className={criticidadeColors[alerta.criticidade]}>{alerta.criticidade}</Badge>
                </div>
                <div className="mt-3 flex gap-2">
                  <button className="text-xs text-white bg-gray-700 rounded px-2.5 py-1 hover:bg-gray-900 transition-colors">
                    Ver pedidos
                  </button>
                  <button className="text-xs text-gray-600 border border-gray-300 rounded px-2.5 py-1 hover:bg-white transition-colors">
                    Escalar
                  </button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* ── Análise de Insucessos ──────────────────────────────── */}
      <div>
        <h2 className="text-lg font-bold text-gray-900 mb-1">Análise de Insucessos</h2>
        <p className="text-sm text-gray-500 mb-4">Distribuição de motivos e ranking por motorista</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Distribuição por Motivo</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={insucesosChart} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <XAxis dataKey="nome" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="ausente" name="Ausente" stackId="a" fill="#f59e0b" radius={[0, 0, 0, 0]} />
                <Bar dataKey="recusado" name="Recusado" stackId="a" fill="#ef4444" />
                <Bar dataKey="endereco" name="Endereço" stackId="a" fill="#8b5cf6" />
                <Bar dataKey="outros" name="Outros" stackId="a" fill="#6b7280" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-3 flex items-center justify-between text-sm">
              <span className="text-gray-500">Total no período</span>
              <span className="font-bold text-gray-900">{totalInsucessos} insucessos</span>
            </div>
          </CardContent>
        </Card>

        {/* Ranking */}
        <Card>
          <CardHeader>
            <CardTitle>Ranking de Insucessos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {rankingInsucessos.map((m, i) => (
              <div key={m.nome} className="flex items-center gap-3">
                <div className={cn(
                  "w-7 h-7 rounded-full flex items-center justify-center text-xs font-black text-white flex-shrink-0",
                  i === 0 ? "bg-red-500" : i === 1 ? "bg-orange-400" : "bg-gray-400"
                )}>
                  {i + 1}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{m.nome}</p>
                  <div className="w-full bg-gray-100 rounded-full h-1.5 mt-1">
                    <div
                      className="h-1.5 bg-red-400 rounded-full"
                      style={{ width: `${(m.total / rankingInsucessos[0].total) * 100}%` }}
                    />
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold text-gray-900">{m.total}</p>
                  <p className={cn(
                    "text-xs font-semibold",
                    m.variacao > 0 ? "text-red-500" : m.variacao < 0 ? "text-green-500" : "text-gray-400"
                  )}>
                    {m.variacao > 0 ? `+${m.variacao}` : m.variacao < 0 ? `${m.variacao}` : "—"}
                  </p>
                </div>
              </div>
            ))}
            <p className="text-xs text-gray-400 pt-1">Variação em relação à quinzena anterior</p>
          </CardContent>
        </Card>
      </div>

      {/* Histórico */}
      <Card>
        <CardHeader>
          <CardTitle>Histórico de Insucessos</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
              <tr>
                <th className="px-5 py-3 text-left">Data</th>
                <th className="px-5 py-3 text-left">Motorista</th>
                <th className="px-5 py-3 text-left">Pedido</th>
                <th className="px-5 py-3 text-left">Destinatário</th>
                <th className="px-5 py-3 text-left">Motivo</th>
                <th className="px-5 py-3 text-left">POD</th>
                <th className="px-5 py-3 w-8" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {historicoInsucessos.map((ins) => (
                <>
                  <tr
                    key={ins.id}
                    className="hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => setExpandedRow(expandedRow === ins.id ? null : ins.id)}
                  >
                    <td className="px-5 py-3 text-gray-500 text-xs">{ins.data}</td>
                    <td className="px-5 py-3 font-medium text-gray-900">{ins.motorista}</td>
                    <td className="px-5 py-3 font-mono text-xs text-blue-600">{ins.pedido}</td>
                    <td className="px-5 py-3 text-gray-600">{ins.destinatario}</td>
                    <td className="px-5 py-3">
                      <span className="bg-red-100 text-red-700 text-xs font-semibold px-2 py-0.5 rounded-full">
                        {ins.motivo}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      {ins.temFoto ? (
                        <Camera size={15} className="text-green-500" />
                      ) : (
                        <XCircle size={15} className="text-gray-300" />
                      )}
                    </td>
                    <td className="px-5 py-3 text-gray-400">
                      {expandedRow === ins.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </td>
                  </tr>
                  {expandedRow === ins.id && (
                    <tr key={`${ins.id}-exp`} className="bg-gray-50">
                      <td colSpan={7} className="px-5 py-4">
                        <div className="flex items-start gap-4">
                          {ins.temFoto ? (
                            <div className="w-24 h-16 bg-gray-200 rounded-lg flex items-center justify-center flex-shrink-0 border border-gray-300">
                              <Camera size={20} className="text-gray-400" />
                            </div>
                          ) : (
                            <div className="w-24 h-16 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0 border border-dashed border-gray-300">
                              <span className="text-xs text-gray-400">Sem foto</span>
                            </div>
                          )}
                          <div>
                            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Observação do motorista</p>
                            <p className="text-sm text-gray-700">{ins.obs}</p>
                            <div className="flex gap-2 mt-3">
                              <button className="text-xs bg-blue-600 text-white rounded-lg px-3 py-1.5 hover:bg-blue-700 font-medium">
                                Ver pedido
                              </button>
                              <button className="text-xs border border-gray-300 text-gray-600 rounded-lg px-3 py-1.5 hover:bg-white font-medium">
                                Reagendar entrega
                              </button>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
