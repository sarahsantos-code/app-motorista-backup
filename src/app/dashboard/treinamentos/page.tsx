"use client";

import { useState } from "react";
import {
  BookOpen, Plus, Pencil, Trash2, BarChart2, Users, CheckCircle,
  ChevronDown, ChevronUp, Search, Eye,
} from "lucide-react";
import { StatCard } from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

interface Modulo {
  id: string;
  titulo: string;
  categoria: string;
  duracao: string;
  totalAulas: number;
  obrigatorio: boolean;
  ativo: boolean;
  totalMotoristas: number;
  concluidos: number;
  emProgresso: number;
}

const modulosMock: Modulo[] = [
  { id: "1", titulo: "Boas-vindas ao Cubbo TMS", categoria: "Introdução", duracao: "15 min", totalAulas: 4, obrigatorio: true, ativo: true, totalMotoristas: 45, concluidos: 42, emProgresso: 2 },
  { id: "2", titulo: "Usando o App Motorista", categoria: "Operacional", duracao: "25 min", totalAulas: 6, obrigatorio: true, ativo: true, totalMotoristas: 45, concluidos: 28, emProgresso: 10 },
  { id: "3", titulo: "Comprovante POD e Fotos", categoria: "Operacional", duracao: "12 min", totalAulas: 3, obrigatorio: true, ativo: true, totalMotoristas: 45, concluidos: 15, emProgresso: 12 },
  { id: "4", titulo: "Financeiro e Fechamentos", categoria: "Financeiro", duracao: "20 min", totalAulas: 5, obrigatorio: false, ativo: true, totalMotoristas: 45, concluidos: 8, emProgresso: 5 },
  { id: "5", titulo: "SLA e Qualidade de Entrega", categoria: "Qualidade", duracao: "18 min", totalAulas: 4, obrigatorio: false, ativo: false, totalMotoristas: 0, concluidos: 0, emProgresso: 0 },
  { id: "6", titulo: "Segurança e Cuidados com a Carga", categoria: "Segurança", duracao: "22 min", totalAulas: 5, obrigatorio: true, ativo: false, totalMotoristas: 0, concluidos: 0, emProgresso: 0 },
];

interface MotoristaProgresso {
  nome: string;
  placa: string;
  completados: number;
  total: number;
  ultimaAtividade: string;
}

const motoristasProgressoMock: MotoristaProgresso[] = [
  { nome: "Roberto Ferreira", placa: "ABC-1D34", completados: 4, total: 4, ultimaAtividade: "Há 2 dias" },
  { nome: "Marcos Oliveira", placa: "DEF-2E56", completados: 2, total: 4, ultimaAtividade: "Ontem" },
  { nome: "Paulo Santos", placa: "GHI-3F78", completados: 4, total: 4, ultimaAtividade: "Hoje" },
  { nome: "Lucas Almeida", placa: "JKL-4G90", completados: 0, total: 4, ultimaAtividade: "Nunca" },
  { nome: "Thiago Ramos", placa: "MNO-5H12", completados: 1, total: 4, ultimaAtividade: "Há 5 dias" },
];

const CATEGORIA_COLORS: Record<string, string> = {
  "Introdução": "bg-purple-100 text-purple-700",
  "Operacional": "bg-blue-100 text-blue-700",
  "Financeiro": "bg-green-100 text-green-700",
  "Qualidade": "bg-yellow-100 text-yellow-700",
  "Segurança": "bg-red-100 text-red-700",
};

