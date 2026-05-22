"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import {
  BookOpen, CheckCircle, Lock, PlayCircle, Clock, Award, ChevronRight,
} from "lucide-react";

interface Modulo {
  id: string;
  titulo: string;
  descricao: string;
  duracao: string;
  totalAulas: number;
  categoria: string;
  obrigatorio: boolean;
  progresso: number; // 0-100
  status: "bloqueado" | "disponivel" | "em_progresso" | "concluido";
  certificado?: boolean;
}

const modulosMock: Modulo[] = [
  {
    id: "boas-vindas",
    titulo: "Boas-vindas ao Cubbo TMS",
    descricao: "Visão geral do sistema, app motorista e fluxo de entregas.",
    duracao: "15 min",
    totalAulas: 4,
    categoria: "Introdução",
    obrigatorio: true,
    progresso: 100,
    status: "concluido",
    certificado: true,
  },
  {
    id: "app-motorista",
    titulo: "Usando o App Motorista",
    descricao: "Como navegar no app, aceitar rotas, registrar entregas e insucessos.",
    duracao: "25 min",
    totalAulas: 6,
    categoria: "Operacional",
    obrigatorio: true,
    progresso: 60,
    status: "em_progresso",
  },
  {
    id: "pod-comprovante",
    titulo: "Comprovante POD e Fotos",
    descricao: "Boas práticas para tirar fotos de entrega e gerar comprovantes.",
    duracao: "12 min",
    totalAulas: 3,
    categoria: "Operacional",
    obrigatorio: true,
    progresso: 0,
    status: "disponivel",
  },
  {
    id: "financeiro",
    titulo: "Financeiro e Fechamentos",
    descricao: "Como ler fechamentos, emitir NF e contestar descontos.",
    duracao: "20 min",
    totalAulas: 5,
    categoria: "Financeiro",
    obrigatorio: false,
    progresso: 0,
    status: "disponivel",
  },
  {
    id: "sla-qualidade",
    titulo: "SLA e Qualidade de Entrega",
    descricao: "Entenda as métricas de desempenho e como melhorá-las.",
    duracao: "18 min",
    totalAulas: 4,
    categoria: "Qualidade",
    obrigatorio: false,
    progresso: 0,
    status: "bloqueado",
  },
  {
    id: "seguranca-carga",
    titulo: "Segurança e Cuidados com a Carga",
    descricao: "Manuseio correto, prevenção de avarias e responsabilidades.",
    duracao: "22 min",
    totalAulas: 5,
    categoria: "Segurança",
    obrigatorio: true,
    progresso: 0,
    status: "bloqueado",
  },
];

const CATEGORIA_COLORS: Record<string, string> = {
  "Introdução": "bg-purple-100 text-purple-700",
  "Operacional": "bg-blue-100 text-blue-700",
  "Financeiro": "bg-green-100 text-green-700",
  "Qualidade": "bg-yellow-100 text-yellow-700",
  "Segurança": "bg-red-100 text-red-700",
};

export default function TreinamentoPage() {
  const [modulos] = useState<Modulo[]>(modulosMock);

  const concluidos = modulos.filter((m) => m.status === "concluido").length;
  const emProgresso = modulos.filter((m) => m.status === "em_progresso").length;
  const totalProgress = Math.round(modulos.reduce((acc, m) => acc + m.progresso, 0) / modulos.length);
  const certificados = modulos.filter((m) => m.certificado).length;

  return (
    <div className="min-h-full bg-gray-50">
      <header className="bg-blue-700 text-white px-4 pt-12 pb-8">
        <h1 className="text-xl font-bold">Treinamentos</h1>
        <p className="text-blue-200 text-sm mt-1">Aprenda e evolua</p>
      </header>

      <div className="px-4 -mt-4 space-y-4 pb-8">
        {/* Progress overview */}
        <div className="bg-white rounded-2xl p-4 border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-bold text-gray-800">Seu progresso geral</p>
            <span className="text-2xl font-black text-blue-600">{totalProgress}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-3 mb-4">
            <div
              className="h-3 bg-blue-600 rounded-full transition-all duration-500"
              style={{ width: `${totalProgress}%` }}
            />
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-green-50 rounded-xl p-2">
              <p className="text-lg font-black text-green-600">{concluidos}</p>
              <p className="text-[10px] text-gray-500">Concluídos</p>
            </div>
            <div className="bg-blue-50 rounded-xl p-2">
              <p className="text-lg font-black text-blue-600">{emProgresso}</p>
              <p className="text-[10px] text-gray-500">Em andamento</p>
            </div>
            <div className="bg-yellow-50 rounded-xl p-2">
              <p className="text-lg font-black text-yellow-600">{certificados}</p>
              <p className="text-[10px] text-gray-500">Certificados</p>
            </div>
          </div>
        </div>

        {/* Module list */}
        <div className="space-y-3">
          {modulos.map((m) => {
            const locked = m.status === "bloqueado";
            const done = m.status === "concluido";
            const inProg = m.status === "em_progresso";

            return (
              <div key={m.id} className={`bg-white rounded-2xl border overflow-hidden ${locked ? "opacity-60 border-gray-100" : "border-gray-100"}`}>
                {locked ? (
                  <div className="p-4">
                    <ModuloContent m={m} locked />
                  </div>
                ) : (
                  <Link href={`/treinamento/${m.id}`} className="block p-4 active:bg-gray-50">
                    <ModuloContent m={m} locked={false} />
                  </Link>
                )}

                {/* Progress bar for in-progress */}
                {inProg && (
                  <div className="px-4 pb-3">
                    <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                      <span>Progresso</span>
                      <span>{m.progresso}%</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-1.5">
                      <div className="h-1.5 bg-blue-500 rounded-full" style={{ width: `${m.progresso}%` }} />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ModuloContent({ m, locked }: { m: Modulo; locked: boolean }) {
  const done = m.status === "concluido";
  const inProg = m.status === "em_progresso";

  return (
    <div className="flex items-start gap-3">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${
        done ? "bg-green-100" : inProg ? "bg-blue-100" : locked ? "bg-gray-100" : "bg-blue-50"
      }`}>
        {done ? (
          <CheckCircle size={24} className="text-green-600" />
        ) : locked ? (
          <Lock size={24} className="text-gray-400" />
        ) : (
          <PlayCircle size={24} className="text-blue-600" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-sm font-bold text-gray-900">{m.titulo}</p>
              {m.obrigatorio && (
                <span className="text-[10px] font-bold bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full">Obrigatório</span>
              )}
              {done && m.certificado && (
                <Award size={14} className="text-yellow-500" />
              )}
            </div>
            <p className="text-xs text-gray-400 mt-1 line-clamp-2">{m.descricao}</p>
          </div>
          {!locked && <ChevronRight size={16} className="text-gray-400 flex-shrink-0 mt-1" />}
        </div>

        <div className="flex items-center gap-3 mt-2">
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${CATEGORIA_COLORS[m.categoria] ?? "bg-gray-100 text-gray-600"}`}>
            {m.categoria}
          </span>
          <div className="flex items-center gap-1 text-xs text-gray-400">
            <Clock size={11} />
            {m.duracao}
          </div>
          <div className="flex items-center gap-1 text-xs text-gray-400">
            <BookOpen size={11} />
            {m.totalAulas} aulas
          </div>
        </div>
      </div>
    </div>
  );
}
