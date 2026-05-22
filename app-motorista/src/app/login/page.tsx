"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { Logo } from "@/components/Logo";
import { cpfMask } from "@/lib/cpf";

function generateToken(cpf: string) {
  return btoa(`${cpf}:${Date.now()}`);
}

export default function LoginPage() {
  const router = useRouter();
  const [cpfDigits, setCpfDigits] = useState("");
  const [senha, setSenha] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [manterConectado, setManterConectado] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const hasCookie = document.cookie.split(";").some((c) => c.trim().startsWith("token="));
    const hasLocal = !!localStorage.getItem("motorista_token");
    if (hasCookie || hasLocal) {
      if (!hasCookie && hasLocal) {
        const token = localStorage.getItem("motorista_token")!;
        document.cookie = `token=${token}; path=/; max-age=604800`;
      }
      router.replace("/rotas");
    }
  }, [router]);

  const cpfDisplay = cpfMask(cpfDigits);
  const rawCPF = cpfDigits;
  const cpfCompleto = rawCPF.length === 11;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!cpfCompleto) {
      setError("Digite o CPF completo.");
      return;
    }

    if (senha.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres.");
      return;
    }

    setLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 600));

      const dashUrl = process.env.NEXT_PUBLIC_DASHBOARD_URL ?? "http://localhost:3000";
      let preCadastroStatus: string | null = null;
      try {
        const res = await fetch(`${dashUrl}/api/pre-cadastros?cpf=${rawCPF}`);
        if (res.ok) {
          const data = await res.json();
          if (data && data.status) preCadastroStatus = data.status;
        }
      } catch { /* API indisponível — segue fluxo normal */ }

      const token = generateToken(rawCPF);
      const maxAge = manterConectado ? 604800 : 0;
      document.cookie = `token=${token}; path=/; max-age=${maxAge}`;
      localStorage.setItem("motorista_token", token);
      localStorage.setItem("motorista_cpf", rawCPF);

      if (preCadastroStatus && preCadastroStatus !== "APROVADO") {
        router.replace("/status-cadastro");
      } else {
        router.replace("/rotas");
      }
    } catch {
      setError("Erro ao autenticar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-blue-700 flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-10">
          <div className="w-36 h-20 bg-white rounded-3xl flex items-center justify-center mb-5 shadow-2xl shadow-blue-900/40 px-5">
            <Logo size="large" variant="default" />
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Cubbo Driver</h1>
          <p className="text-blue-300 text-sm mt-1.5 font-medium">Plataforma de Entregas</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* CPF */}
          <div>
            <label className="block text-xs font-bold text-blue-200 uppercase tracking-widest mb-2">
              CPF
            </label>
            <div className="relative">
              <input
                type="text"
                inputMode="numeric"
                value={cpfDisplay}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, "").slice(0, 11);
                  setCpfDigits(digits);
                  setError("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Backspace") {
                    e.preventDefault();
                    setCpfDigits((p) => p.slice(0, -1));
                    setError("");
                  }
                }}
                className={`w-full bg-white/15 border-2 text-white placeholder-blue-400 rounded-2xl px-5 py-4 pr-12 text-lg font-mono focus:outline-none focus:bg-white/20 transition-all ${
                  cpfCompleto
                    ? "border-green-400 focus:border-green-400"
                    : "border-white/20 focus:border-white/60"
                }`}
                autoComplete="username"
              />
              {cpfCompleto && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                  <CheckCircle size={20} className="text-green-400" />
                </div>
              )}
            </div>
          </div>

          {/* Senha */}
          <div>
            <label className="block text-xs font-bold text-blue-200 uppercase tracking-widest mb-2">
              Senha
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Mínimo 6 caracteres"
                value={senha}
                onChange={(e) => { setSenha(e.target.value); setError(""); }}
                className="w-full bg-white/15 border-2 border-white/20 text-white placeholder-blue-400 rounded-2xl px-5 py-4 pr-14 text-lg focus:outline-none focus:border-white/60 focus:bg-white/20 transition-all"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-blue-300 hover:text-white p-1"
              >
                {showPassword ? <EyeOff size={22} /> : <Eye size={22} />}
              </button>
            </div>
          </div>

          {/* Manter conectado */}
          <label className="flex items-center gap-3 cursor-pointer select-none">
            <div
              onClick={() => setManterConectado((v) => !v)}
              className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                manterConectado ? "bg-white border-white" : "bg-transparent border-white/40"
              }`}
            >
              {manterConectado && (
                <svg className="w-4 h-4 text-blue-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
            <span className="text-sm text-blue-200">Manter conectado por 7 dias</span>
          </label>

          {/* Erro */}
          {error && (
            <div className="bg-red-500/20 border border-red-400/40 rounded-2xl px-4 py-3 flex items-center gap-2">
              <AlertCircle size={16} className="text-red-300 flex-shrink-0" />
              <p className="text-red-200 text-sm font-medium">{error}</p>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || !cpfCompleto || senha.length < 6}
            className="w-full bg-white text-blue-700 font-black py-4 rounded-2xl text-lg flex items-center justify-center gap-2.5 disabled:opacity-50 active:scale-[0.98] transition-all shadow-lg shadow-blue-900/30 mt-2"
          >
            {loading ? <Loader2 size={22} className="animate-spin" /> : null}
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <div className="mt-6 text-center space-y-3">
          <p className="text-blue-300 text-sm">
            Ainda não tem cadastro?{" "}
            <Link href="/cadastro" className="text-white font-bold underline underline-offset-2">
              Cadastre-se aqui
            </Link>
          </p>
          <p className="text-blue-400 text-xs leading-relaxed">
            Problemas para acessar?{" "}
            <Link href="/pre-cadastro" className="text-blue-300 underline underline-offset-2">
              Faça seu pré-cadastro
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
