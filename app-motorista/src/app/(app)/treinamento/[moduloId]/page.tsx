"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft, PlayCircle, CheckCircle, Award, ChevronRight,
  ChevronLeft, X, Star,
} from "lucide-react";

interface Aula {
  id: string;
  titulo: string;
  duracao: string;
  tipo: "video" | "texto" | "quiz";
  concluida: boolean;
}

interface QuizQuestion {
  pergunta: string;
  opcoes: string[];
  correta: number;
}

const MODULOS_DATA: Record<string, {
  titulo: string;
  descricao: string;
  duracao: string;
  categoria: string;
  aulas: Aula[];
  quiz: QuizQuestion[];
}> = {
  "boas-vindas": {
    titulo: "Boas-vindas ao Cubbo TMS",
    descricao: "Visão geral do sistema e fluxo de entregas.",
    duracao: "15 min",
    categoria: "Introdução",
    aulas: [
      { id: "a1", titulo: "O que é o Cubbo TMS?", duracao: "3 min", tipo: "video", concluida: true },
      { id: "a2", titulo: "Seu papel como motorista parceiro", duracao: "4 min", tipo: "video", concluida: true },
      { id: "a3", titulo: "Fluxo completo de uma entrega", duracao: "5 min", tipo: "video", concluida: true },
      { id: "a4", titulo: "Avaliação do módulo", duracao: "3 min", tipo: "quiz", concluida: true },
    ],
    quiz: [
      {
        pergunta: "Qual é o principal objetivo do aplicativo do motorista?",
        opcoes: ["Calcular salário", "Gerenciar rotas e registrar entregas", "Enviar mensagens para clientes", "Editar pedidos"],
        correta: 1,
      },
      {
        pergunta: "O que significa SLA no contexto de entregas?",
        opcoes: ["Sistema de Localização Avançada", "Taxa de sucesso de entrega no prazo", "Tipo de veículo permitido", "Código de rastreio"],
        correta: 1,
      },
    ],
  },
  "app-motorista": {
    titulo: "Usando o App Motorista",
    descricao: "Navegação, rotas, entregas e insucessos.",
    duracao: "25 min",
    categoria: "Operacional",
    aulas: [
      { id: "a1", titulo: "Navegando pelo app", duracao: "4 min", tipo: "video", concluida: true },
      { id: "a2", titulo: "Aceitando e iniciando uma rota", duracao: "5 min", tipo: "video", concluida: true },
      { id: "a3", titulo: "Confirmando uma entrega", duracao: "6 min", tipo: "video", concluida: false },
      { id: "a4", titulo: "Registrando insucessos", duracao: "5 min", tipo: "video", concluida: false },
      { id: "a5", titulo: "Torre de controle e chat", duracao: "3 min", tipo: "texto", concluida: false },
      { id: "a6", titulo: "Avaliação do módulo", duracao: "2 min", tipo: "quiz", concluida: false },
    ],
    quiz: [
      {
        pergunta: "Qual informação é obrigatória para confirmar uma entrega?",
        opcoes: ["Assinatura digital", "Foto da entrega", "Número do CPF do destinatário", "Código de rota"],
        correta: 1,
      },
      {
        pergunta: "Quando devo registrar um insucesso?",
        opcoes: [
          "Quando não consigo encontrar o endereço ou o destinatário não recebe",
          "Quando o pacote está pesado",
          "Quando não há sinal de GPS",
          "Quando o app travar",
        ],
        correta: 0,
      },
      {
        pergunta: "O que é o comprovante POD?",
        opcoes: [
          "Um tipo de veículo",
          "Prova de Entrega — imagem com data, hora e GPS",
          "Código de produto",
          "Pedido online do destinatário",
        ],
        correta: 1,
      },
    ],
  },
  "pod-comprovante": {
    titulo: "Comprovante POD e Fotos",
    descricao: "Boas práticas para fotos de entrega.",
    duracao: "12 min",
    categoria: "Operacional",
    aulas: [
      { id: "a1", titulo: "O que é o POD e por que importa", duracao: "4 min", tipo: "video", concluida: false },
      { id: "a2", titulo: "Como tirar uma boa foto", duracao: "5 min", tipo: "texto", concluida: false },
      { id: "a3", titulo: "Quiz POD", duracao: "3 min", tipo: "quiz", concluida: false },
    ],
    quiz: [
      {
        pergunta: "Qual é a melhor posição para fotografar a entrega?",
        opcoes: ["De cima para baixo", "Com o produto e o número do endereço visíveis", "Muito próximo do produto", "Com o rosto do destinatário"],
        correta: 1,
      },
    ],
  },
};

const PASS_SCORE = 70;

