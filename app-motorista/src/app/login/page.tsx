"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { Logo } from "@/components/Logo";
import { formatarCPF } from "@/lib/cpf";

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

  const rawCPF = cpfDigits;
  const cpfCompleto = rawCPF.length === 11;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!cpfCompleto) {
      setError("Digite o CPF completo (11 dígitos).");
      return;
    }

    if (senha.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres.");
      return;
    }

    setLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 600));

      const dashUrl = process.env.NEXT_PUBLIC_DASHBOARD_URL ?? "http://localhost:3002";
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
    <div
      className="min-h-screen flex flex-col items-center justify-center px-5 relative overflow-hidden"
      style={{
        background: "linear-gradient(160deg, #1e3a8a 0%, #1d4ed8 55%, #2563eb 100%)",
      }}
    >
      {/* Decorative glows using Cubbo blues */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute -top-32 -right-32 w-80 h-80 rounded-full opacity-30"
          style={{ background: "radial-gradient(circle, #3b82f6, transparent 70%)" }}
        />
        <div
          className="absolute -bottom-40 -left-24 w-72 h-72 rounded-full opacity-20"
          style={{ background: "radial-gradient(circle, #1d4ed8, transparent 70%)" }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full opacity-[0.08]"
          style={{ background: "radial-gradient(circle, #93c5fd, transparent 60%)" }}
        />
      </div>

      <div className="w-full max-w-sm relative z-10 pb-8">
        {/* Logo branca transparente + título */}
        <div className="flex flex-col items-center mb-9">
          <Logo size="xlarge" variant="white" className="mb-4 drop-shadow-lg" />
          <p className="text-blue-200 text-[13px] font-medium tracking-wide">
            Plataforma de Entregas
          </p>
        </div>

        {/* Glass card */}
        <div
          className="rounded-3xl border border-white/15 shadow-2xl shadow-blue-900/50 p-6"
          style={{ background: "rgba(255,255,255,0.1)", backdropFilter: "blur(18px)" }}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* CPF */}
            <div>
              <label className="block text-[11px] font-bold text-blue-100/80 uppercase tracking-[0.14em] mb-2">
                CPF
              </label>
              <div className="relative">
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatarCPF(cpfDigits)}
                  placeholder="000.000.000-00"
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
                  className={`w-full bg-white/10 border text-white placeholder-blue-300/40 rounded-xl px-4 py-3.5 pr-11 text-[15px] font-mono focus:outline-none transition-all focus:bg-white/15 ${
                    cpfCompleto
                      ? "border-green-400/60 focus:border-green-400/80"
                      : "border-white/20 focus:border-blue-200/60"
                  }`}
                  autoComplete="username"
                />
                {cpfCompleto && (
                  <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
                    <CheckCircle size={18} className="text-green-400" />
                  </div>
                )}
              </div>
            </div>

            {/* Senha */}
            <div>
              <label className="block text-[11px] font-bold text-blue-100/80 uppercase tracking-[0.14em] mb-2">
                Senha
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Mínimo 6 caracteres"
                  value={senha}
                  onChange={(e) => { setSenha(e.target.value); setError(""); }}
                  className="w-full bg-white/10 border border-white/20 text-white placeholder-blue-300/40 rounded-xl px-4 py-3.5 pr-12 text-[15px] focus:outline-none focus:border-blue-200/60 focus:bg-white/15 transition-all"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-blue-200/50 hover:text-white transition-colors p-0.5"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {/* Manter conectado */}
            <label className="flex items-center gap-3 cursor-pointer select-none py-0.5">
              <div
                onClick={() => setManterConectado((v) => !v)}
                className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all flex-shrink-0 ${
                  manterConectado
                    ? "bg-white border-white"
                    : "bg-transparent border-white/30 hover:border-white/50"
                }`}
              >
                {manterConectado && (
                  <svg
                    className="w-3 h-3 text-blue-700"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={3.5}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
              <span className="text-sm text-blue-100/70">Manter conectado por 7 dias</span>
            </label>

            {/* Erro */}
            {error && (
              <div className="bg-red-500/20 border border-red-300/30 rounded-xl px-4 py-3 flex items-center gap-2.5">
                <AlertCircle size={15} className="text-red-300 flex-shrink-0" />
                <p className="text-red-100 text-sm">{error}</p>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || !cpfCompleto || senha.length < 6}
              className="w-full font-bold py-3.5 rounded-xl text-[15px] flex items-center justify-center gap-2 transition-all active:scale-[0.97] disabled:opacity-40 mt-1 text-white"
              style={{
                background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                boxShadow: "0 4px 20px rgba(37,99,235,0.5)",
              }}
            >
              {loading && <Loader2 size={17} className="animate-spin" />}
              <span>{loading ? "Entrando..." : "Entrar"}</span>
            </button>
          </form>
        </div>

        {/* Footer links */}
        <div className="mt-5 text-center space-y-2">
          <p className="text-blue-200/80 text-sm">
            Ainda não tem cadastro?{" "}
            <Link
              href="/cadastro"
              className="text-white font-semibold underline underline-offset-2 hover:text-blue-100 transition-colors"
            >
              Cadastre-se
            </Link>
          </p>
          <p className="text-blue-300/60 text-xs">
            Problemas para acessar?{" "}
            <Link
              href="/pre-cadastro"
              className="text-blue-200/80 underline underline-offset-2 hover:text-white transition-colors"
            >
              Pré-cadastro
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
