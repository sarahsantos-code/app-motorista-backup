"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, Clock, Phone, FileText, PenLine, Zap, AlertTriangle, XCircle, RefreshCw, LogOut } from "lucide-react";
import { Logo } from "@/components/Logo";

interface PreCadastro {
  id: string;
  nome: string;
  cpf: string;
  status: "PENDENTE" | "APROVADO" | "REJEITADO" | "CORRECAO";
  dataCadastro: string;
  observacaoInterna?: string;
}

const ETAPAS = [
  { icon: FileText,   label: "Pré-cadastro enviado",     detalhe: "Seus dados foram recebidos" },
  { icon: Clock,      label: "Análise de documentos",    detalhe: "Nossa equipe está revisando" },
  { icon: Phone,      label: "Contato da equipe",        detalhe: "Você receberá uma ligação" },
  { icon: PenLine,    label: "Contrato e treinamento",   detalhe: "Assinatura e integração" },
  { icon: Zap,        label: "Conta ativada!",           detalhe: "Pronto para entregar" },
];

function etapaAtual(status: PreCadastro["status"]): number {
  if (status === "APROVADO") return 5;
  if (status === "CORRECAO") return 1;
  return 1; // PENDENTE
}

export default function StatusCadastroPage() {
  const router = useRouter();
  const [cadastro, setCadastro] = useState<PreCadastro | null>(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(false);

  async function carregar() {
    setLoading(true);
    setErro(false);
    try {
      const cpf = localStorage.getItem("motorista_cpf") ?? "";
      const dashUrl = process.env.NEXT_PUBLIC_DASHBOARD_URL ?? "http://localhost:3002";
      const res = await fetch(`${dashUrl}/api/pre-cadastros?cpf=${cpf}`);
      if (res.ok) {
        const data = await res.json();
        setCadastro(data);
      } else {
        setErro(true);
      }
    } catch {
      setErro(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { carregar(); }, []);

  function handleSair() {
    document.cookie = "token=; path=/; max-age=0";
    localStorage.clear();
    router.replace("/login");
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-blue-700 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (erro || !cadastro) {
    return (
      <div className="min-h-screen bg-blue-700 flex flex-col items-center justify-center px-6 text-center gap-4">
        <AlertTriangle size={40} className="text-yellow-300" />
        <p className="text-white font-bold text-lg">Não conseguimos buscar seu status</p>
        <p className="text-blue-200 text-sm">Verifique sua conexão e tente novamente.</p>
        <button onClick={carregar} className="mt-2 flex items-center gap-2 bg-white text-blue-700 font-bold px-6 py-3 rounded-2xl">
          <RefreshCw size={16} /> Tentar novamente
        </button>
        <button onClick={handleSair} className="text-blue-300 text-sm underline">Sair</button>
      </div>
    );
  }

  const etapa = etapaAtual(cadastro.status);
  const isRejeitado = cadastro.status === "REJEITADO";
  const isCorrecao = cadastro.status === "CORRECAO";

  return (
    <div className="min-h-screen bg-gray-50">
      <div className={`px-5 pt-12 pb-8 ${isRejeitado ? "bg-red-700" : "bg-blue-700"}`}>
        <div className="flex items-center justify-between mb-6">
          <Logo size="medium" variant="white" />
          <button onClick={handleSair} className="flex items-center gap-1.5 text-white/70 text-xs">
            <LogOut size={14} /> Sair
          </button>
        </div>
        <p className="text-blue-200 text-sm">Olá, {cadastro.nome.split(" ")[0]}!</p>
        <h1 className="text-white text-2xl font-black mt-1">
          {isRejeitado ? "Cadastro não aprovado" : isCorrecao ? "Correção necessária" : "Cadastro em análise"}
        </h1>
        <p className="text-blue-200 text-sm mt-1">
          {isRejeitado
            ? "Infelizmente não foi possível aprovar seu cadastro."
            : isCorrecao
            ? "Precisamos que você corrija algumas informações."
            : "Acompanhe abaixo o andamento do seu processo."}
        </p>
      </div>

      <div className="px-5 py-6 space-y-4">
        {/* Status banner especial */}
        {isCorrecao && (
          <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 flex items-start gap-3">
            <AlertTriangle size={20} className="text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-amber-800 text-sm">Correção necessária</p>
              <p className="text-amber-700 text-sm mt-0.5">
                {cadastro.observacaoInterna ?? "Nossa equipe entrará em contato para orientações."}
              </p>
            </div>
          </div>
        )}

        {isRejeitado && (
          <div className="bg-red-50 border-2 border-red-300 rounded-2xl p-4 flex items-start gap-3">
            <XCircle size={20} className="text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-red-800 text-sm">Cadastro rejeitado</p>
              <p className="text-red-700 text-sm mt-0.5">
                {cadastro.observacaoInterna ?? "Para mais informações, entre em contato com nossa equipe."}
              </p>
            </div>
          </div>
        )}

        {/* Timeline */}
        {!isRejeitado && (
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-5">Etapas do processo</p>
            <div className="space-y-0">
              {ETAPAS.map((e, i) => {
                const feito = i < etapa;
                const atual = i === etapa && etapa < ETAPAS.length;
                const pendente = i > etapa;
                const Icon = e.icon;

                return (
                  <div key={i} className="flex gap-4">
                    {/* linha vertical + ícone */}
                    <div className="flex flex-col items-center">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 z-10 ${
                        feito ? "bg-green-500" : atual ? "bg-blue-600" : "bg-gray-100"
                      }`}>
                        {feito
                          ? <CheckCircle size={18} className="text-white" />
                          : <Icon size={16} className={atual ? "text-white" : "text-gray-400"} />
                        }
                      </div>
                      {i < ETAPAS.length - 1 && (
                        <div className={`w-0.5 h-8 ${feito ? "bg-green-300" : "bg-gray-200"}`} />
                      )}
                    </div>
                    {/* texto */}
                    <div className="pb-2 pt-1.5">
                      <p className={`text-sm font-semibold ${
                        feito ? "text-green-700" : atual ? "text-blue-700" : "text-gray-400"
                      }`}>
                        {e.label}
                        {atual && <span className="ml-2 text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold uppercase">Atual</span>}
                      </p>
                      {!pendente && (
                        <p className={`text-xs mt-0.5 ${feito ? "text-green-500" : atual ? "text-blue-400" : "text-gray-300"}`}>
                          {e.detalhe}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Info card */}
        {!isRejeitado && !isCorrecao && (
          <div className="bg-blue-50 rounded-2xl p-4">
            <p className="text-blue-700 text-sm font-semibold">Prazo estimado</p>
            <p className="text-blue-600 text-sm mt-0.5">Análise realizada em até <strong>2 dias úteis</strong> após o envio.</p>
            <p className="text-blue-500 text-xs mt-2">Cadastro enviado em {new Date(cadastro.dataCadastro).toLocaleDateString("pt-BR")}</p>
          </div>
        )}

        <button
          onClick={carregar}
          className="w-full flex items-center justify-center gap-2 py-3.5 border-2 border-gray-200 rounded-2xl text-sm font-semibold text-gray-600 bg-white active:bg-gray-50"
        >
          <RefreshCw size={15} /> Atualizar status
        </button>

        <button onClick={handleSair} className="w-full text-center text-sm text-gray-400 py-2">
          Sair da conta
        </button>
      </div>
    </div>
  );
}
