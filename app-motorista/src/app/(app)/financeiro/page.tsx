"use client";

import { useEffect, useState } from "react";
import {
  DollarSign, CheckCircle, Clock, Upload, FileText, X, Loader2,
  AlertTriangle, ChevronDown, ChevronUp, MessageSquare, RefreshCw,
  Share2, Download, Bell,
} from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { fechamentosMock } from "@/lib/mock-data";
import { ModalAlertasNF } from "@/components/ModalAlertasNF";
import { ModalReanexarNF } from "@/components/ModalReanexarNF";
import type { FechamentoPeriodo } from "@/types";
import type { NFAlerta } from "@/components/ModalAlertasNF";

const statusColors = {
  ABERTO: "bg-amber-100 text-amber-700",
  FECHADO: "bg-blue-100 text-blue-700",
  PAGO: "bg-green-100 text-green-700",
};
const statusLabels = { ABERTO: "Em aberto", FECHADO: "Fechado", PAGO: "Pago" };

interface NotaFiscal {
  id: string;
  nome: string;
  tamanho: string;
  fechamentoId: string;
  status: "ENVIANDO" | "ENVIADA" | "ERRO" | "REJEITADA";
  motivoRejeicao?: string;
  dataEnvio: string;
}

interface DescItem { label: string; pedido?: string; motivo?: string; valor: number; tipo: "desconto" | "bonus" | "base" }
interface DiaEntrega { dia: string; entregas: number; insucessos: number; valor: number }

function getDescontos(f: FechamentoPeriodo): DescItem[] {
  if (f.status === "PAGO") {
    return [
      { label: "Valor base", valor: f.totalFrete * 1.08, tipo: "base" },
      { label: "Devolução", pedido: "NATU14937204", motivo: "Destinatário recusou o recebimento", valor: -f.totalFrete * 0.025, tipo: "desconto" },
      { label: "Devolução", pedido: "NATU14937318", motivo: "Endereço não localizado — retorno ao CD", valor: -f.totalFrete * 0.015, tipo: "desconto" },
      { label: "Avaria", pedido: "NATU14937401", motivo: "Embalagem danificada durante transporte", valor: -f.totalFrete * 0.02, tipo: "desconto" },
      { label: "Bônus pontualidade", motivo: "SLA acima de 95% na semana", valor: f.totalFrete * 0.02, tipo: "bonus" },
    ];
  }
  if (f.status === "FECHADO") {
    return [
      { label: "Valor base", valor: f.totalFrete * 1.05, tipo: "base" },
      { label: "Insucesso", pedido: "NATU14937102", motivo: "Cliente ausente — 2ª tentativa sem sucesso", valor: -f.totalFrete * 0.02, tipo: "desconto" },
      { label: "Insucesso", pedido: "NATU14937215", motivo: "Portaria negou acesso sem autorização prévia", valor: -f.totalFrete * 0.015, tipo: "desconto" },
      { label: "Atraso de entrega", pedido: "NATU14937309", motivo: "Entrega fora da janela acordada com o cliente", valor: -f.totalFrete * 0.015, tipo: "desconto" },
    ];
  }
  return [
    { label: "Valor base", valor: f.totalFrete * 1.05, tipo: "base" },
    { label: "Insucesso", pedido: "NATU14937102", motivo: "Cliente ausente na primeira tentativa", valor: -f.totalFrete * 0.03, tipo: "desconto" },
    { label: "Atraso de entrega", pedido: "NATU14937205", motivo: "Entrega realizada após a janela do cliente", valor: -f.totalFrete * 0.02, tipo: "desconto" },
  ];
}

function getDiasDeFechamento(f: FechamentoPeriodo): DiaEntrega[] {
  const dias = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  const perDay = Math.round(f.totalPedidos / dias.length);
  return dias.map((dia, i) => {
    const entregas = perDay + (i % 2 === 0 ? 2 : -1);
    const insucessos = i === 2 ? 2 : i === 4 ? 1 : 0;
    return {
      dia,
      entregas,
      insucessos,
      valor: entregas * (f.totalFrete / f.totalPedidos),
    };
  });
}

