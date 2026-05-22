"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Check, Upload, X, FileText, Loader2 } from "lucide-react";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/utils";
import { validarCPF, formatarCPF } from "@/lib/cpf";

function formatPhone(v: string) {
  return v.replace(/\D/g, "").slice(0, 11)
    .replace(/(\d{2})(\d)/, "($1) $2")
    .replace(/(\d{5})(\d{1,4})$/, "$1-$2");
}

function formatCEP(v: string) {
  return v.replace(/\D/g, "").slice(0, 8).replace(/(\d{5})(\d{1,3})$/, "$1-$2");
}

function formatPlaca(v: string) {
  const raw = v.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 7);
  if (raw.length <= 3) return raw;
  return raw.slice(0, 3) + "-" + raw.slice(3);
}

function passwordStrength(p: string): { level: 0 | 1 | 2 | 3; label: string; color: string } {
  if (p.length < 4) return { level: 0, label: "", color: "" };
  if (p.length < 6) return { level: 1, label: "Fraca", color: "bg-red-500" };
  if (p.length < 8 || !/[0-9]/.test(p) || !/[A-Za-z]/.test(p))
    return { level: 2, label: "Média", color: "bg-yellow-500" };
  return { level: 3, label: "Forte", color: "bg-green-500" };
}

// ─── types ───────────────────────────────────────────────────────────────────

interface DadosPessoais {
  nome: string; cpf: string; dataNascimento: string;
  email: string; telefone: string;
  cep: string; rua: string; numero: string; complemento: string;
  bairro: string; cidade: string; uf: string;
}
interface DadosVeiculo {
  placa: string; modelo: string; marca: string; ano: string;
  cor: string; tipo: "Moto" | "Carro" | "Van" | "Caminhão" | "";
  capacidade: string;
}
interface DadosDocumentos { cnh: File | null; crlv: File | null; }
interface DadosSenha { senha: string; confirmar: string; termos: boolean; }

const TIPOS_VEICULO = ["Moto", "Carro", "Van", "Caminhão"] as const;

const EMPTY_PESSOAIS: DadosPessoais = {
  nome: "", cpf: "", dataNascimento: "", email: "", telefone: "",
  cep: "", rua: "", numero: "", complemento: "", bairro: "", cidade: "", uf: "",
};
const EMPTY_VEICULO: DadosVeiculo = {
  placa: "", modelo: "", marca: "", ano: "", cor: "", tipo: "", capacidade: "",
};

// ─── step indicator ──────────────────────────────────────────────────────────

function StepIndicator({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={cn(
            "h-1.5 rounded-full transition-all",
            i < current ? "bg-blue-600 w-6" : i === current ? "bg-blue-600 w-10" : "bg-gray-200 w-6"
          )}
        />
      ))}
    </div>
  );
}

// ─── file upload card ─────────────────────────────────────────────────────────

function FileCard({
  title, subtitle, file, error,
  onChange, onClear,
}: {
  title: string; subtitle: string;
  file: File | null; error?: string;
  onChange: (f: File) => void;
  onClear: () => void;
}) {
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.type !== "application/pdf") {
      alert("Por favor, envie um arquivo PDF");
      e.target.value = "";
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      alert("O arquivo deve ter no máximo 5MB");
      e.target.value = "";
      return;
    }
    onChange(f);
  }

  return (
    <div className={cn(
      "border-2 rounded-2xl p-4 transition-colors",
      file ? "border-green-400 bg-green-50" : error ? "border-red-300 bg-red-50" : "border-gray-200 bg-white"
    )}>
      <div className="flex items-start gap-3">
        <div className={cn(
          "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0",
          file ? "bg-green-100" : "bg-blue-50"
        )}>
          <FileText size={20} className={file ? "text-green-600" : "text-blue-500"} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-gray-900 text-sm">{title}</p>
          <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>
          {file && (
            <div className="flex items-center gap-2 mt-2">
              <p className="text-xs text-green-700 font-medium truncate">{file.name}</p>
              <button type="button" onClick={onClear} className="flex-shrink-0">
                <X size={14} className="text-gray-400 hover:text-red-500" />
              </button>
            </div>
          )}
          {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
        </div>
      </div>
      <label className={cn(
        "mt-3 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold cursor-pointer transition-colors",
        file
          ? "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
          : "bg-blue-600 text-white hover:bg-blue-700"
      )}>
        <Upload size={16} />
        {file ? "Trocar arquivo" : "Anexar PDF"}
        <input type="file" accept="application/pdf" className="hidden" onChange={handleChange} />
      </label>
    </div>
  );
}

