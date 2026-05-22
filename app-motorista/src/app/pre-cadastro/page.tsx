"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, ChevronLeft, CheckCircle, User, Car, FileText, MessageSquare, Loader2, Award, AlertCircle, Landmark, MapPin, ArrowLeft } from "lucide-react";
import { CameraUpload } from "@/components/CameraUpload";
import { Logo } from "@/components/Logo";
import { formatarCPF } from "@/lib/cpf";

interface FormData {
  // Dados pessoais
  nome: string;
  cpf: string;
  telefone: string;
  email: string;
  dataNascimento: string;
  fotoPerfil: string;
  // Veículo
  tipoVeiculo: string;
  marcaModelo: string;
  placa: string;
  anoFabricacao: string;
  fotoVeiculo: string;
  // Documentos
  fotoCNH: string;
  fotoDocVeiculo: string;
  fotoComprovanteEndereco: string;
  // Observações
  experiencia: string;
  disponibilidade: string[];
  observacoes: string;
  // Dados bancários
  banco: string;
  agencia: string;
  conta: string;
  tipoConta: string;
  pixKey: string;
  // Regiões de interesse
  estadosInteresse: string[];
  cidadesInteresse: string;
  zonasInteresse: string[];
}

const TIPOS_VEICULO = ["Moto", "Fiat Strada / Saveiro", "Van / Fiorino", "Caminhão leve", "Outro"];
const DISPONIBILIDADE = ["Seg-Sex", "Sábado", "Domingo", "Feriados"];

const STEPS = [
  { id: 0, label: "Pessoal", icon: User },
  { id: 1, label: "Veículo", icon: Car },
  { id: 2, label: "Docs", icon: FileText },
  { id: 3, label: "Obs.", icon: MessageSquare },
  { id: 4, label: "Banco", icon: Landmark },
  { id: 5, label: "Regiões", icon: MapPin },
];

const BANCOS = ["Nubank", "Bradesco", "Itaú", "Caixa Econômica Federal", "Banco do Brasil", "Santander", "Inter", "Sicoob", "Outro"];

const CAPITAIS_BR = [
  { cidade: "Rio Branco", uf: "AC" }, { cidade: "Maceió", uf: "AL" }, { cidade: "Macapá", uf: "AP" },
  { cidade: "Manaus", uf: "AM" }, { cidade: "Salvador", uf: "BA" }, { cidade: "Fortaleza", uf: "CE" },
  { cidade: "Brasília", uf: "DF" }, { cidade: "Vitória", uf: "ES" }, { cidade: "Goiânia", uf: "GO" },
  { cidade: "São Luís", uf: "MA" }, { cidade: "Cuiabá", uf: "MT" }, { cidade: "Campo Grande", uf: "MS" },
  { cidade: "Belo Horizonte", uf: "MG" }, { cidade: "Belém", uf: "PA" }, { cidade: "João Pessoa", uf: "PB" },
  { cidade: "Curitiba", uf: "PR" }, { cidade: "Recife", uf: "PE" }, { cidade: "Teresina", uf: "PI" },
  { cidade: "Rio de Janeiro", uf: "RJ" }, { cidade: "Natal", uf: "RN" }, { cidade: "Porto Alegre", uf: "RS" },
  { cidade: "Porto Velho", uf: "RO" }, { cidade: "Boa Vista", uf: "RR" }, { cidade: "Florianópolis", uf: "SC" },
  { cidade: "São Paulo", uf: "SP" }, { cidade: "Aracaju", uf: "SE" }, { cidade: "Palmas", uf: "TO" },
];

const INITIAL: FormData = {
  nome: "", cpf: "", telefone: "", email: "", dataNascimento: "", fotoPerfil: "",
  tipoVeiculo: "", marcaModelo: "", placa: "", anoFabricacao: "", fotoVeiculo: "",
  fotoCNH: "", fotoDocVeiculo: "", fotoComprovanteEndereco: "",
  experiencia: "", disponibilidade: [], observacoes: "",
  banco: "", agencia: "", conta: "", tipoConta: "corrente", pixKey: "",
  estadosInteresse: [], cidadesInteresse: "", zonasInteresse: [],
};