export default function TreinamentosAdminPage() {
  const [activeTab, setActiveTab] = useState<"modulos" | "progresso">("modulos");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);

  const totalObrigatorios = modulosMock.filter((m) => m.obrigatorio && m.ativo).length;
  const mediaConclucao = Math.round(
    modulosMock.filter((m) => m.ativo && m.totalMotoristas > 0)
      .reduce((acc, m) => acc + (m.concluidos / m.totalMotoristas) * 100, 0) /
    modulosMock.filter((m) => m.ativo && m.totalMotoristas > 0).length
  );
  const motoristasCompletos = motoristasProgressoMock.filter((m) => m.completados === m.total).length;

  const filteredModulos = modulosMock.filter((m) =>
    !search || m.titulo.toLowerCase().includes(search.toLowerCase()) || m.categoria.toLowerCase().includes(search.toLowerCase())
  );

  const filteredMotoristas = motoristasProgressoMock.filter((m) =>
    !search || m.nome.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Treinamentos</h1>
          <p className="text-sm text-gray-500 mt-1">Gerencie módulos e acompanhe o progresso</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          <Plus size={16} />
          Novo módulo
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard title="Módulos ativos" value={modulosMock.filter((m) => m.ativo).length} subtitle="publicados" icon={BookOpen} color="blue" />
        <StatCard title="Obrigatórios" value={totalObrigatorios} subtitle="para todos" icon={CheckCircle} color="red" />
        <StatCard title="Conclusão média" value={`${mediaConclucao}%`} subtitle="dos motoristas" icon={BarChart2} color={mediaConclucao >= 80 ? "green" : "yellow"} />
        <StatCard title="Motoristas ok" value={motoristasCompletos} subtitle={`de ${motoristasProgressoMock.length}`} icon={Users} color="green" />
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        {(["modulos", "progresso"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors",
              activeTab === tab ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-700"
            )}
          >
            {tab === "modulos" ? "Módulos" : "Progresso por motorista"}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder={activeTab === "modulos" ? "Buscar módulo..." : "Buscar motorista..."}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300"
        />
      </div>

      {activeTab === "modulos" && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Módulo</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden md:table-cell">Categoria</th>
                <th className="text-center px-4 py-3 font-semibold text-gray-600">Conclusão</th>
                <th className="text-center px-4 py-3 font-semibold text-gray-600 hidden sm:table-cell">Status</th>
                <th className="text-center px-4 py-3 font-semibold text-gray-600">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredModulos.map((m) => {
                const isExpanded = expandedId === m.id;
                const pct = m.totalMotoristas > 0 ? Math.round((m.concluidos / m.totalMotoristas) * 100) : 0;
                return (
                  <>
                    <tr key={m.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <button className="flex items-center gap-2 text-left" onClick={() => setExpandedId(isExpanded ? null : m.id)}>
                          <div>
                            <p className="font-medium text-gray-900 leading-tight">{m.titulo}</p>
                            <p className="text-xs text-gray-400">{m.duracao} · {m.totalAulas} aulas</p>
                          </div>
                          {isExpanded ? <ChevronUp size={14} className="text-gray-400" /> : <ChevronDown size={14} className="text-gray-400" />}
                        </button>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <span className={cn("text-xs font-semibold px-2 py-0.5 rounded-full", CATEGORIA_COLORS[m.categoria] ?? "bg-gray-100 text-gray-600")}>
                          {m.categoria}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex flex-col items-center gap-1">
                          <span className={cn("text-sm font-bold", pct >= 80 ? "text-green-600" : pct >= 50 ? "text-yellow-600" : "text-red-500")}>
                            {pct}%
                          </span>
                          <div className="w-16 bg-gray-100 rounded-full h-1.5">
                            <div className={cn("h-1.5 rounded-full", pct >= 80 ? "bg-green-500" : pct >= 50 ? "bg-yellow-500" : "bg-red-400")} style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center hidden sm:table-cell">
                        <Badge className={m.ativo ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}>
                          {m.ativo ? "Ativo" : "Inativo"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-2">
                          <button className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"><Pencil size={14} /></button>
                          <button className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr key={`${m.id}-exp`}>
                        <td colSpan={5} className="px-4 pb-4 bg-gray-50">
                          <div className="grid grid-cols-3 gap-4 text-center pt-2">
                            <div>
                              <p className="text-2xl font-black text-green-600">{m.concluidos}</p>
                              <p className="text-xs text-gray-400">Concluídos</p>
                            </div>
                            <div>
                              <p className="text-2xl font-black text-blue-600">{m.emProgresso}</p>
                              <p className="text-xs text-gray-400">Em andamento</p>
                            </div>
                            <div>
                              <p className="text-2xl font-black text-gray-500">{m.totalMotoristas - m.concluidos - m.emProgresso}</p>
                              <p className="text-xs text-gray-400">Não iniciados</p>
                            </div>
                          </div>
                          {m.obrigatorio && (
                            <p className="text-xs text-red-500 font-semibold mt-2">* Módulo obrigatório — todos os motoristas devem concluir</p>
                          )}
                        </td>
                      </tr>
                    )}
                  </>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === "progresso" && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Motorista</th>
                <th className="text-center px-4 py-3 font-semibold text-gray-600">Progresso</th>
                <th className="text-center px-4 py-3 font-semibold text-gray-600 hidden sm:table-cell">Última atividade</th>
                <th className="text-center px-4 py-3 font-semibold text-gray-600">Detalhe</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredMotoristas.map((m) => {
                const pct = Math.round((m.completados / m.total) * 100);
                const done = m.completados === m.total;
                return (
                  <tr key={m.nome} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{m.nome}</p>
                      <p className="text-xs text-gray-400 font-mono">{m.placa}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col items-center gap-1">
                        <div className="flex items-center gap-1.5">
                          <span className={cn("text-sm font-bold", done ? "text-green-600" : pct > 0 ? "text-blue-600" : "text-gray-400")}>
                            {m.completados}/{m.total}
                          </span>
                          {done && <CheckCircle size={14} className="text-green-500" />}
                        </div>
                        <div className="w-20 bg-gray-100 rounded-full h-1.5">
                          <div className={cn("h-1.5 rounded-full", done ? "bg-green-500" : "bg-blue-500")} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center text-xs text-gray-500 hidden sm:table-cell">{m.ultimaAtividade}</td>
                    <td className="px-4 py-3 text-center">
                      <button className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                        <Eye size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* New module modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Novo módulo</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Título</label>
                <input type="text" placeholder="Título do módulo" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Categoria</label>
                <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300">
                  {Object.keys(CATEGORIA_COLORS).map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Duração</label>
                  <input type="text" placeholder="Ex: 20 min" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300" />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Nº de aulas</label>
                  <input type="number" placeholder="5" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300" />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input type="checkbox" className="rounded" />
                Módulo obrigatório
              </label>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 font-medium">Cancelar</button>
              <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700">Criar módulo</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
