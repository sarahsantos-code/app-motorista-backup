"use client";

import { useState, useEffect, useCallback, Fragment } from "react";
import {
  DollarSign, FileText, CheckCircle, Clock, TrendingUp,
  ChevronDown, ChevronUp, ChevronRight, Plus, Check, X, AlertTriangle,
  RefreshCw, User, Calendar, Download, Tag, Search,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { StatCard } from "@/components/ui/StatCard";
import { formatDate, formatCurrency } from "@/lib/utils";
import { STATUS_FINANCEIRO_LABELS } from "@/types";
import type { StatusFinanceiro } from "@/types";
import type { NotaFiscalEntry } from "@/lib/notas-fiscais-store";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, Legend,
  ResponsiveContainer, CartesianGrid,
} from "recharts";

const statusFinanceiroColors: Record<StatusFinanceiro, string> = {
  ABERTO: "bg-yellow-100 text-yellow-700",
  FECHADO: "bg-blue-100 text-blue-700",
  PAGO: "bg-green-100 text-green-700",
  CONTESTADO: "bg-red-100 text-red-700",
};

const statusNFColors: Record<NotaFiscalEntry["status"], string> = {
  PENDENTE: "bg-yellow-100 text-yellow-700",
  APROVADA: "bg-green-100 text-green-700",
  REJEITADA: "bg-red-100 text-red-700",
};

const fechamentosMock = [
  {
    id: "1", periodo: "Semana 20/25 (12–18 Mai)", motorista: "Roberto Ferreira", placa: "ABC-1D34",
    dataInicio: new Date("2025-05-12"), dataFim: new Date("2025-05-18"),
    totalPedidos: 180, totalFrete: 9240.0, status: "ABERTO" as StatusFinanceiro,
    dias: [
      { data: "Seg, 12/05", pedidos: 28, frete: 1440.0 },
      { data: "Ter, 13/05", pedidos: 31, frete: 1590.0 },
      { data: "Qua, 14/05", pedidos: 35, frete: 1800.0 },
      { data: "Qui, 15/05", pedidos: 42, frete: 2160.0 },
      { data: "Sex, 16/05", pedidos: 44, frete: 2250.0 },
    ],
  },
  {
    id: "2", periodo: "Semana 19/25 (05–11 Mai)", motorista: "Paulo Santos", placa: "GHI-3F78",
    dataInicio: new Date("2025-05-05"), dataFim: new Date("2025-05-11"),
    totalPedidos: 95, totalFrete: 4750.0, status: "PAGO" as StatusFinanceiro,
    dias: [
      { data: "Seg, 05/05", pedidos: 15, frete: 750.0 },
      { data: "Ter, 06/05", pedidos: 18, frete: 900.0 },
      { data: "Qua, 07/05", pedidos: 20, frete: 1000.0 },
      { data: "Qui, 08/05", pedidos: 22, frete: 1100.0 },
      { data: "Sex, 09/05", pedidos: 20, frete: 1000.0 },
    ],
  },
  {
    id: "3", periodo: "Semana 18/25 (28 Abr–04 Mai)", motorista: "Marcos Oliveira", placa: "DEF-2E56",
    dataInicio: new Date("2025-04-28"), dataFim: new Date("2025-05-04"),
    totalPedidos: 72, totalFrete: 2880.0, status: "PAGO" as StatusFinanceiro,
    dias: [
      { data: "Seg, 28/04", pedidos: 12, frete: 480.0 },
      { data: "Ter, 29/04", pedidos: 14, frete: 560.0 },
      { data: "Qua, 30/04", pedidos: 15, frete: 600.0 },
      { data: "Qui, 01/05", pedidos: 16, frete: 640.0 },
      { data: "Sex, 02/05", pedidos: 15, frete: 600.0 },
    ],
  },
];

const descontosData = [
  { motorista: "Roberto Ferreira", devolucoes: 3, avarias: 1, atrasos: 5, reentregas: 2, extravio: 0, multa: 0, outros: 1, total: 12 },
  { motorista: "Paulo Santos", devolucoes: 1, avarias: 0, atrasos: 2, reentregas: 0, extravio: 0, multa: 0, outros: 0, total: 3 },
  { motorista: "Marcos Oliveira", devolucoes: 2, avarias: 1, atrasos: 1, reentregas: 1, extravio: 0, multa: 1, outros: 0, total: 6 },
  { motorista: "Thiago Ramos", devolucoes: 0, avarias: 0, atrasos: 1, reentregas: 0, extravio: 0, multa: 0, outros: 0, total: 1 },
];