// ─── main page ───────────────────────────────────────────────────────────────

export default function CadastroPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const [pessoais, setPessoais] = useState<DadosPessoais>(EMPTY_PESSOAIS);
  const [veiculo, setVeiculo] = useState<DadosVeiculo>(EMPTY_VEICULO);
  const [docs, setDocs] = useState<DadosDocumentos>({ cnh: null, crlv: null });
  const [senhaData, setSenhaData] = useState<DadosSenha>({ senha: "", confirmar: "", termos: false });

  const [errors, setErrors] = useState<Record<string, string>>({});

  function pp(field: keyof DadosPessoais, value: string) {
    setPessoais((p) => ({ ...p, [field]: value }));
    setErrors((e) => { const n = { ...e }; delete n[field]; return n; });
  }
  function pv(field: keyof DadosVeiculo, value: string) {
    setVeiculo((v) => ({ ...v, [field]: value }));
    setErrors((e) => { const n = { ...e }; delete n[field]; return n; });
  }
  function ps(field: keyof DadosSenha, value: string | boolean) {
    setSenhaData((s) => ({ ...s, [field]: value }));
    setErrors((e) => { const n = { ...e }; delete n[field]; return n; });
  }

  // ── validation ──────────────────────────────────────────────────────────────

  function validateStep0() {
    const e: Record<string, string> = {};
    if (!pessoais.nome.trim()) e.nome = "Nome obrigatório";
    if (!validarCPF(pessoais.cpf)) e.cpf = "CPF inválido. Verifique se digitou corretamente.";
    if (!pessoais.email.includes("@")) e.email = "E-mail inválido";
    if (pessoais.telefone.replace(/\D/g, "").length < 10) e.telefone = "Telefone inválido";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function validateStep1() {
    const e: Record<string, string> = {};
    if (veiculo.placa.replace(/[^A-Z0-9]/gi, "").length < 7) e.placa = "Placa inválida";
    if (!veiculo.tipo) e.tipo = "Selecione o tipo de veículo";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function validateStep2() {
    const e: Record<string, string> = {};
    if (!docs.cnh) e.cnh = "Anexe a CNH em PDF";
    if (!docs.crlv) e.crlv = "Anexe o CRLV em PDF";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function validateStep3() {
    const e: Record<string, string> = {};
    if (senhaData.senha.length < 6) e.senha = "Mínimo 6 caracteres";
    if (senhaData.senha !== senhaData.confirmar) e.confirmar = "As senhas não coincidem";
    if (!senhaData.termos) e.termos = "Aceite os termos para continuar";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleNext() {
    const valid = [validateStep0, validateStep1, validateStep2, validateStep3][step]();
    if (valid) setStep((s) => s + 1);
  }

  async function handleSubmit() {
    if (!validateStep3()) return;
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 1500)); // mock
    setSubmitting(false);
    setDone(true);
  }

  // ── success screen ────────────────────────────────────────────────────────

  if (done) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-6 text-center">
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-6">
          <Check size={44} className="text-green-600" strokeWidth={3} />
        </div>
        <h1 className="text-2xl font-black text-gray-900 mb-2">Cadastro enviado!</h1>
        <p className="text-gray-500 text-sm leading-relaxed mb-2">
          Nossa equipe irá analisar seu cadastro.
        </p>
        <p className="text-gray-400 text-sm leading-relaxed mb-8">
          Você receberá um e-mail quando aprovado.
        </p>
        <button
          onClick={() => router.push("/login")}
          className="bg-blue-600 text-white font-black py-4 px-10 rounded-2xl text-base active:scale-[0.98] transition-all"
        >
          Voltar para Login
        </button>
      </div>
    );
  }

  const stepTitles = ["Dados Pessoais", "Dados do Veículo", "Documentos", "Senha"];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* header */}
      <div className="bg-blue-700 px-4 pt-12 pb-6">
        <div className="flex items-center gap-3 mb-4">
          {step > 0 ? (
            <button
              onClick={() => setStep((s) => s - 1)}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            >
              <ChevronLeft size={20} className="text-white" />
            </button>
          ) : (
            <button
              onClick={() => router.push("/login")}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            >
              <ChevronLeft size={20} className="text-white" />
            </button>
          )}
          <div className="flex-1">
            <p className="text-blue-300 text-xs">Passo {step + 1} de 4</p>
            <h1 className="text-white text-lg font-black">{stepTitles[step]}</h1>
          </div>
          <Logo size="small" variant="white" />
        </div>
        <StepIndicator current={step} total={4} />
      </div>

      {/* body */}
      <div className="flex-1 px-4 py-5 overflow-y-auto">
        {step === 0 && (
          <Step0
            data={pessoais} errors={errors}
            onChange={pp}
          />
        )}
        {step === 1 && (
          <Step1
            data={veiculo} errors={errors}
            onChange={pv}
            onTipo={(t) => { setVeiculo((v) => ({ ...v, tipo: t })); setErrors((e) => { const n = { ...e }; delete n.tipo; return n; }); }}
          />
        )}
        {step === 2 && (
          <Step2
            data={docs} errors={errors}
            onChange={(f, key) => { setDocs((d) => ({ ...d, [key]: f })); setErrors((e) => { const n = { ...e }; delete n[key]; return n; }); }}
            onClear={(key) => { setDocs((d) => ({ ...d, [key]: null })); }}
          />
        )}
        {step === 3 && (
          <Step3
            data={senhaData} errors={errors}
            onChange={ps}
          />
        )}
      </div>

      {/* footer button */}
      <div className="px-4 pb-8 pt-3 bg-gray-50 border-t border-gray-100">
        {step < 3 ? (
          <button
            onClick={handleNext}
            className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl text-lg flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
          >
            Próximo
            <ChevronRight size={20} />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="w-full bg-green-600 text-white font-black py-4 rounded-2xl text-lg flex items-center justify-center gap-2 active:scale-[0.98] transition-all disabled:opacity-60"
          >
            {submitting ? <Loader2 size={22} className="animate-spin" /> : <Check size={22} />}
            {submitting ? "Enviando..." : "Finalizar Cadastro"}
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Step 0: Dados Pessoais ───────────────────────────────────────────────────

function Step0({
  data, errors, onChange,
}: {
  data: DadosPessoais;
  errors: Record<string, string>;
  onChange: (f: keyof DadosPessoais, v: string) => void;
}) {
  return (
    <div className="space-y-4">
      <Field label="Nome completo" error={errors.nome} required>
        <input
          type="text" placeholder="Seu nome completo"
          value={data.nome} onChange={(e) => onChange("nome", e.target.value)}
          className={inputCls(!!errors.nome)}
        />
      </Field>
      <Field label="CPF" error={errors.cpf} required>
        <input
          type="text" inputMode="numeric" placeholder="000.000.000-00"
          value={data.cpf} onChange={(e) => onChange("cpf", formatarCPF(e.target.value))}
          className={inputCls(!!errors.cpf)}
        />
      </Field>
      <Field label="Data de nascimento">
        <input
          type="date"
          value={data.dataNascimento} onChange={(e) => onChange("dataNascimento", e.target.value)}
          className={inputCls(false)}
        />
      </Field>
      <Field label="E-mail" error={errors.email} required>
        <input
          type="email" placeholder="seu@email.com"
          value={data.email} onChange={(e) => onChange("email", e.target.value)}
          className={inputCls(!!errors.email)}
        />
      </Field>
      <Field label="Telefone celular" error={errors.telefone} required>
        <input
          type="text" inputMode="numeric" placeholder="(00) 00000-0000"
          value={data.telefone} onChange={(e) => onChange("telefone", formatPhone(e.target.value))}
          className={inputCls(!!errors.telefone)}
        />
      </Field>
      <div className="pt-2">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Endereço</p>
        <div className="space-y-4">
          <div className="flex gap-3">
            <Field label="CEP" className="w-36">
              <input
                type="text" inputMode="numeric" placeholder="00000-000"
                value={data.cep} onChange={(e) => onChange("cep", formatCEP(e.target.value))}
                className={inputCls(false)}
              />
            </Field>
            <Field label="UF" className="w-20">
              <input
                type="text" maxLength={2} placeholder="SP"
                value={data.uf} onChange={(e) => onChange("uf", e.target.value.toUpperCase())}
                className={inputCls(false)}
              />
            </Field>
          </div>
          <Field label="Rua / Avenida">
            <input
              type="text" placeholder="Nome da rua"
              value={data.rua} onChange={(e) => onChange("rua", e.target.value)}
              className={inputCls(false)}
            />
          </Field>
          <div className="flex gap-3">
            <Field label="Número" className="w-28">
              <input
                type="text" placeholder="123"
                value={data.numero} onChange={(e) => onChange("numero", e.target.value)}
                className={inputCls(false)}
              />
            </Field>
            <Field label="Complemento" className="flex-1">
              <input
                type="text" placeholder="Apto, bloco..."
                value={data.complemento} onChange={(e) => onChange("complemento", e.target.value)}
                className={inputCls(false)}
              />
            </Field>
          </div>
          <div className="flex gap-3">
            <Field label="Bairro" className="flex-1">
              <input
                type="text" placeholder="Bairro"
                value={data.bairro} onChange={(e) => onChange("bairro", e.target.value)}
                className={inputCls(false)}
              />
            </Field>
            <Field label="Cidade" className="flex-1">
              <input
                type="text" placeholder="Cidade"
                value={data.cidade} onChange={(e) => onChange("cidade", e.target.value)}
                className={inputCls(false)}
              />
            </Field>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Step 1: Dados do Veículo ─────────────────────────────────────────────────

function Step1({
  data, errors, onChange, onTipo,
}: {
  data: DadosVeiculo;
  errors: Record<string, string>;
  onChange: (f: keyof DadosVeiculo, v: string) => void;
  onTipo: (t: DadosVeiculo["tipo"]) => void;
}) {
  return (
    <div className="space-y-4">
      <Field label="Placa" error={errors.placa} required>
        <input
          type="text" placeholder="ABC-1234"
          value={data.placa}
          onChange={(e) => onChange("placa", formatPlaca(e.target.value))}
          className={cn(inputCls(!!errors.placa), "uppercase")}
        />
      </Field>
      <div className="flex gap-3">
        <Field label="Marca" className="flex-1">
          <input type="text" placeholder="Toyota" value={data.marca} onChange={(e) => onChange("marca", e.target.value)} className={inputCls(false)} />
        </Field>
        <Field label="Modelo" className="flex-1">
          <input type="text" placeholder="Corolla" value={data.modelo} onChange={(e) => onChange("modelo", e.target.value)} className={inputCls(false)} />
        </Field>
      </div>
      <div className="flex gap-3">
        <Field label="Ano" className="w-28">
          <input type="text" inputMode="numeric" placeholder="2023" maxLength={4} value={data.ano} onChange={(e) => onChange("ano", e.target.value.replace(/\D/g, ""))} className={inputCls(false)} />
        </Field>
        <Field label="Cor" className="flex-1">
          <input type="text" placeholder="Branco" value={data.cor} onChange={(e) => onChange("cor", e.target.value)} className={inputCls(false)} />
        </Field>
      </div>
      <Field label="Capacidade de carga (kg)">
        <input type="text" inputMode="numeric" placeholder="500" value={data.capacidade} onChange={(e) => onChange("capacidade", e.target.value.replace(/\D/g, ""))} className={inputCls(false)} />
      </Field>

      <div>
        <p className={cn("text-sm font-bold mb-3", errors.tipo ? "text-red-600" : "text-gray-700")}>
          Tipo de veículo <span className="text-red-500">*</span>
        </p>
        <div className="grid grid-cols-2 gap-2">
          {TIPOS_VEICULO.map((t) => (
            <button
              key={t} type="button"
              onClick={() => onTipo(t)}
              className={cn(
                "py-4 rounded-2xl text-sm font-bold border-2 transition-all active:scale-[0.97]",
                data.tipo === t
                  ? "bg-blue-600 border-blue-600 text-white"
                  : "bg-white border-gray-200 text-gray-700 hover:border-blue-300"
              )}
            >
              {t === "Moto" && "🏍️ "}
              {t === "Carro" && "🚗 "}
              {t === "Van" && "🚐 "}
              {t === "Caminhão" && "🚛 "}
              {t}
            </button>
          ))}
        </div>
        {errors.tipo && <p className="text-xs text-red-600 mt-1.5">{errors.tipo}</p>}
      </div>
    </div>
  );
}

// ─── Step 2: Documentos ───────────────────────────────────────────────────────

function Step2({
  data, errors, onChange, onClear,
}: {
  data: DadosDocumentos;
  errors: Record<string, string>;
  onChange: (f: File, key: "cnh" | "crlv") => void;
  onClear: (key: "cnh" | "crlv") => void;
}) {
  return (
    <div className="space-y-4">
      <div className="bg-blue-50 rounded-2xl px-4 py-3 mb-2">
        <p className="text-xs text-blue-700 font-medium leading-relaxed">
          Envie os documentos em formato <strong>PDF</strong> (máx. 5MB cada). Imagens não são aceitas.
        </p>
      </div>
      <FileCard
        title="CNH — Carteira de Motorista"
        subtitle="Frente e verso em um único PDF"
        file={data.cnh}
        error={errors.cnh}
        onChange={(f) => onChange(f, "cnh")}
        onClear={() => onClear("cnh")}
      />
      <FileCard
        title="CRLV — Documento do Veículo"
        subtitle="Documento atualizado do veículo"
        file={data.crlv}
        error={errors.crlv}
        onChange={(f) => onChange(f, "crlv")}
        onClear={() => onClear("crlv")}
      />
    </div>
  );
}

// ─── Step 3: Senha ────────────────────────────────────────────────────────────

function Step3({
  data, errors, onChange,
}: {
  data: DadosSenha;
  errors: Record<string, string>;
  onChange: (f: keyof DadosSenha, v: string | boolean) => void;
}) {
  const strength = passwordStrength(data.senha);

  return (
    <div className="space-y-4">
      <Field label="Criar senha" error={errors.senha} required>
        <input
          type="password" placeholder="Mínimo 6 caracteres"
          value={data.senha} onChange={(e) => onChange("senha", e.target.value)}
          className={inputCls(!!errors.senha)}
        />
      </Field>

      {data.senha.length > 0 && (
        <div className="space-y-1.5">
          <div className="flex gap-1">
            {[1, 2, 3].map((l) => (
              <div
                key={l}
                className={cn(
                  "h-1.5 flex-1 rounded-full transition-all",
                  strength.level >= l ? strength.color : "bg-gray-200"
                )}
              />
            ))}
          </div>
          {strength.label && (
            <p className={cn("text-xs font-medium",
              strength.level === 1 ? "text-red-600" :
              strength.level === 2 ? "text-yellow-600" : "text-green-600"
            )}>
              Senha {strength.label}
            </p>
          )}
        </div>
      )}

      <Field label="Confirmar senha" error={errors.confirmar} required>
        <input
          type="password" placeholder="Repita a senha"
          value={data.confirmar} onChange={(e) => onChange("confirmar", e.target.value)}
          className={inputCls(!!errors.confirmar)}
        />
      </Field>

      <div className="pt-2">
        <label className={cn(
          "flex items-start gap-3 cursor-pointer",
          errors.termos ? "text-red-600" : ""
        )}>
          <div
            onClick={() => onChange("termos", !data.termos)}
            className={cn(
              "mt-0.5 w-6 h-6 rounded-lg border-2 flex-shrink-0 flex items-center justify-center transition-all",
              data.termos ? "bg-blue-600 border-blue-600" : "bg-white border-gray-300"
            )}
          >
            {data.termos && <Check size={14} className="text-white" strokeWidth={3} />}
          </div>
          <span className="text-sm text-gray-700 leading-relaxed">
            Li e aceito os{" "}
            <span className="text-blue-600 font-semibold">termos de uso</span>{" "}
            e a política de privacidade da Cubbo Driver.
          </span>
        </label>
        {errors.termos && <p className="text-xs text-red-600 mt-1.5 ml-9">{errors.termos}</p>}
      </div>
    </div>
  );
}

// ─── shared components ────────────────────────────────────────────────────────

function Field({
  label, children, error, required, className,
}: {
  label: string;
  children: React.ReactNode;
  error?: string;
  required?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label className="text-sm font-semibold text-gray-700">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

function inputCls(hasError: boolean) {
  return cn(
    "w-full border-2 rounded-xl px-4 py-3 text-sm text-gray-900 bg-white focus:outline-none focus:border-blue-500 transition-colors",
    hasError ? "border-red-400 bg-red-50" : "border-gray-200"
  );
}