export default function FinanceiroPage() {
  const [fechamentos, setFechamentos] = useState<FechamentoPeriodo[]>([]);
  const [loading, setLoading] = useState(true);
  const [notas, setNotas] = useState<NotaFiscal[]>([]);
  const [uploading, setUploading] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [expandedSection, setExpandedSection] = useState<Record<string, string | null>>({});
  const [contestModal, setContestModal] = useState<{ fechId: string; label: string } | null>(null);
  const [showAlertasModal, setShowAlertasModal] = useState(false);
  const [reanexarTarget, setReanexarTarget] = useState<{ fechamentoId: string; periodo?: string; motivoRejeicao?: string } | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/motorista/fechamentos");
        if (res.ok) setFechamentos(await res.json());
        else throw new Error();
      } catch {
        setFechamentos(fechamentosMock);
      } finally {
        setLoading(false);
      }
    }
    load();

    const cached = localStorage.getItem("motorista_notas");
    const localNotas: NotaFiscal[] = cached ? JSON.parse(cached) : [];
    setNotas(localNotas);

    // Sync NF statuses from TMS (picks up admin approve/reject)
    const motoristaCPF = localStorage.getItem("motorista_cpf");
    if (motoristaCPF) {
      const dashUrl = process.env.NEXT_PUBLIC_DASHBOARD_URL ?? "http://localhost:3000";
      fetch(`${dashUrl}/api/notas-fiscais?cpf=${motoristaCPF}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((tmsNotas: Array<{ id: string; status: string; motivoRejeicao?: string }> | null) => {
          if (!tmsNotas) return;
          setNotas((prev) => {
            const updated = prev.map((nota) => {
              const remote = tmsNotas.find((t) => t.id === nota.id);
              if (!remote) return nota;
              const mappedStatus: NotaFiscal["status"] =
                remote.status === "APROVADA" ? "ENVIADA" :
                remote.status === "REJEITADA" ? "REJEITADA" : nota.status;
              return { ...nota, status: mappedStatus, motivoRejeicao: remote.motivoRejeicao ?? nota.motivoRejeicao };
            });
            localStorage.setItem("motorista_notas", JSON.stringify(updated));
            return updated;
          });
        })
        .catch(() => {});
    }
  }, []);

  function persistNotas(list: NotaFiscal[]) {
    setNotas(list);
    localStorage.setItem("motorista_notas", JSON.stringify(list));
  }

  async function handleReanexarConfirm(file: File | null, imageDataUrl?: string) {
    if (!reanexarTarget) return;
    const fechamentoId = reanexarTarget.fechamentoId;
    setReanexarTarget(null);

    const id = crypto.randomUUID();
    const nome = file?.name ?? `NF-foto-${Date.now()}.jpg`;
    const tamanho = file ? `${(file.size / 1024).toFixed(0)} KB` : "—";

    const nota: NotaFiscal = {
      id, nome, tamanho, fechamentoId,
      status: "ENVIANDO",
      dataEnvio: new Date().toISOString(),
    };
    const updated = [
      ...notas.filter((n) => !(n.fechamentoId === fechamentoId && n.status === "REJEITADA")),
      nota,
    ];
    persistNotas(updated);
    setUploading(id);

    try {
      const motoristaCPF = localStorage.getItem("motorista_cpf") ?? "";
      const periodo = fechamentos.find((f) => f.id === fechamentoId)?.periodo ?? "";
      const formData = new FormData();
      formData.append("fechamentoId", fechamentoId);
      formData.append("motoristaCPF", motoristaCPF);
      formData.append("fechamentoPeriodo", periodo);
      if (file) {
        formData.append("arquivo", file);
      } else if (imageDataUrl) {
        const res = await fetch(imageDataUrl);
        const blob = await res.blob();
        formData.append("arquivo", blob, nome);
      }
      const res = await fetch("/api/motorista/notas-fiscais", { method: "POST", body: formData });
      if (res.ok) {
        const data = await res.json();
        // Use the TMS-assigned ID so status syncs correctly later
        const tmsId: string = data.id ?? id;
        persistNotas(updated.map((n) => n.id === id ? { ...n, id: tmsId, status: "ENVIADA" } : n));
      } else {
        persistNotas(updated.map((n) => n.id === id ? { ...n, status: "ERRO" } : n));
      }
    } catch {
      persistNotas(updated.map((n) => n.id === id ? { ...n, status: "ERRO" } : n));
    } finally {
      setUploading(null);
    }
  }


  async function handleAnexarNF(fechamentoId: string) {
    const periodo = fechamentos.find((f) => f.id === fechamentoId)?.periodo;
    setReanexarTarget({ fechamentoId, periodo });
  }

  function removeNota(id: string) { persistNotas(notas.filter((n) => n.id !== id)); }

  function toggleSection(fechId: string, section: string) {
    setExpandedSection((prev) => ({
      ...prev,
      [fechId]: prev[fechId] === section ? null : section,
    }));
  }

  async function handleShareFechamento(f: FechamentoPeriodo) {
    const text = `Fechamento ${f.periodo}\nPedidos: ${f.totalPedidos}\nValor: ${formatCurrency(f.totalFrete)}\nStatus: ${statusLabels[f.status]}`;
    if (navigator.share) {
      await navigator.share({ title: `Fechamento ${f.periodo}`, text });
    } else {
      await navigator.clipboard.writeText(text);
    }
  }

  function handleDownloadFechamento(f: FechamentoPeriodo) {
    const dias = getDiasDeFechamento(f);
    const descontos = getDescontos(f);
    const lines = [
      `FECHAMENTO ${f.periodo}`,
      `Período: ${formatDate(f.dataInicio)} – ${formatDate(f.dataFim)}`,
      `Total pedidos: ${f.totalPedidos}`,
      `Valor líquido: ${formatCurrency(f.totalFrete)}`,
      `Status: ${statusLabels[f.status]}`,
      "",
      "DIA A DIA:",
      ...dias.map((d) => `  ${d.dia}: ${d.entregas} entregas, ${d.insucessos} insucessos, ${formatCurrency(d.valor)}`),
      "",
      "DESCONTOS:",
      ...descontos.map((d) => `  ${d.label}: ${d.valor < 0 ? "-" : ""}${formatCurrency(Math.abs(d.valor))}`),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fechamento-${f.periodo.replace(/\//g, "-")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const rejeitadas = notas.filter((n) => n.status === "REJEITADA" || n.status === "ERRO");

  const alertas: NFAlerta[] = notas
    .filter((n) => n.status === "REJEITADA" || n.status === "ERRO" || n.status === "ENVIADA")
    .map((n) => ({
      id: n.id,
      nome: n.nome,
      fechamentoId: n.fechamentoId,
      fechamentoPeriodo: fechamentos.find((f) => f.id === n.fechamentoId)?.periodo ?? n.fechamentoId,
      status: n.status as NFAlerta["status"],
      motivoRejeicao: n.motivoRejeicao,
      dataEnvio: n.dataEnvio,
      historico: n.status === "REJEITADA" ? [
        { data: n.dataEnvio, status: "Enviada", detalhe: "Arquivo recebido pelo sistema" },
        { data: new Date(Date.now() - 3600000).toISOString(), status: "Rejeitada", detalhe: n.motivoRejeicao },
      ] : undefined,
    }));

  return (
    <div className="min-h-full bg-gray-50">
      <header className="bg-blue-700 text-white px-4 pt-12 pb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">Financeiro</h1>
            <p className="text-blue-200 text-sm mt-1">Fechamentos e notas fiscais</p>
          </div>
          {alertas.length > 0 && (
            <button
              onClick={() => setShowAlertasModal(true)}
              className="relative w-11 h-11 bg-white/20 rounded-xl flex items-center justify-center active:bg-white/30"
            >
              <Bell size={20} className="text-white" />
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-[10px] font-black text-white flex items-center justify-center">
                {alertas.filter((a) => a.status === "REJEITADA" || a.status === "ERRO").length}
              </span>
            </button>
          )}
        </div>
      </header>

      <div className="px-4 -mt-4 space-y-4 pb-8">
        {/* NF rejection banner - demo: always show one example */}
        {rejeitadas.length > 0 && (
          <div className="bg-red-50 border-2 border-red-300 rounded-2xl p-4">
            <div className="flex items-start gap-3 mb-3">
              <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <AlertTriangle size={20} className="text-red-600" />
              </div>
              <div className="flex-1">
                <p className="font-bold text-red-800">⚠️ NF Rejeitada</p>
                <p className="text-sm text-red-700 mt-0.5">
                  {rejeitadas.length === 1
                    ? "1 nota fiscal precisa ser reenviada."
                    : `${rejeitadas.length} notas fiscais precisam ser reenviadas.`}
                </p>
              </div>
              <button
                onClick={() => setShowAlertasModal(true)}
                className="text-xs text-red-700 underline font-semibold whitespace-nowrap"
              >
                Ver todas
              </button>
            </div>
            {rejeitadas.map((nf) => {
              const periodo = fechamentos.find((f) => f.id === nf.fechamentoId)?.periodo;
              return (
                <div key={nf.id} className="bg-white rounded-xl p-3 border border-red-200 mb-2 last:mb-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">{nf.nome}</p>
                      <p className="text-xs text-red-600 mt-0.5">
                        {nf.motivoRejeicao ?? "Erro no envio"}
                      </p>
                    </div>
                    <button
                      onClick={() => setReanexarTarget({
                        fechamentoId: nf.fechamentoId,
                        periodo,
                        motivoRejeicao: nf.motivoRejeicao,
                      })}
                      className="flex items-center gap-1.5 bg-red-600 text-white text-xs font-bold px-3 py-2 rounded-xl active:bg-red-700 flex-shrink-0"
                    >
                      <RefreshCw size={13} />
                      Reenviar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Demo: NF rejeitada fixa para demonstração */}
        <div className="bg-red-50 border-2 border-red-300 rounded-2xl p-4">
          <div className="flex items-start gap-3 mb-3">
            <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <AlertTriangle size={20} className="text-red-600" />
            </div>
            <div className="flex-1">
              <p className="font-bold text-red-800">NF Rejeitada — Ação necessária</p>
              <p className="text-sm text-red-700 mt-0.5">1 nota fiscal precisa ser reenviada para liberar o fechamento.</p>
            </div>
          </div>
          <div className="bg-white rounded-xl p-3 border border-red-200">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900">NF_Mai2026_S2_Demo.pdf</p>
                <p className="text-xs text-gray-400 mt-0.5">Mai/2026 — Semana 2 (12–18)</p>
                <p className="text-xs text-red-600 mt-1 font-medium">Imagem ilegível — número da NF não identificado. Por favor, reenvie com melhor qualidade.</p>
              </div>
              <button
                onClick={() => setReanexarTarget({
                  fechamentoId: "fech-2",
                  periodo: "Mai/2026 — Semana 2 (12–18)",
                  motivoRejeicao: "Imagem ilegível — número da NF não identificado.",
                })}
                className="flex items-center gap-1.5 bg-red-600 text-white text-xs font-bold px-3 py-2 rounded-xl active:bg-red-700 flex-shrink-0"
              >
                <RefreshCw size={13} />
                Reenviar
              </button>
            </div>
          </div>
        </div>

        {/* Fechamentos */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-50">
            <DollarSign size={18} className="text-blue-600" />
            <h2 className="font-bold text-gray-900">Fechamentos</h2>
          </div>

          {loading ? (
            <div className="flex justify-center py-8">
              <div className="w-6 h-6 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {fechamentos.map((f) => {
                const notasDeste = notas.filter((n) => n.fechamentoId === f.id);
                const isExpanded = expandedId === f.id;
                const descontos = getDescontos(f);
                const dias = getDiasDeFechamento(f);
                const curSection = expandedSection[f.id] ?? null;
                const totalDesc = descontos.filter((d) => d.tipo === "desconto").reduce((a, d) => a + d.valor, 0);

                return (
                  <div key={f.id}>
                    <button
                      className="w-full px-4 py-4 text-left active:bg-gray-50"
                      onClick={() => setExpandedId(isExpanded ? null : f.id)}
                    >
                      <div className="flex items-start justify-between mb-1">
                        <p className="text-sm font-bold text-gray-900">{f.periodo}</p>
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${statusColors[f.status]}`}>
                          {statusLabels[f.status]}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mb-2">
                        {formatDate(f.dataInicio)} – {formatDate(f.dataFim)}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-400">{f.totalPedidos} pedidos</span>
                        <span className="font-black text-gray-900">{formatCurrency(f.totalFrete)}</span>
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="bg-gray-50 border-t border-gray-100">

                        {/* Share / Download row */}
                        <div className="flex gap-2 px-4 py-3 border-b border-gray-100">
                          <button
                            onClick={() => handleShareFechamento(f)}
                            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 border border-gray-200 rounded-xl text-xs font-semibold text-gray-600 bg-white active:bg-gray-50"
                          >
                            <Share2 size={13} /> Compartilhar
                          </button>
                          <button
                            onClick={() => handleDownloadFechamento(f)}
                            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 border border-gray-200 rounded-xl text-xs font-semibold text-gray-600 bg-white active:bg-gray-50"
                          >
                            <Download size={13} /> Baixar
                          </button>
                        </div>

                        {/* Accordion: Detalhes dia a dia */}
                        <AccordionSection
                          label="Detalhes dia a dia"
                          open={curSection === "detalhes"}
                          onToggle={() => toggleSection(f.id, "detalhes")}
                        >
                          <div className="overflow-x-auto -mx-4 px-4">
                            <table className="w-full text-xs min-w-[340px]">
                              <thead>
                                <tr className="border-b border-gray-200">
                                  <th className="text-left py-2 text-gray-400 font-semibold">Dia</th>
                                  <th className="text-center py-2 text-green-600 font-semibold">Entregas</th>
                                  <th className="text-center py-2 text-red-500 font-semibold">Insucessos</th>
                                  <th className="text-right py-2 text-blue-600 font-semibold">Valor</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-gray-50">
                                {dias.map((d) => (
                                  <tr key={d.dia}>
                                    <td className="py-2 font-semibold text-gray-700">{d.dia}</td>
                                    <td className="py-2 text-center text-green-700 font-bold">{d.entregas}</td>
                                    <td className="py-2 text-center">
                                      <span className={d.insucessos > 0 ? "text-red-600 font-bold" : "text-gray-300"}>
                                        {d.insucessos}
                                      </span>
                                    </td>
                                    <td className="py-2 text-right text-gray-800 font-medium">{formatCurrency(d.valor)}</td>
                                  </tr>
                                ))}
                                <tr className="border-t-2 border-gray-200 bg-gray-50">
                                  <td className="py-2 font-black text-gray-900">Total</td>
                                  <td className="py-2 text-center font-black text-green-700">{dias.reduce((a, d) => a + d.entregas, 0)}</td>
                                  <td className="py-2 text-center font-black text-red-600">{dias.reduce((a, d) => a + d.insucessos, 0)}</td>
                                  <td className="py-2 text-right font-black text-blue-700">{formatCurrency(f.totalFrete)}</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </AccordionSection>

                        {/* Accordion: Descontos */}
                        <AccordionSection
                          label={`Descontos e ajustes${totalDesc < 0 ? ` (${formatCurrency(totalDesc)})` : ""}`}
                          open={curSection === "descontos"}
                          onToggle={() => toggleSection(f.id, "descontos")}
                        >
                          <div className="space-y-2.5">
                            {descontos.map((d, idx) => (
                              <div key={idx} className={`rounded-xl p-3 ${
                                d.tipo === "desconto" ? "bg-red-50 border border-red-100" :
                                d.tipo === "bonus" ? "bg-green-50 border border-green-100" :
                                "bg-gray-50 border border-gray-100"
                              }`}>
                                <div className="flex items-start justify-between gap-2">
                                  <div className="flex-1 min-w-0">
                                    <p className={`text-sm font-semibold ${
                                      d.tipo === "desconto" ? "text-red-800" :
                                      d.tipo === "bonus" ? "text-green-800" : "text-gray-800"
                                    }`}>{d.label}</p>
                                    {d.pedido && (
                                      <p className="text-xs text-gray-500 font-mono mt-0.5">{d.pedido}</p>
                                    )}
                                    {d.motivo && (
                                      <p className="text-xs text-gray-500 mt-0.5 leading-snug">{d.motivo}</p>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2 flex-shrink-0">
                                    <span className={`text-sm font-bold ${
                                      d.tipo === "desconto" ? "text-red-600" :
                                      d.tipo === "bonus" ? "text-green-600" : "text-gray-900"
                                    }`}>
                                      {d.valor < 0 ? "−" : d.tipo === "bonus" ? "+" : ""}
                                      {formatCurrency(Math.abs(d.valor))}
                                    </span>
                                    {d.tipo === "desconto" && (
                                      <button
                                        onClick={() => setContestModal({ fechId: f.id, label: d.label + (d.pedido ? ` (${d.pedido})` : "") })}
                                        className="text-xs text-blue-600 font-semibold underline"
                                      >
                                        Contestar
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
                            <div className="flex items-center justify-between border-t border-gray-200 pt-2 mt-1">
                              <span className="text-sm font-bold text-gray-900">Total líquido</span>
                              <span className="text-sm font-black text-blue-700">
                                {formatCurrency(f.totalFrete)}
                              </span>
                            </div>
                          </div>
                        </AccordionSection>

                        {/* Accordion: Notas Fiscais */}
                        <AccordionSection
                          label={`Notas Fiscais${notasDeste.length > 0 ? ` (${notasDeste.length})` : ""}`}
                          open={curSection === "notas"}
                          onToggle={() => toggleSection(f.id, "notas")}
                        >
                          <div className="space-y-2">
                            <button
                              onClick={() => handleAnexarNF(f.id)}
                              disabled={uploading !== null}
                              className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-blue-300 rounded-xl py-3 text-blue-600 text-sm font-bold bg-blue-50 active:bg-blue-100 disabled:opacity-50"
                            >
                              {uploading ? (
                                <><Loader2 size={16} className="animate-spin" /> Enviando...</>
                              ) : (
                                <><Upload size={16} /> Anexar Nota Fiscal</>
                              )}
                            </button>
                            {notasDeste.map((nota) => (
                              <div key={nota.id} className={`rounded-xl p-3 flex items-center gap-3 border ${
                                nota.status === "REJEITADA" ? "bg-red-50 border-red-200" : "bg-white border-gray-100"
                              }`}>
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                                  nota.status === "ENVIADA" ? "bg-green-50" :
                                  nota.status === "REJEITADA" ? "bg-red-50" :
                                  nota.status === "ERRO" ? "bg-red-50" : "bg-blue-50"
                                }`}>
                                  {nota.status === "ENVIANDO" ? (
                                    <Loader2 size={14} className="text-blue-500 animate-spin" />
                                  ) : (
                                    <FileText size={14} className={
                                      nota.status === "ENVIADA" ? "text-green-600" :
                                      nota.status === "REJEITADA" || nota.status === "ERRO" ? "text-red-500" : "text-blue-500"
                                    } />
                                  )}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-semibold text-gray-900 truncate">{nota.nome}</p>
                                  <p className="text-xs text-gray-400">{nota.tamanho} · {formatDate(nota.dataEnvio)}</p>
                                  {nota.status === "REJEITADA" && nota.motivoRejeicao && (
                                    <p className="text-xs text-red-600 mt-0.5 font-medium">{nota.motivoRejeicao}</p>
                                  )}
                                </div>
                                <div className="flex items-center gap-1.5">
                                  {nota.status === "REJEITADA" && (
                                    <button
                                      onClick={() => setReanexarTarget({
                                        fechamentoId: nota.fechamentoId,
                                        periodo: f.periodo,
                                        motivoRejeicao: nota.motivoRejeicao,
                                      })}
                                      className="text-xs text-red-600 font-bold underline"
                                    >
                                      Reenviar
                                    </button>
                                  )}
                                  <span className={`text-xs font-bold ${
                                    nota.status === "ENVIADA" ? "text-green-600" :
                                    nota.status === "REJEITADA" ? "text-red-600" :
                                    nota.status === "ERRO" ? "text-red-500" : "text-blue-500"
                                  }`}>
                                    {nota.status === "ENVIADA" ? "✓" :
                                     nota.status === "REJEITADA" ? "✗ Rejeitada" :
                                     nota.status === "ERRO" ? "✗ Erro" : "..."}
                                  </span>
                                  <button onClick={() => removeNota(nota.id)} className="text-gray-300 active:text-gray-500 p-0.5">
                                    <X size={14} />
                                  </button>
                                </div>
                              </div>
                            ))}
                            {notasDeste.length === 0 && (
                              <p className="text-xs text-gray-400 text-center py-2">Nenhuma NF anexada</p>
                            )}
                          </div>
                        </AccordionSection>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Contest modal */}
      {contestModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 px-4 pb-6">
          <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl">
            <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <MessageSquare size={22} className="text-blue-600" />
            </div>
            <h2 className="text-lg font-black text-gray-900 text-center mb-1">Contestar desconto</h2>
            <p className="text-sm text-gray-500 text-center mb-4">{contestModal.label}</p>
            <textarea
              className="w-full border-2 border-gray-200 rounded-2xl p-3 text-sm resize-none focus:outline-none focus:border-blue-400"
              rows={3}
              placeholder="Descreva o motivo da contestação..."
            />
            <div className="flex gap-3 mt-4">
              <button onClick={() => setContestModal(null)} className="flex-1 py-3.5 border-2 border-gray-200 text-gray-700 font-bold rounded-2xl text-sm">
                Cancelar
              </button>
              <button onClick={() => setContestModal(null)} className="flex-1 py-3.5 bg-blue-600 text-white font-black rounded-2xl text-sm">
                Enviar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ModalAlertasNF */}
      {showAlertasModal && (
        <ModalAlertasNF
          alertas={alertas}
          onReanexar={(fechamentoId) => {
            const periodo = fechamentos.find((f) => f.id === fechamentoId)?.periodo;
            const nfRejeitada = notas.find((n) => n.fechamentoId === fechamentoId && n.status === "REJEITADA");
            setReanexarTarget({ fechamentoId, periodo, motivoRejeicao: nfRejeitada?.motivoRejeicao });
            setShowAlertasModal(false);
          }}
          onClose={() => setShowAlertasModal(false)}
        />
      )}

      {/* ModalReanexarNF */}
      {reanexarTarget && (
        <ModalReanexarNF
          fechamentoId={reanexarTarget.fechamentoId}
          fechamentoPeriodo={reanexarTarget.periodo}
          motivoRejeicao={reanexarTarget.motivoRejeicao}
          onConfirm={handleReanexarConfirm}
          onClose={() => setReanexarTarget(null)}
        />
      )}
    </div>
  );
}

function AccordionSection({
  label, open, onToggle, children,
}: {
  label: string; open: boolean; onToggle: () => void; children: React.ReactNode;
}) {
  return (
    <div className="border-t border-gray-100 first:border-t-0">
      <button
        className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-gray-700 active:bg-gray-100"
        onClick={onToggle}
      >
        {label}
        {open ? <ChevronUp size={15} className="text-gray-400" /> : <ChevronDown size={15} className="text-gray-400" />}
      </button>
      {open && <div className="px-4 pb-4">{children}</div>}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm font-medium text-gray-900">{value}</span>
    </div>
  );
}