export default function PreCadastroPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormData>(INITIAL);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");

  function set(field: keyof FormData, value: string | string[]) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function toggleDisponibilidade(v: string) {
    set(
      "disponibilidade",
      form.disponibilidade.includes(v)
        ? form.disponibilidade.filter((d) => d !== v)
        : [...form.disponibilidade, v]
    );
  }

  function canAdvance(): boolean {
    if (step === 0) return !!(form.nome && form.cpf.length === 11 && form.telefone && form.fotoPerfil);
    if (step === 1) return !!(form.tipoVeiculo && form.placa && form.fotoVeiculo);
    if (step === 2) return !!(form.fotoCNH && form.fotoDocVeiculo);
    if (step === 4) return !!(form.banco && form.agencia && form.conta);
    return true;
  }

  async function handleSubmit() {
    setSubmitting(true);
    setSubmitError("");
    try {
      const dashboardUrl = process.env.NEXT_PUBLIC_DASHBOARD_URL ?? "http://localhost:3000";
      const res = await fetch(`${dashboardUrl}/api/pre-cadastros`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Erro no servidor");
      setSubmitted(true);
    } catch {
      setSubmitError("Não foi possível enviar. Verifique sua conexão e tente novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-blue-700 flex flex-col items-center justify-center px-6 text-center">
        <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Award size={40} className="text-green-500" />
          </div>
          <h1 className="text-xl font-black text-gray-900 mb-2">Pré-cadastro enviado!</h1>
          <p className="text-sm text-gray-500 mb-4">
            Recebemos seus dados. Nossa equipe irá analisar e entrar em contato em até 2 dias úteis.
          </p>
          <div className="bg-blue-50 rounded-2xl p-4 mb-6 text-left">
            <p className="text-xs font-bold text-blue-700 mb-2">Próximos passos:</p>
            <ol className="space-y-1.5 text-xs text-blue-600">
              <li>1. Análise dos seus documentos</li>
              <li>2. Ligação da nossa equipe</li>
              <li>3. Assinatura do contrato</li>
              <li>4. Treinamento e ativação</li>
            </ol>
          </div>
          <p className="text-xs text-gray-400">Dúvidas? Entre em contato via WhatsApp.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-blue-700 px-5 pt-12 pb-6">
        <button
          onClick={() => router.push("/login")}
          className="flex items-center gap-1.5 text-blue-300 mb-3 -ml-1"
        >
          <ArrowLeft size={18} />
          <span className="text-sm font-medium">Voltar ao Login</span>
        </button>
        <Logo size="medium" variant="white" />
        <h1 className="text-white text-xl font-bold mt-3">Torne-se Parceiro Cubbo Driver</h1>
        <p className="text-blue-200 text-sm mt-1">Preencha seus dados para iniciar o cadastro</p>
      </div>

      {/* Step indicators */}
      <div className="bg-white px-5 py-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            const done = step > i;
            const active = step === i;
            return (
              <div key={s.id} className="flex items-center">
                <div className="flex flex-col items-center gap-1">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    done ? "bg-green-500" : active ? "bg-blue-600" : "bg-gray-200"
                  }`}>
                    {done ? <CheckCircle size={16} className="text-white" /> : <Icon size={14} className={active ? "text-white" : "text-gray-400"} />}
                  </div>
                  <span className={`text-[9px] font-semibold ${active ? "text-blue-600" : done ? "text-green-600" : "text-gray-400"}`}>
                    {s.label}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`h-0.5 w-8 mx-1 mb-4 ${done ? "bg-green-400" : "bg-gray-200"}`} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="px-5 py-4 space-y-4 pb-8">
        {/* Step 0: Personal data */}
        {step === 0 && (
          <>
            <SectionTitle>Sua foto</SectionTitle>
            <CameraUpload onCapture={(v) => set("fotoPerfil", v)} value={form.fotoPerfil} label="Selfie" hint="Foto clara do rosto" required />

            <SectionTitle>Dados pessoais</SectionTitle>
            <Field label="Nome completo *" value={form.nome} onChange={(v) => set("nome", v)} placeholder="Seu nome completo" />
            <CPFField value={form.cpf} onChange={(v) => set("cpf", v)} />
            <Field label="Telefone / WhatsApp *" value={form.telefone} onChange={(v) => set("telefone", v)} placeholder="(11) 99999-9999" inputMode="tel" />
            <Field label="E-mail" value={form.email} onChange={(v) => set("email", v)} placeholder="seu@email.com" type="email" />
            <Field label="Data de nascimento" value={form.dataNascimento} onChange={(v) => set("dataNascimento", v)} type="date" />
          </>
        )}

        {/* Step 1: Vehicle */}
        {step === 1 && (
          <>
            <SectionTitle>Tipo de veículo *</SectionTitle>
            <div className="grid grid-cols-2 gap-2">
              {TIPOS_VEICULO.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => set("tipoVeiculo", t)}
                  className={`py-3 px-3 rounded-2xl border-2 text-sm font-semibold text-left transition-colors ${
                    form.tipoVeiculo === t ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-600"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <SectionTitle>Dados do veículo</SectionTitle>
            <Field label="Marca / Modelo" value={form.marcaModelo} onChange={(v) => set("marcaModelo", v)} placeholder="Ex: Fiat Strada 2020" />
            <Field label="Placa *" value={form.placa} onChange={(v) => set("placa", v.toUpperCase())} placeholder="AAA-0000" />
            <Field label="Ano de fabricação" value={form.anoFabricacao} onChange={(v) => set("anoFabricacao", v)} placeholder="2020" inputMode="numeric" />

            <SectionTitle>Foto do veículo *</SectionTitle>
            <CameraUpload
              onCapture={(v) => set("fotoVeiculo", v)}
              value={form.fotoVeiculo}
              label="Fotografar veículo"
              hint="Foto frontal clara mostrando a placa"
              required
            />
          </>
        )}

        {/* Step 2: Documents */}
        {step === 2 && (
          <>
            <div className="bg-blue-50 rounded-2xl p-4 text-sm text-blue-700">
              Envie fotos claras e legíveis dos documentos. Evite reflexos ou partes cortadas.
            </div>

            <SectionTitle>CNH (frente e verso) *</SectionTitle>
            <CameraUpload
              onCapture={(v) => set("fotoCNH", v)}
              value={form.fotoCNH}
              label="Fotografar CNH"
              hint="Ambos os lados devem ser visíveis"
              required
            />

            <SectionTitle>Documento do veículo (CRLV) *</SectionTitle>
            <CameraUpload
              onCapture={(v) => set("fotoDocVeiculo", v)}
              value={form.fotoDocVeiculo}
              label="Fotografar CRLV"
              hint="Documento de licenciamento"
              required
            />

            <SectionTitle>Comprovante de endereço</SectionTitle>
            <CameraUpload
              onCapture={(v) => set("fotoComprovanteEndereco", v)}
              value={form.fotoComprovanteEndereco}
              label="Comprovante"
              hint="Conta de luz, água ou banco (últimos 3 meses)"
            />
          </>
        )}

        {/* Step 3: Notes */}
        {step === 3 && (
          <>
            <SectionTitle>Experiência com entregas</SectionTitle>
            <textarea
              value={form.experiencia}
              onChange={(e) => set("experiencia", e.target.value)}
              placeholder="Conte sobre sua experiência anterior com entregas..."
              rows={4}
              className="w-full border-2 border-gray-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-blue-300 resize-none"
            />

            <SectionTitle>Disponibilidade</SectionTitle>
            <div className="grid grid-cols-2 gap-2">
              {DISPONIBILIDADE.map((d) => {
                const checked = form.disponibilidade.includes(d);
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleDisponibilidade(d)}
                    className={`flex items-center gap-2 px-3 py-3 rounded-xl border-2 text-sm font-medium transition-colors ${
                      checked ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-600"
                    }`}
                  >
                    <div className={`w-4 h-4 rounded flex items-center justify-center ${checked ? "bg-blue-600" : "border-2 border-gray-300"}`}>
                      {checked && <span className="text-white text-[10px] font-bold">✓</span>}
                    </div>
                    {d}
                  </button>
                );
              })}
            </div>

            <SectionTitle>Observações adicionais</SectionTitle>
            <textarea
              value={form.observacoes}
              onChange={(e) => set("observacoes", e.target.value)}
              placeholder="Alguma informação adicional que queira compartilhar..."
              rows={3}
              className="w-full border-2 border-gray-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-blue-300 resize-none"
            />
          </>
        )}

        {/* Step 4: Dados bancários */}
        {step === 4 && (
          <>
            <div className="bg-blue-50 rounded-2xl p-4 text-sm text-blue-700">
              Seus dados bancários são utilizados exclusivamente para pagamento do frete.
            </div>
            <SectionTitle>Banco *</SectionTitle>
            <div className="grid grid-cols-2 gap-2">
              {BANCOS.map((b) => (
                <button key={b} type="button" onClick={() => set("banco", b)}
                  className={`py-2.5 px-3 rounded-xl border-2 text-sm font-medium text-left transition-colors ${form.banco === b ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-600"}`}>
                  {b}
                </button>
              ))}
            </div>
            <SectionTitle>Tipo de conta *</SectionTitle>
            <div className="flex gap-2">
              {["corrente", "poupança"].map((t) => (
                <button key={t} type="button" onClick={() => set("tipoConta", t)}
                  className={`flex-1 py-3 rounded-2xl border-2 text-sm font-semibold capitalize transition-colors ${form.tipoConta === t ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-600"}`}>
                  {t}
                </button>
              ))}
            </div>
            <Field label="Agência *" value={form.agencia} onChange={(v) => set("agencia", v)} placeholder="0000" inputMode="numeric" />
            <Field label="Conta *" value={form.conta} onChange={(v) => set("conta", v)} placeholder="00000-0" inputMode="numeric" />
            <Field label="Chave PIX" value={form.pixKey} onChange={(v) => set("pixKey", v)} placeholder="CPF, e-mail, telefone ou chave aleatória" />
          </>
        )}

        {/* Step 5: Cidades de interesse */}
        {step === 5 && (
          <>
            <div className="bg-blue-50 rounded-2xl p-4 text-sm text-blue-700">
              Selecione as capitais onde você tem interesse em realizar entregas. Você pode escolher quantas quiser.
            </div>
            <SectionTitle>Capitais de interesse</SectionTitle>
            {(() => {
              const selected: string[] = form.cidadesInteresse ? form.cidadesInteresse.split(",").map((c) => c.trim()).filter(Boolean) : [];
              return (
                <>
                  {selected.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {selected.map((c) => (
                        <span key={c} className="bg-blue-600 text-white text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
                          {c}
                          <button type="button" onClick={() => set("cidadesInteresse", selected.filter((x) => x !== c).join(", "))} className="text-blue-200 hover:text-white leading-none">×</button>
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="grid grid-cols-1 gap-1.5">
                    {CAPITAIS_BR.map(({ cidade, uf }) => {
                      const sel = selected.includes(cidade);
                      return (
                        <button key={cidade} type="button"
                          onClick={() => {
                            const next = sel ? selected.filter((x) => x !== cidade) : [...selected, cidade];
                            set("cidadesInteresse", next.join(", "));
                          }}
                          className={`flex items-center justify-between px-4 py-3 rounded-2xl border-2 text-sm font-medium transition-colors ${sel ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-600"}`}>
                          <span>{cidade}</span>
                          <div className="flex items-center gap-2">
                            <span className={`text-xs font-bold ${sel ? "text-blue-400" : "text-gray-300"}`}>{uf}</span>
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${sel ? "bg-blue-600 border-blue-600" : "border-gray-300"}`}>
                              {sel && <span className="text-white text-[10px] font-bold">✓</span>}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </>
              );
            })()}
          </>
        )}

        {/* Erro de envio */}
        {submitError && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-2xl px-4 py-3">
            <AlertCircle size={16} className="text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-700">{submitError}</p>
          </div>
        )}

        {/* Navigation */}
        <div className="flex gap-3 pt-2">
          {step > 0 && (
            <button
              onClick={() => setStep(step - 1)}
              className="flex items-center gap-2 px-5 py-3.5 border-2 border-gray-200 rounded-2xl text-sm font-semibold text-gray-600"
            >
              <ChevronLeft size={16} /> Voltar
            </button>
          )}
          {step < STEPS.length - 1 ? (
            <button
              onClick={() => setStep(step + 1)}
              disabled={!canAdvance()}
              className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-blue-600 text-white rounded-2xl text-sm font-bold disabled:opacity-50"
            >
              Próximo <ChevronRight size={16} />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-green-600 text-white rounded-2xl text-sm font-bold disabled:opacity-50"
            >
              {submitting ? (
                <><Loader2 size={16} className="animate-spin" /> Enviando...</>
              ) : (
                <><CheckCircle size={16} /> Enviar pré-cadastro</>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <p className="text-sm font-bold text-gray-700">{children}</p>;
}

function CPFField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="block text-xs text-gray-500 mb-1 font-medium">CPF *</label>
      <input
        type="text"
        inputMode="numeric"
        value={formatarCPF(value)}
        placeholder="000.000.000-00"
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, "").slice(0, 11);
          onChange(digits);
        }}
        onKeyDown={(e) => {
          if (e.key === "Backspace") {
            e.preventDefault();
            onChange(value.slice(0, -1));
          }
        }}
        className="w-full border-2 border-gray-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-blue-300"
      />
    </div>
  );
}

function Field({
  label, value, onChange, placeholder, type = "text", inputMode,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
}) {
  return (
    <div>
      <label className="block text-xs text-gray-500 mb-1 font-medium">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        inputMode={inputMode}
        className="w-full border-2 border-gray-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-blue-300"
      />
    </div>
  );
}