export default function ModuloPage() {
  const params = useParams();
  const router = useRouter();
  const moduloId = params.moduloId as string;
  const modulo = MODULOS_DATA[moduloId];

  const [activeAulaIdx, setActiveAulaIdx] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<(number | null)[]>([]);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [showCertificate, setShowCertificate] = useState(false);
  const [aulasConcluidas, setAulasConcluidas] = useState<Set<string>>(
    new Set(modulo?.aulas.filter((a) => a.concluida).map((a) => a.id) ?? [])
  );

  if (!modulo) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4 px-4">
        <p className="text-gray-500 text-center">Módulo não encontrado</p>
        <button onClick={() => router.back()} className="text-blue-600 font-semibold">Voltar</button>
      </div>
    );
  }

  const aulas = modulo.aulas;
  const activeAula = aulas[activeAulaIdx];
  const totalConcluidas = aulasConcluidas.size;
  const progress = Math.round((totalConcluidas / aulas.length) * 100);

  function markAulaConcluidaAndNext() {
    const next = new Set(aulasConcluidas);
    next.add(activeAula.id);
    setAulasConcluidas(next);
    if (activeAula.tipo === "quiz") {
      setShowQuiz(true);
      setQuizAnswers(new Array(modulo.quiz.length).fill(null));
      return;
    }
    if (activeAulaIdx < aulas.length - 1) {
      setActiveAulaIdx(activeAulaIdx + 1);
    }
  }

  function handleQuizSubmit() {
    setQuizSubmitted(true);
  }

  const quizScore = quizSubmitted
    ? Math.round(
        (quizAnswers.filter((a, i) => a === modulo.quiz[i]?.correta).length / modulo.quiz.length) * 100
      )
    : 0;
  const quizPassed = quizScore >= PASS_SCORE;

  function handleQuizRetry() {
    setQuizAnswers(new Array(modulo.quiz.length).fill(null));
    setQuizSubmitted(false);
  }

  if (showCertificate) {
    return (
      <div className="min-h-screen bg-blue-700 flex flex-col items-center justify-center px-6 text-center">
        <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl">
          <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Award size={40} className="text-yellow-500" />
          </div>
          <h1 className="text-xl font-black text-gray-900 mb-2">Certificado Emitido!</h1>
          <p className="text-sm text-gray-500 mb-1">Módulo concluído com sucesso</p>
          <p className="text-base font-bold text-gray-800 mb-4">{modulo.titulo}</p>
          <div className="flex gap-1 justify-center mb-4">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star key={s} size={18} className="text-yellow-400 fill-yellow-400" />
            ))}
          </div>
          <p className="text-xs text-gray-400 mb-6">
            {new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })}
          </p>
          <button
            onClick={() => router.push("/treinamento")}
            className="w-full py-3.5 bg-blue-600 text-white font-bold rounded-2xl"
          >
            Ver todos os módulos
          </button>
        </div>
      </div>
    );
  }

  if (showQuiz) {
    return (
      <div className="min-h-full bg-gray-50">
        <header className="bg-blue-700 text-white px-4 pt-12 pb-5 flex items-center gap-3">
          <button onClick={() => setShowQuiz(false)} className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
            <X size={16} />
          </button>
          <div>
            <h1 className="text-lg font-bold">Avaliação</h1>
            <p className="text-blue-200 text-xs">{modulo.titulo}</p>
          </div>
        </header>

        <div className="px-4 py-4 space-y-6 pb-8">
          {!quizSubmitted ? (
            <>
              {modulo.quiz.map((q, qi) => (
                <div key={qi} className="bg-white rounded-2xl p-4 border border-gray-100">
                  <p className="text-sm font-bold text-gray-900 mb-3">
                    {qi + 1}. {q.pergunta}
                  </p>
                  <div className="space-y-2">
                    {q.opcoes.map((op, oi) => (
                      <button
                        key={oi}
                        onClick={() => {
                          const next = [...quizAnswers];
                          next[qi] = oi;
                          setQuizAnswers(next);
                        }}
                        className={`w-full text-left px-4 py-3 rounded-xl border-2 text-sm font-medium transition-colors ${
                          quizAnswers[qi] === oi
                            ? "border-blue-500 bg-blue-50 text-blue-700"
                            : "border-gray-200 text-gray-700 active:bg-gray-50"
                        }`}
                      >
                        {op}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <button
                onClick={handleQuizSubmit}
                disabled={quizAnswers.some((a) => a === null)}
                className="w-full py-4 bg-blue-600 text-white font-bold rounded-2xl disabled:opacity-50"
              >
                Enviar respostas
              </button>
            </>
          ) : (
            <div className="bg-white rounded-3xl p-6 border border-gray-100 text-center">
              {quizPassed ? (
                <>
                  <CheckCircle size={48} className="text-green-500 mx-auto mb-3" />
                  <h2 className="text-xl font-black text-gray-900 mb-1">Parabéns!</h2>
                  <p className="text-gray-500 mb-2">Você acertou {quizScore}% das questões</p>
                  <div className="flex gap-1 justify-center mb-6">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} size={18} className={`${quizScore >= s * 20 ? "text-yellow-400 fill-yellow-400" : "text-gray-200 fill-gray-200"}`} />
                    ))}
                  </div>
                  <button
                    onClick={() => setShowCertificate(true)}
                    className="w-full py-4 bg-green-600 text-white font-bold rounded-2xl flex items-center justify-center gap-2"
                  >
                    <Award size={18} />
                    Ver certificado
                  </button>
                </>
              ) : (
                <>
                  <X size={48} className="text-red-400 mx-auto mb-3" />
                  <h2 className="text-xl font-black text-gray-900 mb-1">Quase lá!</h2>
                  <p className="text-gray-500 mb-2">Você acertou {quizScore}% — mínimo {PASS_SCORE}%</p>
                  <p className="text-sm text-gray-400 mb-6">Revise o conteúdo e tente novamente.</p>
                  <button
                    onClick={handleQuizRetry}
                    className="w-full py-4 bg-blue-600 text-white font-bold rounded-2xl"
                  >
                    Tentar novamente
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-gray-50">
      <header className="bg-blue-700 text-white px-4 pt-12 pb-5">
        <div className="flex items-center gap-3 mb-3">
          <button onClick={() => router.back()} className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
            <ArrowLeft size={16} />
          </button>
          <div className="flex-1">
            <h1 className="text-base font-bold leading-tight">{modulo.titulo}</h1>
            <p className="text-blue-200 text-xs mt-0.5">{modulo.categoria} · {modulo.duracao}</p>
          </div>
        </div>
        {/* Progress */}
        <div className="flex items-center gap-2">
          <div className="flex-1 bg-white/20 rounded-full h-2">
            <div className="h-2 bg-white rounded-full transition-all" style={{ width: `${progress}%` }} />
          </div>
          <span className="text-xs text-blue-200 font-semibold">{progress}%</span>
        </div>
      </header>

      <div className="px-4 py-4 space-y-4 pb-8">
        {/* Current lesson content */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          {activeAula.tipo === "video" && (
            <div className="bg-gray-900 aspect-video flex items-center justify-center">
              <div className="text-center">
                <PlayCircle size={52} className="text-white mx-auto mb-2" />
                <p className="text-white text-sm">{activeAula.titulo}</p>
                <p className="text-gray-400 text-xs mt-1">{activeAula.duracao}</p>
              </div>
            </div>
          )}
          {activeAula.tipo === "texto" && (
            <div className="p-5">
              <h2 className="text-base font-bold text-gray-900 mb-3">{activeAula.titulo}</h2>
              <p className="text-sm text-gray-600 leading-relaxed">
                Conteúdo de texto da aula estará disponível aqui. Este é um espaço para aprendizado detalhado sobre o tema abordado nesta lição.
              </p>
            </div>
          )}
          {activeAula.tipo === "quiz" && (
            <div className="p-5 flex flex-col items-center gap-3">
              <CheckCircle size={40} className="text-blue-600" />
              <p className="text-base font-bold text-gray-900">Avaliação do módulo</p>
              <p className="text-sm text-gray-500 text-center">Responda {modulo.quiz.length} perguntas para concluir o módulo. Nota mínima: {PASS_SCORE}%</p>
            </div>
          )}
          <div className="px-4 pb-4 pt-2">
            <p className="text-xs font-semibold text-gray-500 mb-0.5">Aula {activeAulaIdx + 1} de {aulas.length}</p>
            <p className="text-sm font-bold text-gray-900">{activeAula.titulo}</p>
          </div>
        </div>

        {/* Nav buttons */}
        <div className="flex gap-3">
          <button
            onClick={() => setActiveAulaIdx(Math.max(0, activeAulaIdx - 1))}
            disabled={activeAulaIdx === 0}
            className="flex items-center gap-2 px-4 py-3 border-2 border-gray-200 rounded-2xl text-sm font-semibold text-gray-600 disabled:opacity-40"
          >
            <ChevronLeft size={16} /> Anterior
          </button>
          <button
            onClick={markAulaConcluidaAndNext}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-blue-600 text-white rounded-2xl text-sm font-bold active:bg-blue-700"
          >
            {aulasConcluidas.has(activeAula.id) && activeAulaIdx < aulas.length - 1 ? (
              <><ChevronRight size={16} /> Próxima aula</>
            ) : activeAula.tipo === "quiz" ? (
              <><CheckCircle size={16} /> Fazer avaliação</>
            ) : (
              <><CheckCircle size={16} /> Concluir e avançar</>
            )}
          </button>
        </div>

        {/* Aula list */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <p className="px-4 pt-4 pb-2 text-xs font-bold text-gray-500 uppercase tracking-wide">Aulas do módulo</p>
          <div className="divide-y divide-gray-50">
            {aulas.map((aula, i) => {
              const done = aulasConcluidas.has(aula.id);
              return (
                <button
                  key={aula.id}
                  onClick={() => setActiveAulaIdx(i)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                    i === activeAulaIdx ? "bg-blue-50" : "active:bg-gray-50"
                  }`}
                >
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold ${
                    done ? "bg-green-100 text-green-600" : i === activeAulaIdx ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-500"
                  }`}>
                    {done ? <CheckCircle size={14} /> : i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${i === activeAulaIdx ? "text-blue-700 font-bold" : "text-gray-800"}`}>
                      {aula.titulo}
                    </p>
                    <p className="text-xs text-gray-400">{aula.duracao}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
