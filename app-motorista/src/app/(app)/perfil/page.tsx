"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Truck, Car, Phone, Star, Package, CheckCircle, ChevronRight,
  LogOut, X, Mail, FileText, Bell, Shield, HelpCircle, BookOpen,
  MessageCircle, Info,
} from "lucide-react";
import { clearAuth, getRotas, getMotoristaData } from "@/lib/db";
import { cn } from "@/lib/utils";
import { mascararCPF } from "@/lib/cpf";

interface DriverInfo {
  nome: string; cpf: string; telefone?: string; email?: string;
  tipoVeiculo?: string; placa?: string;
}


function initials(nome: string): string {
  return nome.split(" ").filter(Boolean).slice(0, 2).map((n) => n[0].toUpperCase()).join("");
}

const DOC_STATUS: Record<string, { label: string; cls: string }> = {
  aprovado: { label: "Aprovado", cls: "bg-green-100 text-green-700" },
  pendente: { label: "Pendente análise", cls: "bg-yellow-100 text-yellow-700" },
  rejeitado: { label: "Rejeitado", cls: "bg-red-100 text-red-700" },
};

export default function PerfilPage() {
  const router = useRouter();
  const [driver, setDriver] = useState<DriverInfo | null>(null);
  const [stats, setStats] = useState({ total: 0, entregues: 0, insucessos: 0 });
  const [showModal, setShowModal] = useState(false);
  const [notifEnabled, setNotifEnabled] = useState(true);

  useEffect(() => {
    async function load() {
      const stored = await getMotoristaData() as DriverInfo | null;
      if (stored) {
        setDriver(stored);
      } else {
        const cpf = localStorage.getItem("motorista_cpf") ?? "";
        setDriver({ nome: "Motorista", cpf });
      }
      const rotas = await getRotas();
      const pedidos = rotas.flatMap((r) => r.pedidos);
      setStats({
        total: pedidos.length,
        entregues: pedidos.filter((p) => p.status === "ENTREGUE").length,
        insucessos: pedidos.filter((p) => p.status === "INSUCESSO").length,
      });
    }
    load();
  }, []);

  const handleLogout = async () => {
    document.cookie = "token=; path=/; max-age=0";
    localStorage.clear();
    await clearAuth();
    if ("indexedDB" in window) indexedDB.deleteDatabase("motorista-db");
    router.push("/login");
    router.refresh();
  };

  const taxaSucesso = stats.total > 0 ? Math.round((stats.entregues / stats.total) * 100) : 0;

  return (
    <>
      <div className="min-h-full bg-gray-50">
        <div className="bg-blue-700 px-4 pt-12 pb-28" />

        <div className="px-4 -mt-24 space-y-4 pb-8">
          {/* Avatar card */}
          <div className="bg-white rounded-3xl p-6 shadow-lg border border-gray-100 flex flex-col items-center text-center">
            <div className="w-24 h-24 rounded-full bg-blue-600 flex items-center justify-center mb-4 shadow-md shadow-blue-200 ring-4 ring-white">
              <span className="text-3xl font-black text-white">
                {driver ? initials(driver.nome) : "M"}
              </span>
            </div>
            <h1 className="text-xl font-black text-gray-900">{driver?.nome ?? "Motorista"}</h1>
            <p className="text-sm text-gray-400 mt-0.5 font-mono">{driver ? mascararCPF(driver.cpf) : "—"}</p>

            <div className="w-full mt-5 space-y-2.5 text-left">
              {driver?.telefone && (
                <InfoRow icon={<Phone size={15} className="text-blue-500" />} label="Telefone" value={driver.telefone} />
              )}
              {driver?.email && (
                <InfoRow icon={<Mail size={15} className="text-blue-500" />} label="E-mail" value={driver.email} />
              )}
              {driver?.tipoVeiculo && (
                <InfoRow icon={<Truck size={15} className="text-blue-500" />} label="Veículo" value={driver.tipoVeiculo} />
              )}
              {driver?.placa && (
                <InfoRow icon={<Car size={15} className="text-blue-500" />} label="Placa" value={driver.placa} />
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <p className="px-4 pt-4 pb-2 text-xs font-bold text-gray-400 uppercase tracking-widest">Desempenho</p>
            <div className="grid grid-cols-3 divide-x divide-gray-100 pb-4">
              <StatBlock icon={<Package size={18} className="text-blue-500" />} value={stats.total} label="Total" />
              <StatBlock icon={<CheckCircle size={18} className="text-green-500" />} value={stats.entregues} label="Entregues" />
              <StatBlock icon={<Star size={18} className="text-yellow-500" />} value={`${taxaSucesso}%`} label="Sucesso" />
            </div>
            <div className="px-4 pb-4">
              <div className="flex justify-between text-xs text-gray-400 mb-1.5">
                <span>Taxa de sucesso</span>
                <span className="font-semibold text-gray-700">{taxaSucesso}%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2.5">
                <div className="h-2.5 rounded-full bg-green-500 transition-all" style={{ width: `${taxaSucesso}%` }} />
              </div>
            </div>
          </div>

          {/* Documentos */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <p className="px-4 pt-4 pb-2 text-xs font-bold text-gray-400 uppercase tracking-widest">Documentos</p>
            <div className="divide-y divide-gray-50">
              <DocRow icon={<FileText size={16} className="text-blue-500" />} label="CNH" status="aprovado" vencimento="31/12/2027" />
              <DocRow icon={<Truck size={16} className="text-blue-500" />} label="CRLV" status="aprovado" vencimento="31/01/2026" />
            </div>
          </div>

          {/* Configurações */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <p className="px-4 pt-4 pb-2 text-xs font-bold text-gray-400 uppercase tracking-widest">Configurações</p>
            <div className="divide-y divide-gray-50">
              <SettingRow
                icon={<Bell size={16} className="text-gray-500" />}
                label="Notificações"
                right={
                  <button
                    onClick={() => setNotifEnabled((v) => !v)}
                    className={cn(
                      "w-11 h-6 rounded-full transition-colors relative",
                      notifEnabled ? "bg-blue-600" : "bg-gray-200"
                    )}
                  >
                    <div className={cn(
                      "absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform",
                      notifEnabled ? "translate-x-5" : "translate-x-0.5"
                    )} />
                  </button>
                }
              />
              <SettingRow icon={<Shield size={16} className="text-gray-500" />} label="Privacidade" right={<ChevronRight size={16} className="text-gray-300" />} />
            </div>
          </div>

          {/* Suporte */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <p className="px-4 pt-4 pb-2 text-xs font-bold text-gray-400 uppercase tracking-widest">Suporte</p>
            <div className="divide-y divide-gray-50">
              <SettingRow icon={<MessageCircle size={16} className="text-gray-500" />} label="Falar com Torre de Controle" right={<ChevronRight size={16} className="text-gray-300" />} />
              <SettingRow icon={<BookOpen size={16} className="text-gray-500" />} label="Manual do Motorista" right={<ChevronRight size={16} className="text-gray-300" />} />
              <SettingRow icon={<HelpCircle size={16} className="text-gray-500" />} label="Termos de Uso" right={<ChevronRight size={16} className="text-gray-300" />} />
              <SettingRow icon={<Info size={16} className="text-gray-500" />} label="Versão" right={<span className="text-xs text-gray-400">1.0.0</span>} />
            </div>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="w-full bg-red-600 text-white font-black py-5 rounded-2xl text-lg flex items-center justify-center gap-3 active:scale-[0.98] transition-all shadow-lg shadow-red-200"
          >
            <LogOut size={22} />
            Sair da conta
          </button>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm px-4 pb-6">
          <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl">
            <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <LogOut size={28} className="text-red-600" />
            </div>
            <h2 className="text-xl font-black text-gray-900 text-center mb-2">Sair da conta?</h2>
            <p className="text-sm text-gray-500 text-center mb-6 leading-relaxed">
              Você precisará fazer login novamente para acessar o app.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-4 border-2 border-gray-200 text-gray-700 font-bold rounded-2xl text-base active:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 py-4 bg-red-600 text-white font-black rounded-2xl text-base active:bg-red-700 transition-colors"
              >
                Sair
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-3 py-2.5">
      {icon}
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-400">{label}</p>
        <p className="text-sm font-semibold text-gray-900 truncate">{value}</p>
      </div>
    </div>
  );
}

function StatBlock({ icon, value, label }: { icon: React.ReactNode; value: string | number; label: string }) {
  return (
    <div className="flex flex-col items-center py-3 gap-1">
      {icon}
      <p className="text-xl font-black text-gray-900">{value}</p>
      <p className="text-xs text-gray-400">{label}</p>
    </div>
  );
}

function DocRow({ icon, label, status, vencimento }: {
  icon: React.ReactNode; label: string; status: string; vencimento: string;
}) {
  const cfg = DOC_STATUS[status] ?? DOC_STATUS.pendente;
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      {icon}
      <div className="flex-1">
        <p className="text-sm font-semibold text-gray-900">{label}</p>
        <p className="text-xs text-gray-400">Vence em {vencimento}</p>
      </div>
      <span className={cn("text-xs font-semibold px-2.5 py-1 rounded-full", cfg.cls)}>{cfg.label}</span>
    </div>
  );
}

function SettingRow({ icon, label, right }: { icon: React.ReactNode; label: string; right: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3.5">
      {icon}
      <p className="flex-1 text-sm text-gray-700">{label}</p>
      {right}
    </div>
  );
}
