import {
  Package, CheckCircle, AlertTriangle, Truck,
  TrendingUp, Clock, ArrowRight, Activity, Users, Zap,
} from "lucide-react";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { STATUS_PEDIDO_COLORS, STATUS_PEDIDO_LABELS } from "@/types";
import type { StatusPedido } from "@/types";
import Link from "next/link";

const pedidosRecentes = [
  { id: "PED-001", destinatario: "João Silva", cidade: "São Paulo", status: "EM_TRANSITO" as StatusPedido, motorista: "Roberto Ferreira", prazo: "10/05" },
  { id: "PED-002", destinatario: "Maria Souza", cidade: "Rio de Janeiro", status: "ENTREGUE" as StatusPedido, motorista: "Paulo Santos", prazo: "09/05" },
  { id: "PED-003", destinatario: "Carlos Mendes", cidade: "Belo Horizonte", status: "PENDENTE" as StatusPedido, motorista: "—", prazo: "12/05" },
  { id: "PED-004", destinatario: "Ana Lima", cidade: "Curitiba", status: "OCORRENCIA" as StatusPedido, motorista: "Roberto Ferreira", prazo: "09/05" },
  { id: "PED-005", destinatario: "Pedro Costa", cidade: "Porto Alegre", status: "ENTREGUE" as StatusPedido, motorista: "Marcos Oliveira", prazo: "11/05" },
];

const slaMotoristas = [
  { nome: "Roberto Ferreira", initials: "RF", entregues: 312, total: 340, sla: 91.8 },
  { nome: "Paulo Santos", initials: "PS", entregues: 198, total: 205, sla: 96.6 },
  { nome: "Marcos Oliveira", initials: "MO", entregues: 145, total: 160, sla: 90.6 },
  { nome: "Thiago Ramos", initials: "TR", entregues: 87, total: 90, sla: 96.7 },
];

const atividades = [
  { texto: "Entrega PED-002 confirmada", sub: "Paulo Santos · Rio de Janeiro", tempo: "há 3 min", cor: "bg-green-500" },
  { texto: "Ocorrência aberta em PED-004", sub: "Roberto Ferreira · Curitiba", tempo: "há 11 min", cor: "bg-orange-500" },
  { texto: "Nova rota atribuída", sub: "Marcos Oliveira · 18 pedidos", tempo: "há 25 min", cor: "bg-blue-500" },
  { texto: "NF enviada por Paulo Santos", sub: "Aguardando revisão", tempo: "há 1h", cor: "bg-purple-500" },
  { texto: "SLA abaixo da meta", sub: "Roberto Ferreira · 91.8%", tempo: "há 2h", cor: "bg-red-500" },
];

export default function DashboardPage() {
  const hoje = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const hojeCapitalized = hoje.charAt(0).toUpperCase() + hoje.slice(1);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-gray-900">Visão Geral</h1>
          <p className="text-sm text-gray-400 mt-0.5">{hojeCapitalized}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-green-50 border border-green-200 rounded-full px-3 py-1.5">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-xs font-semibold text-green-700">Sistema operacional</span>
          </div>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Pedidos Hoje" value="142" subtitle="Total do dia" icon={Package} trend={{ value: 8, positive: true }} color="blue" />
        <StatCard title="Entregues no Prazo" value="94,2%" subtitle="SLA acumulado" icon={CheckCircle} trend={{ value: 1.3, positive: true }} color="green" />
        <StatCard title="Ocorrências Abertas" value="17" subtitle="Requer atenção" icon={AlertTriangle} trend={{ value: 4, positive: false }} color="red" />
        <StatCard title="Em Trânsito" value="389" subtitle="Aguardando entrega" icon={Truck} color="purple" />
      </div>

      {/* Secondary stats row */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
            <Users size={18} className="text-blue-600" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-medium">Motoristas ativos</p>
            <p className="text-xl font-black text-gray-900">4 <span className="text-sm text-gray-400 font-normal">de 5</span></p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center flex-shrink-0">
            <Clock size={18} className="text-amber-600" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-medium">Prazo médio entrega</p>
            <p className="text-xl font-black text-gray-900">2,8 <span className="text-sm text-gray-400 font-normal">dias úteis</span></p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center flex-shrink-0">
            <Zap size={18} className="text-green-600" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-medium">Ticket médio</p>
            <p className="text-xl font-black text-gray-900">R$ 18,40</p>
          </div>
        </div>
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Pedidos recentes */}
        <Card className="xl:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Pedidos Recentes</CardTitle>
            <Link href="/dashboard/pedidos" className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-semibold">
              Ver todos <ArrowRight size={12} />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead className="bg-gray-50/80 text-xs text-gray-400 uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3 text-left font-semibold">Pedido</th>
                  <th className="px-5 py-3 text-left font-semibold">Destinatário</th>
                  <th className="px-5 py-3 text-left font-semibold">Cidade</th>
                  <th className="px-5 py-3 text-left font-semibold">Motorista</th>
                  <th className="px-5 py-3 text-left font-semibold">Status</th>
                  <th className="px-5 py-3 text-left font-semibold">Prazo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {pedidosRecentes.map((p) => (
                  <tr key={p.id} className="hover:bg-blue-50/30 transition-colors cursor-pointer">
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-blue-600">{p.id}</td>
                    <td className="px-5 py-3.5 font-semibold text-gray-800">{p.destinatario}</td>
                    <td className="px-5 py-3.5 text-gray-500">{p.cidade}</td>
                    <td className="px-5 py-3.5 text-gray-500">{p.motorista}</td>
                    <td className="px-5 py-3.5">
                      <Badge className={STATUS_PEDIDO_COLORS[p.status]}>
                        {STATUS_PEDIDO_LABELS[p.status]}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-gray-500 font-medium">{p.prazo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        {/* Right column */}
        <div className="space-y-4">
          {/* SLA por motorista */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>SLA por Motorista</CardTitle>
              <TrendingUp size={15} className="text-gray-300" />
            </CardHeader>
            <CardContent className="space-y-3.5 pt-3">
              {slaMotoristas.map((m) => {
                const isOk = m.sla >= 95;
                const isWarn = m.sla >= 90 && m.sla < 95;
                return (
                  <div key={m.nome}>
                    <div className="flex items-center gap-2 mb-1.5">
                      <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                        <span className="text-[9px] font-bold text-gray-500">{m.initials}</span>
                      </div>
                      <span className="text-sm font-semibold text-gray-700 flex-1 truncate">{m.nome}</span>
                      <span className={`text-sm font-black ${isOk ? "text-green-600" : isWarn ? "text-amber-500" : "text-red-500"}`}>
                        {m.sla.toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-1.5 ml-8">
                      <div
                        className={`h-1.5 rounded-full transition-all ${isOk ? "bg-green-500" : isWarn ? "bg-amber-400" : "bg-red-500"}`}
                        style={{ width: `${m.sla}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-gray-400 mt-0.5 ml-8">{m.entregues}/{m.total} entregas</p>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Atividade recente */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Atividade Recente</CardTitle>
              <Activity size={15} className="text-gray-300" />
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-gray-50">
                {atividades.map((a, i) => (
                  <div key={i} className="px-5 py-3 flex items-start gap-3">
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
        </div>
      </div>
    </div>
  );
}