const descontosChartData = [
  { nome: "Roberto F.", devoluções: 3, avarias: 1, atrasos: 5, reentregas: 2 },
  { nome: "Paulo S.", devoluções: 1, avarias: 0, atrasos: 2, reentregas: 0 },
  { nome: "Marcos O.", devoluções: 2, avarias: 1, atrasos: 1, reentregas: 1 },
  { nome: "Thiago R.", devoluções: 0, avarias: 0, atrasos: 1, reentregas: 0 },
];

const weeklyData = [
  { semana: "S1 Abr", entregas: 210, frete: 10500 },
  { semana: "S2 Abr", entregas: 188, frete: 9400 },
  { semana: "S3 Abr", entregas: 255, frete: 12750 },
  { semana: "S4 Abr", entregas: 230, frete: 11500 },
  { semana: "S1 Mai", entregas: 334, frete: 16700 },
];

type NFFilter = "TODOS" | "PENDENTE" | "APROVADA" | "REJEITADA";

interface RejectModalState {
  id: string;
  arquivo: string;
  motoristaNome: string;
}

export default function FinanceiroPage() {
  const [showDescontos, setShowDescontos] = useState(false);
  const [expandedFechamento, setExpandedFechamento] = useState<string | null>(null);
  const [notas, setNotas] = useState<NotaFiscalEntry[]>([]);
  const [loadingNotas, setLoadingNotas] = useState(true);
  const [filtroNF, setFiltroNF] = useState<NFFilter>("TODOS");
  const [rejectModal, setRejectModal] = useState<RejectModalState | null>(null);
  const [motivoRejeicao, setMotivoRejeicao] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [buscaMotorista, setBuscaMotorista] = useState("");

  const carregarNotas = useCallback(async () => {
    setLoadingNotas(true);
    try {
      const res = await fetch("/api/notas-fiscais");
      if (res.ok) setNotas(await res.json());
    } finally {
      setLoadingNotas(false);
    }
  }, []);

  useEffect(() => { carregarNotas(); }, [carregarNotas]);

  async function aprovar(id: string) {
    setSavingId(id);
    await fetch(`/api/notas-fiscais/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "APROVADA" }),
    });
    await carregarNotas();
    setSavingId(null);
  }

  async function confirmarRejeicao() {
    if (!rejectModal || !motivoRejeicao.trim()) return;
    setSavingId(rejectModal.id);
    await fetch(`/api/notas-fiscais/${rejectModal.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "REJEITADA", motivoRejeicao: motivoRejeicao.trim() }),
    });
    setRejectModal(null);
    setMotivoRejeicao("");
    setSavingId(null);
    await carregarNotas();
  }

  async function baixarNF(nf: NotaFiscalEntry) {
    let blob: Blob;
    let filename: string;

    if (nf.arquivoUrl) {
      const res = await fetch(nf.arquivoUrl);
      blob = await res.blob();
      filename = nf.arquivo;
    } else {
      const dataEnvio = new Date(nf.dataEnvio).toLocaleDateString("pt-BR", {
        day: "2-digit", month: "2-digit", year: "numeric",
        hour: "2-digit", minute: "2-digit",
      });
      const sep = "─".repeat(48);
      const lines = [
        "         NOTA FISCAL DE SERVIÇO DE TRANSPORTE",
        sep,
        "",
        `  Nº Documento : ${nf.id.toUpperCase()}`,
        `  Emissão      : ${dataEnvio}`,
        `  Período      : ${nf.fechamentoPeriodo || "—"}`,
        "",
        "  PRESTADOR DE SERVIÇO",
        `  ${"─".repeat(44)}`,
        `  Motorista    : ${nf.motoristaNome}`,
        `  CPF          : ${nf.motoristaCPF || "—"}`,
        "",
        "  SERVIÇO PRESTADO",
        `  ${"─".repeat(44)}`,
        `  Descrição    : Serviço de entrega e transporte`,
        `  Referência   : ${nf.fechamentoPeriodo || "—"}`,
        "",
        "  ARQUIVO",
        `  ${"─".repeat(44)}`,
        `  Nome         : ${nf.arquivo}`,
        `  Tamanho      : ${nf.tamanho}`,
        `  Status       : ${nf.status}`,
        ...(nf.motivoRejeicao ? [
          "",
          "  MOTIVO DA REJEIÇÃO",
          `  ${"─".repeat(44)}`,
          `  ${nf.motivoRejeicao}`,
        ] : []),
        ...(nf.dataRevisao ? [
          "",
          `  Revisado em  : ${new Date(nf.dataRevisao).toLocaleDateString("pt-BR")}`,
        ] : []),
        "",
        sep,
        "         Documento gerado pelo sistema Cubbo TMS",
      ];
      blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
      filename = nf.arquivo.replace(/\.[^.]+$/, ".txt");
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  const notasFiltradas = filtroNF === "TODOS"
    ? notas
    : notas.filter((n) => n.status === filtroNF);

  const pendentes = notas.filter((n) => n.status === "PENDENTE").length;
  const aprovadas = notas.filter((n) => n.status === "APROVADA").length;
  const rejeitadas = notas.filter((n) => n.status === "REJEITADA").length;

  const buscaLower = buscaMotorista.toLowerCase();
  const fechamentosFiltrados = buscaLower
    ? fechamentosMock.filter(
        (f) =>
          f.motorista.toLowerCase().includes(buscaLower) ||
          f.placa.toLowerCase().includes(buscaLower)
      )
    : fechamentosMock;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Fechamento Financeiro & Notas Fiscais</h1>
        <p className="text-sm text-gray-500 mt-1">Controle financeiro por motorista e revisão de notas fiscais</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="A Pagar (mês atual)"
          value="R$ 18.240"
          subtitle="4 fechamentos em aberto"
          icon={DollarSign}
          color="yellow"
        />
        <StatCard
          title="Pago no Mês"
          value="R$ 31.480"
          subtitle="12 fechamentos liquidados"
          icon={CheckCircle}
          color="green"
        />
        <StatCard
          title="NFs Pendentes"
          value={String(pendentes)}
          subtitle="Aguardando revisão"
          icon={FileText}
          color="blue"
        />
      </div>

      {/* NF Review Section */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Notas Fiscais dos Motoristas</CardTitle>
            <p className="text-xs text-gray-400 mt-0.5">
              {pendentes} pendente{pendentes !== 1 ? "s" : ""} · {aprovadas} aprovada{aprovadas !== 1 ? "s" : ""} · {rejeitadas} rejeitada{rejeitadas !== 1 ? "s" : ""}
            </p>
          </div>
          <button
            onClick={carregarNotas}
            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <RefreshCw size={15} className={loadingNotas ? "animate-spin" : ""} />
          </button>
        </CardHeader>

        {/* Filter tabs */}
        <div className="px-5 pb-3 flex gap-1.5 border-b border-gray-100">
          {(["TODOS", "PENDENTE", "APROVADA", "REJEITADA"] as NFFilter[]).map((f) => {
            const count = f === "TODOS" ? notas.length
              : notas.filter((n) => n.status === f).length;
            return (
              <button
                key={f}
                onClick={() => setFiltroNF(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  filtroNF === f
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                }`}
              >
                {f === "TODOS" ? "Todos" : f === "PENDENTE" ? "Pendentes" : f === "APROVADA" ? "Aprovadas" : "Rejeitadas"}
                {" "}
                <span className={`inline-block min-w-[18px] text-center rounded-full text-[10px] px-1 ${
                  filtroNF === f ? "bg-white/20" : "bg-gray-200 text-gray-600"
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <CardContent className="p-0">
          {loadingNotas ? (
            <div className="flex justify-center py-10">
              <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : notasFiltradas.length === 0 ? (
            <div className="text-center py-10 text-gray-400">
              <FileText size={32} className="mx-auto mb-2 opacity-30" />
              <p className="text-sm">Nenhuma nota fiscal neste filtro</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {notasFiltradas.map((nf) => (
                <div key={nf.id} className={`p-5 ${nf.status === "PENDENTE" ? "hover:bg-yellow-50/30" : ""} transition-colors`}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2.5 mb-1">
                        <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full ${statusNFColors[nf.status]}`}>
                          {nf.status === "PENDENTE" && <Clock size={10} />}
                          {nf.status === "APROVADA" && <Check size={10} />}
                          {nf.status === "REJEITADA" && <X size={10} />}
                          {nf.status}
                        </span>
                        <span className="text-xs text-gray-400">{nf.fechamentoPeriodo}</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <FileText size={13} className="text-gray-400 flex-shrink-0" />
                        <p className="text-sm font-semibold text-gray-900 truncate">{nf.arquivo}</p>
                        {nf.tamanho && <span className="text-xs text-gray-400 flex-shrink-0">· {nf.tamanho}</span>}
                        <button
                          onClick={() => baixarNF(nf)}
                          title="Baixar nota fiscal"
                          className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-semibold flex-shrink-0 ml-1"
                        >
                          <Download size={11} /> Baixar
                        </button>
                      </div>

                      <div className="flex items-center gap-4 mt-1.5">
                        <span className="flex items-center gap-1 text-xs text-gray-500">
                          <User size={11} /> {nf.motoristaNome}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-gray-400">
                          <Calendar size={11} /> {new Date(nf.dataEnvio).toLocaleDateString("pt-BR")} às{" "}
                          {new Date(nf.dataEnvio).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>

                      {nf.status === "REJEITADA" && nf.motivoRejeicao && (
                        <div className="mt-2.5 flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                          <AlertTriangle size={13} className="text-red-500 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-xs font-semibold text-red-700">Motivo da rejeição</p>
                            <p className="text-xs text-red-600 mt-0.5">{nf.motivoRejeicao}</p>
                            {nf.dataRevisao && (
                              <p className="text-[10px] text-red-400 mt-1">
                                Revisado em {new Date(nf.dataRevisao).toLocaleDateString("pt-BR")}
                              </p>
                            )}
                          </div>
                        </div>
                      )}

                      {nf.status === "APROVADA" && nf.dataRevisao && (
                        <p className="text-xs text-green-600 mt-1.5 flex items-center gap-1">
                          <CheckCircle size={11} />
                          Aprovada em {new Date(nf.dataRevisao).toLocaleDateString("pt-BR")}
                        </p>
                      )}
                    </div>

                    {nf.status === "PENDENTE" && (
                      <div className="flex gap-2 flex-shrink-0">
                        <button
                          onClick={() => aprovar(nf.id)}
                          disabled={savingId === nf.id}
                          className="flex items-center gap-1.5 px-3 py-2 bg-green-600 text-white text-xs font-bold rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
                        >
                          {savingId === nf.id
                            ? <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            : <Check size={13} />
                          }
                          Aprovar
                        </button>
                        <button
                          onClick={() => { setRejectModal({ id: nf.id, arquivo: nf.arquivo, motoristaNome: nf.motoristaNome }); setMotivoRejeicao(""); }}
                          disabled={savingId === nf.id}
                          className="flex items-center gap-1.5 px-3 py-2 bg-red-600 text-white text-xs font-bold rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
                        >
                          <X size={13} /> Rejeitar
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Entregas por Semana</CardTitle>
            <TrendingUp size={18} className="text-blue-500" />
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={weeklyData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorEntregas" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="semana" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip formatter={(v) => [`${v} entregas`]} />
                <Area type="monotone" dataKey="entregas" stroke="#3b82f6" strokeWidth={2} fill="url(#colorEntregas)" name="Entregas" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Frete Gerado por Semana (R$)</CardTitle>
            <DollarSign size={18} className="text-green-500" />
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={weeklyData} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="semana" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => [`R$ ${Number(v).toLocaleString("pt-BR")}`]} />
                <Bar dataKey="frete" name="Frete (R$)" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Descontos */}
      <Card>
        <button className="w-full" onClick={() => setShowDescontos((v) => !v)}>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Descontos Aplicados no Período</CardTitle>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-red-600">-R$ 850,00</span>
              {showDescontos ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
            </div>
          </CardHeader>
        </button>
        {showDescontos && (
          <CardContent className="pt-0 space-y-4">
            {/* Flag categories legend */}
            <div className="flex flex-wrap gap-2 pb-2 border-b border-gray-100">
              {[
                { label: "Avaria", color: "bg-amber-100 text-amber-700" },
                { label: "Atraso", color: "bg-purple-100 text-purple-700" },
                { label: "Devolução", color: "bg-red-100 text-red-700" },
                { label: "Reentrega", color: "bg-orange-100 text-orange-700" },
                { label: "Extravio", color: "bg-gray-200 text-gray-700" },
                { label: "Multa", color: "bg-pink-100 text-pink-700" },
                { label: "Outros", color: "bg-blue-100 text-blue-700" },
              ].map((flag) => (
                <span key={flag.label} className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${flag.color}`}>
                  <Tag size={10} /> {flag.label}
                </span>
              ))}
            </div>

            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={descontosChartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <XAxis dataKey="nome" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="devoluções" name="Devoluções" stackId="a" fill="#ef4444" />
                <Bar dataKey="avarias" name="Avarias" stackId="a" fill="#f59e0b" />
                <Bar dataKey="atrasos" name="Atrasos" stackId="a" fill="#8b5cf6" />
                <Bar dataKey="reentregas" name="Reentregas" stackId="a" fill="#f97316" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[600px]">
                <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
                  <tr>
                    <th className="px-4 py-2 text-left">Motorista</th>
                    <th className="px-3 py-2 text-center">Avarias</th>
                    <th className="px-3 py-2 text-center">Atrasos</th>
                    <th className="px-3 py-2 text-center">Devoluções</th>
                    <th className="px-3 py-2 text-center">Reentregas</th>
                    <th className="px-3 py-2 text-center">Extravio</th>
                    <th className="px-3 py-2 text-center">Multa</th>
                    <th className="px-3 py-2 text-center">Outros</th>
                    <th className="px-4 py-2 text-right text-red-600">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {descontosData.map((d) => (
                    <tr key={d.motorista} className="hover:bg-gray-50">
                      <td className="px-4 py-2 font-medium text-gray-900">{d.motorista}</td>
                      <td className="px-3 py-2 text-center">
                        {d.avarias > 0 ? <span className="inline-block bg-amber-100 text-amber-700 text-xs font-bold rounded px-1.5">{d.avarias}</span> : <span className="text-gray-300">—</span>}
                      </td>
                      <td className="px-3 py-2 text-center">
                        {d.atrasos > 0 ? <span className="inline-block bg-purple-100 text-purple-700 text-xs font-bold rounded px-1.5">{d.atrasos}</span> : <span className="text-gray-300">—</span>}
                      </td>
                      <td className="px-3 py-2 text-center">
                        {d.devolucoes > 0 ? <span className="inline-block bg-red-100 text-red-700 text-xs font-bold rounded px-1.5">{d.devolucoes}</span> : <span className="text-gray-300">—</span>}
                      </td>
                      <td className="px-3 py-2 text-center">
                        {d.reentregas > 0 ? <span className="inline-block bg-orange-100 text-orange-700 text-xs font-bold rounded px-1.5">{d.reentregas}</span> : <span className="text-gray-300">—</span>}
                      </td>
                      <td className="px-3 py-2 text-center">
                        {d.extravio > 0 ? <span className="inline-block bg-gray-200 text-gray-700 text-xs font-bold rounded px-1.5">{d.extravio}</span> : <span className="text-gray-300">—</span>}
                      </td>
                      <td className="px-3 py-2 text-center">
                        {d.multa > 0 ? <span className="inline-block bg-pink-100 text-pink-700 text-xs font-bold rounded px-1.5">{d.multa}</span> : <span className="text-gray-300">—</span>}
                      </td>
                      <td className="px-3 py-2 text-center">
                        {d.outros > 0 ? <span className="inline-block bg-blue-100 text-blue-700 text-xs font-bold rounded px-1.5">{d.outros}</span> : <span className="text-gray-300">—</span>}
                      </td>
                      <td className="px-4 py-2 text-right font-bold text-red-600">{d.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Fechamentos */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3 flex-wrap">
          <CardTitle>Fechamentos por Motorista</CardTitle>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                type="text"
                value={buscaMotorista}
                onChange={(e) => setBuscaMotorista(e.target.value)}
                placeholder="Buscar motorista ou placa..."
                className="pl-8 pr-3 py-1.5 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:border-blue-400 w-52"
              />
            </div>
            <button className="flex items-center gap-1.5 text-xs text-white bg-blue-600 rounded-lg px-3 py-1.5 hover:bg-blue-700 whitespace-nowrap">
              <Plus size={12} /> Novo Fechamento
            </button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
              <tr>
                <th className="px-5 py-3 text-left">Período</th>
                <th className="px-5 py-3 text-left">Motorista</th>
                <th className="px-5 py-3 text-left">Placa</th>
                <th className="px-5 py-3 text-right">Pedidos</th>
                <th className="px-5 py-3 text-right">Total Frete</th>
                <th className="px-5 py-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {fechamentosFiltrados.map((f) => {
                const isExpanded = expandedFechamento === f.id;
                return (
                  <Fragment key={f.id}>
                    <tr
                      className="hover:bg-gray-50 transition-colors cursor-pointer select-none"
                      onClick={() => setExpandedFechamento(isExpanded ? null : f.id)}
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-1.5">
                          {isExpanded
                            ? <ChevronDown size={13} className="text-blue-500 flex-shrink-0" />
                            : <ChevronRight size={13} className="text-gray-300 flex-shrink-0" />
                          }
                          <div>
                            <p className="font-medium text-gray-900 text-xs">{f.periodo}</p>
                            <p className="text-xs text-gray-400">{formatDate(f.dataInicio)} – {formatDate(f.dataFim)}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-gray-600">{f.motorista}</td>
                      <td className="px-5 py-3 text-gray-500 font-mono text-xs">{f.placa}</td>
                      <td className="px-5 py-3 text-right text-gray-600">{f.totalPedidos}</td>
                      <td className="px-5 py-3 text-right font-semibold text-gray-900">{formatCurrency(f.totalFrete)}</td>
                      <td className="px-5 py-3">
                        <Badge className={statusFinanceiroColors[f.status]}>{STATUS_FINANCEIRO_LABELS[f.status]}</Badge>
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr>
                        <td colSpan={6} className="p-0 bg-blue-50/40 border-b border-blue-100">
                          <div className="mx-5 my-3 border-l-2 border-blue-400 pl-4">
                            <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-2">
                              {f.motorista} · {f.periodo} · Detalhamento por Dia
                            </p>
                            <table className="w-full text-xs">
                              <thead>
                                <tr className="text-gray-400 uppercase tracking-wider">
                                  <th className="py-1 text-left font-semibold w-32">Data</th>
                                  <th className="py-1 text-right font-semibold">Pedidos</th>
                                  <th className="py-1 text-right font-semibold">Frete</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-blue-100/60">
                                {f.dias.map((dia) => (
                                  <tr key={dia.data} className="hover:bg-blue-50/60">
                                    <td className="py-1.5 font-medium text-gray-700">{dia.data}</td>
                                    <td className="py-1.5 text-right text-gray-600">{dia.pedidos}</td>
                                    <td className="py-1.5 text-right font-semibold text-gray-800">{formatCurrency(dia.frete)}</td>
                                  </tr>
                                ))}
                              </tbody>
                              <tfoot>
                                <tr className="border-t border-blue-200">
                                  <td className="py-1.5 font-bold text-gray-800">Total</td>
                                  <td className="py-1.5 text-right font-bold text-gray-800">{f.totalPedidos}</td>
                                  <td className="py-1.5 text-right font-bold text-blue-700">{formatCurrency(f.totalFrete)}</td>
                                </tr>
                              </tfoot>
                            </table>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
              {fechamentosFiltrados.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-gray-400 text-sm">
                    Nenhum fechamento encontrado para "{buscaMotorista}"
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Reject Modal */}
      {rejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-start gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <X size={20} className="text-red-600" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">Rejeitar nota fiscal</h3>
                <p className="text-sm text-gray-500 mt-0.5">{rejectModal.arquivo}</p>
                <p className="text-xs text-gray-400">{rejectModal.motoristaNome}</p>
              </div>
            </div>

            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Motivo da rejeição <span className="text-red-500">*</span>
            </label>
            <textarea
              value={motivoRejeicao}
              onChange={(e) => setMotivoRejeicao(e.target.value)}
              placeholder="Descreva o motivo da rejeição para o motorista..."
              rows={3}
              className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm resize-none focus:outline-none focus:border-red-300"
              autoFocus
            />
            <p className="text-xs text-gray-400 mt-1">O motorista será notificado com este motivo para poder reenviar a nota.</p>

            <div className="flex gap-3 mt-4">
              <button
                onClick={() => { setRejectModal(null); setMotivoRejeicao(""); }}
                className="flex-1 py-2.5 border-2 border-gray-200 text-gray-700 font-semibold rounded-xl text-sm hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={confirmarRejeicao}
                disabled={!motivoRejeicao.trim() || savingId === rejectModal.id}
                className="flex-1 py-2.5 bg-red-600 text-white font-bold rounded-xl text-sm hover:bg-red-700 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {savingId === rejectModal.id
                  ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  : <X size={14} />
                }
                Confirmar rejeição
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
