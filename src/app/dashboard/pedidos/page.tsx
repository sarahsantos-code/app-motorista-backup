"use client";

import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import {
  Plus, Search, Filter, X, Phone, MapPin, Package, User, Truck,
  CheckCircle, Clock, Circle, Printer, RotateCcw, Ban, Edit2,
  AlertTriangle, Navigation, Camera, FileSignature, BarChart2,
  ChevronDown, ChevronUp, Layers, Map,
} from "lucide-react";
import type { DriverPin } from "@/components/DriversMap";

const DriversMap = dynamic(() => import("@/components/DriversMap"), {
  ssr: false,
  loading: () => (
    <div className="h-[500px] bg-sky-50 rounded-xl flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  ),
});

const rastreamentoDrivers: DriverPin[] = [
  { id: "1", nome: "Roberto Ferreira", status: "ON_ROUTE", statusLabel: "Em rota",    lat: -23.5614, lng: -46.6565, placa: "ABC-1D34", slaMedia: 91.8 },
  { id: "2", nome: "Marcos Oliveira",  status: "ON_ROUTE", statusLabel: "Em rota",    lat: -23.5489, lng: -46.6388, placa: "DEF-2E56", slaMedia: 88.2 },
  { id: "3", nome: "Paulo Santos",     status: "ACTIVE",   statusLabel: "Disponível", lat: -23.5832, lng: -46.6827, placa: "GHI-3F78", slaMedia: 96.6 },
  { id: "4", nome: "Thiago Ramos",     status: "INACTIVE", statusLabel: "Inativo",    lat: -23.5391, lng: -46.6514, placa: "JKL-4G90", slaMedia: 97.2 },
];
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import {
  STATUS_PEDIDO_COLORS,
  STATUS_PEDIDO_LABELS,
  TIPO_SERVICO_LABELS,
} from "@/types";
import type { StatusPedido, TipoServico } from "@/types";
import { formatDate, formatCurrency } from "@/lib/utils";
import { cn } from "@/lib/utils";

// ─── extended mock ────────────────────────────────────────────────────────────

interface TimelineEvt { label: string; done: boolean; ts: string | null; icon: string }
interface EnderecoAlteracao {
  novoEndereco: string; justificativa: string; alteradoEm: string;
}
type LocalizacaoPedido = "CD Porto Alegre" | "Em Transferência" | "CD Santa Catarina" | "Em Rota de Entrega";

interface PedidoDetail {
  id: string; numeroPedido: string; nomeDestinatario: string;
  telefoneDestinatario: string; enderecoCompleto: string;
  enderecoCidade: string; enderecoUF: string; enderecoCEP: string;
  volumes: number; pesoKg: number; valorDeclarado: number;
  tipoServico: TipoServico; status: StatusPedido;
  motorista: string | null; motoristaPlaca: string | null; motoristaVeiculo: string | null;
  dataPrevistaEntrega: Date; codigoRastreio: string | null; createdAt: Date;
  timeline: TimelineEvt[];
  podFoto?: string; podAssinatura?: string; podRecebedor?: string;
  alteracaoEndereco?: EnderecoAlteracao;
  localizacaoAtual: LocalizacaoPedido;
  isColeta: boolean;
  isReversa?: boolean;
}

const pedidosMock: PedidoDetail[] = [
  {
    id: "1", numeroPedido: "PED-2025-001", nomeDestinatario: "João Silva",
    telefoneDestinatario: "(11) 99876-5432", enderecoCompleto: "Rua Augusta, 123 — Consolação",
    enderecoCidade: "São Paulo", enderecoUF: "SP", enderecoCEP: "01310-100",
    volumes: 2, pesoKg: 2.5, valorDeclarado: 150.0,
    tipoServico: "EXPRESSO" as TipoServico, status: "EM_TRANSITO" as StatusPedido,
    motorista: "Roberto Ferreira", motoristaPlaca: "ABC-1D34", motoristaVeiculo: "Fiat Strada",
    dataPrevistaEntrega: new Date("2025-05-12"), codigoRastreio: "BR123456789BR",
    createdAt: new Date("2025-05-08"),
    localizacaoAtual: "Em Rota de Entrega",
    isColeta: false,
    timeline: [
      { label: "Pedido criado", done: true, ts: "08/05 09:00", icon: "check" },
      { label: "Aprovado sistema", done: true, ts: "08/05 09:05", icon: "check" },
      { label: "Separação em armazém", done: true, ts: "08/05 11:00", icon: "check" },
      { label: "Coletado pelo motorista", done: true, ts: "08/05 14:30", icon: "check" },
      { label: "Saiu para entrega", done: true, ts: "10/05 08:00", icon: "check" },
      { label: "Em entrega (última milha)", done: true, ts: "10/05 10:30", icon: "check" },
      { label: "Tentativa de entrega 1", done: true, ts: "10/05 11:15", icon: "check" },
      { label: "Entregue ao destinatário", done: false, ts: null, icon: "circle" },
    ],
  },
  {
    id: "2", numeroPedido: "PED-2025-002", nomeDestinatario: "Maria Souza",
    telefoneDestinatario: "(21) 98765-4321", enderecoCompleto: "Av. Atlântica, 456 — Copacabana",
    enderecoCidade: "Rio de Janeiro", enderecoUF: "RJ", enderecoCEP: "20040-020",
    volumes: 1, pesoKg: 1.2, valorDeclarado: 89.9,
    tipoServico: "ECONOMICO" as TipoServico, status: "ENTREGUE" as StatusPedido,
    motorista: "Paulo Santos", motoristaPlaca: "GHI-3F78", motoristaVeiculo: "Renault Master",
    dataPrevistaEntrega: new Date("2025-05-09"), codigoRastreio: "JD987654321BR",
    createdAt: new Date("2025-05-07"),
    localizacaoAtual: "CD Santa Catarina",
    isColeta: false,
    timeline: [
      { label: "Pedido criado", done: true, ts: "07/05 10:00", icon: "check" },
      { label: "Aprovado sistema", done: true, ts: "07/05 10:02", icon: "check" },
      { label: "Separação em armazém", done: true, ts: "07/05 13:00", icon: "check" },
      { label: "Coletado pelo motorista", done: true, ts: "07/05 16:00", icon: "check" },
      { label: "Saiu para entrega", done: true, ts: "09/05 07:30", icon: "check" },
      { label: "Em entrega (última milha)", done: true, ts: "09/05 10:00", icon: "check" },
      { label: "Entregue ao destinatário", done: true, ts: "09/05 11:45", icon: "check" },
      { label: "POD confirmado", done: true, ts: "09/05 11:46", icon: "check" },
    ],
    podRecebedor: "Maria Souza",
  },
  {
    id: "3", numeroPedido: "PED-2025-003", nomeDestinatario: "Carlos Mendes",
    telefoneDestinatario: "(31) 97654-3210", enderecoCompleto: "Rua da Bahia, 1000 — Centro",
    enderecoCidade: "Belo Horizonte", enderecoUF: "MG", enderecoCEP: "30130-170",
    volumes: 3, pesoKg: 5.0, valorDeclarado: 320.0,
    tipoServico: "ECONOMICO" as TipoServico, status: "PENDENTE" as StatusPedido,
    motorista: null, motoristaPlaca: null, motoristaVeiculo: null,
    dataPrevistaEntrega: new Date("2025-05-14"), codigoRastreio: null,
    createdAt: new Date("2025-05-09"),
    localizacaoAtual: "CD Porto Alegre",
    isColeta: true,
    timeline: [
      { label: "Pedido criado", done: true, ts: "09/05 08:00", icon: "check" },
      { label: "Aprovado sistema", done: false, ts: null, icon: "circle" },
      { label: "Separação em armazém", done: false, ts: null, icon: "circle" },
      { label: "Coletado pelo motorista", done: false, ts: null, icon: "circle" },
      { label: "Saiu para entrega", done: false, ts: null, icon: "circle" },
      { label: "Entregue ao destinatário", done: false, ts: null, icon: "circle" },
    ],
    alteracaoEndereco: {
      novoEndereco: "Av. do Contorno, 500 — Centro, BH/MG — CEP 30110-090",
      justificativa: "Destinatário solicitou mudança por não estar no endereço original.",
      alteradoEm: "09/05 14:30",
    },
  },
  {
    id: "4", numeroPedido: "PED-2025-004", nomeDestinatario: "Ana Lima",
    telefoneDestinatario: "(41) 96543-2109", enderecoCompleto: "Rua XV de Novembro, 234 — Centro",
    enderecoCidade: "Curitiba", enderecoUF: "PR", enderecoCEP: "80010-010",
    volumes: 1, pesoKg: 0.8, valorDeclarado: 45.0,
    tipoServico: "MESMO_DIA" as TipoServico, status: "OCORRENCIA" as StatusPedido,
    motorista: "Roberto Ferreira", motoristaPlaca: "ABC-1D34", motoristaVeiculo: "Fiat Strada",
    dataPrevistaEntrega: new Date("2025-05-09"), codigoRastreio: "LG112233445BR",
    createdAt: new Date("2025-05-09"),
    localizacaoAtual: "Em Transferência",
    isColeta: false,
    timeline: [
      { label: "Pedido criado", done: true, ts: "09/05 07:00", icon: "check" },
      { label: "Aprovado sistema", done: true, ts: "09/05 07:02", icon: "check" },
      { label: "Separação em armazém", done: true, ts: "09/05 08:30", icon: "check" },
      { label: "Coletado pelo motorista", done: true, ts: "09/05 09:00", icon: "check" },
      { label: "Saiu para entrega", done: true, ts: "09/05 10:00", icon: "check" },
      { label: "Em entrega (última milha)", done: true, ts: "09/05 11:00", icon: "check" },
      { label: "Ocorrência registrada", done: true, ts: "09/05 11:20", icon: "alert" },
    ],
  },
  {
    id: "5", numeroPedido: "REV-2025-001", nomeDestinatario: "Fernanda Rocha",
    telefoneDestinatario: "(51) 99988-7766", enderecoCompleto: "Av. Ipiranga, 500 — Centro",
    enderecoCidade: "Porto Alegre", enderecoUF: "RS", enderecoCEP: "90160-093",
    volumes: 1, pesoKg: 1.5, valorDeclarado: 180.0,
    tipoServico: "ECONOMICO" as TipoServico, status: "EM_TRANSITO" as StatusPedido,
    motorista: "Marcos Oliveira", motoristaPlaca: "DEF-2E56", motoristaVeiculo: "VW Saveiro",
    dataPrevistaEntrega: new Date("2025-05-13"), codigoRastreio: "RV554433221BR",
    createdAt: new Date("2025-05-10"),
    localizacaoAtual: "Em Rota de Entrega",
    isColeta: false, isReversa: true,
    timeline: [
      { label: "Devolução solicitada", done: true, ts: "10/05 08:00", icon: "check" },
      { label: "Autorizada para coleta", done: true, ts: "10/05 09:00", icon: "check" },
      { label: "Coletado pelo motorista", done: true, ts: "10/05 14:00", icon: "check" },
      { label: "Em retorno ao CD", done: false, ts: null, icon: "circle" },
      { label: "Recebido no CD", done: false, ts: null, icon: "circle" },
    ],
  },
];

// ─── alter address modal ──────────────────────────────────────────────────────

function ModalAlterarEndereco({
  pedido,
  onClose,
  onSave,
}: {
  pedido: PedidoDetail;
  onClose: () => void;
  onSave: (novoEndereco: string, justificativa: string) => void;
}) {
  const [novoEndereco, setNovoEndereco] = useState(pedido.enderecoCompleto);
  const [justificativa, setJustificativa] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!novoEndereco.trim() || !justificativa.trim()) return;
    setSaving(true);
    await new Promise((r) => setTimeout(r, 600));
    onSave(novoEndereco.trim(), justificativa.trim());
    setSaving(false);
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <div className="flex items-start gap-3 mb-5">
          <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <Edit2 size={18} className="text-amber-600" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900">Alterar endereço</h3>
            <p className="text-xs text-gray-400 mt-0.5">{pedido.numeroPedido} · {pedido.nomeDestinatario}</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Novo endereço <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={novoEndereco}
              onChange={(e) => setNovoEndereco(e.target.value)}
              className="w-full border-2 border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-amber-300"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Justificativa <span className="text-red-500">*</span>
            </label>
            <textarea
              value={justificativa}
              onChange={(e) => setJustificativa(e.target.value)}
              placeholder="Descreva o motivo da alteração..."
              rows={3}
              className="w-full border-2 border-gray-200 rounded-xl px-3.5 py-2.5 text-sm resize-none focus:outline-none focus:border-amber-300"
            />
          </div>
          <div className="bg-amber-50 rounded-xl px-3 py-2 text-xs text-amber-700">
            O motorista será notificado sobre a alteração de endereço imediatamente.
          </div>
        </div>

        <div className="flex gap-3 mt-5">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 border-2 border-gray-200 text-gray-700 font-semibold rounded-xl text-sm hover:bg-gray-50"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={!novoEndereco.trim() || !justificativa.trim() || saving}
            className="flex-1 py-2.5 bg-amber-500 text-white font-bold rounded-xl text-sm hover:bg-amber-600 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {saving ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Edit2 size={14} />
            )}
            Confirmar alteração
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── drawer component ─────────────────────────────────────────────────────────

function PedidoDrawer({ pedido: initialPedido, onClose }: { pedido: PedidoDetail; onClose: () => void }) {
  const [pedido, setPedido] = useState(initialPedido);
  const [showAlterarEndereco, setShowAlterarEndereco] = useState(false);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) { if (e.key === "Escape") onClose(); }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  function handleSaveEndereco(novoEndereco: string, justificativa: string) {
    setPedido((prev) => ({
      ...prev,
      enderecoCompleto: novoEndereco,
      alteracaoEndereco: {
        novoEndereco,
        justificativa,
        alteradoEm: new Date().toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }),
      },
      timeline: [
        ...prev.timeline,
        { label: "Endereço alterado pelo admin", done: true, ts: new Date().toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }), icon: "edit" },
      ],
    }));
    setShowAlterarEndereco(false);
  }

  return (
    <>
      {/* backdrop */}
      <div className="fixed inset-0 bg-black/30 z-40 backdrop-blur-sm" onClick={onClose} />
      {/* drawer */}
      <div className="fixed top-0 right-0 bottom-0 w-full max-w-lg bg-white z-50 shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-200">
        {/* header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 flex-shrink-0">
          <div>
            <p className="font-mono text-xs text-blue-600">{pedido.numeroPedido}</p>
            <h2 className="font-bold text-gray-900 text-lg leading-tight">{pedido.nomeDestinatario}</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
            <X size={20} className="text-gray-400" />
          </button>
        </div>

        {/* body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* Alteração de endereço banner */}
          {pedido.alteracaoEndereco && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
              <div className="flex items-center gap-2 mb-1">
                <AlertTriangle size={14} className="text-amber-500" />
                <p className="text-xs font-bold text-amber-700">Endereço alterado em {pedido.alteracaoEndereco.alteradoEm}</p>
              </div>
              <p className="text-xs text-amber-800 font-medium">{pedido.alteracaoEndereco.novoEndereco}</p>
              <p className="text-xs text-amber-600 mt-1">{pedido.alteracaoEndereco.justificativa}</p>
            </div>
          )}

          {/* Dados do Pedido */}
          <Section title="Dados do Pedido" icon={<Package size={14} className="text-blue-500" />}>
            <InfoRow label="Destinatário" value={pedido.nomeDestinatario} />
            {pedido.telefoneDestinatario && (
              <InfoRow label="Telefone" value={pedido.telefoneDestinatario} icon={<Phone size={13} className="text-gray-400" />} />
            )}
            <div className="flex items-start gap-2 text-sm mb-1.5">
              <MapPin size={13} className="text-gray-400 mt-0.5 flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <span className="text-gray-400 text-xs">Endereço: </span>
                <span className="text-gray-900">{pedido.enderecoCompleto}, {pedido.enderecoCidade}/{pedido.enderecoUF} — CEP {pedido.enderecoCEP}</span>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-2">
              <MiniStat label="Volumes" value={pedido.volumes} />
              <MiniStat label="Peso" value={`${pedido.pesoKg} kg`} />
              <MiniStat label="Valor" value={formatCurrency(pedido.valorDeclarado)} />
            </div>
          </Section>

          {/* Motorista */}
          {pedido.motorista && (
            <Section title="Motorista" icon={<Truck size={14} className="text-blue-500" />}>
              <InfoRow label="Nome" value={pedido.motorista} icon={<User size={13} className="text-gray-400" />} />
              <div className="flex gap-3 mt-1">
                <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded font-mono">{pedido.motoristaPlaca}</span>
                <span className="text-xs text-gray-500">{pedido.motoristaVeiculo}</span>
              </div>
            </Section>
          )}

          {/* Timeline histórico completo */}
          <Section title="Histórico Completo" icon={<Layers size={14} className="text-blue-500" />}>
            <div className="relative">
              <div className="absolute left-[9px] top-2 bottom-2 w-0.5 bg-gray-200" />
              <div className="space-y-2.5">
                {pedido.timeline.map((evt, i) => {
                  const isEdit = evt.icon === "edit";
                  const isAlert = evt.icon === "alert";
                  const isDone = evt.done;
                  return (
                    <div key={i} className="flex gap-3 items-start relative z-10">
                      <div className={cn(
                        "w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5",
                        isDone && !isAlert && !isEdit ? "bg-green-500" :
                        isAlert ? "bg-orange-500" :
                        isEdit ? "bg-amber-400" : "bg-gray-200"
                      )}>
                        {isDone && !isAlert && !isEdit ? <CheckCircle size={11} className="text-white" /> :
                         isAlert ? <span className="text-white text-[9px] font-bold">!</span> :
                         isEdit ? <Edit2 size={10} className="text-white" /> :
                         <Circle size={8} className="text-gray-400" />}
                      </div>
                      <div className="flex-1">
                        <p className={cn("text-sm font-medium leading-tight", isDone ? "text-gray-900" : "text-gray-400")}>{evt.label}</p>
                        {evt.ts && <p className="text-xs text-gray-400 mt-0.5">{evt.ts}</p>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Section>

          {/* POD */}
          {pedido.status === "ENTREGUE" && (
            <Section title="Comprovante de Entrega (POD)" icon={<CheckCircle size={14} className="text-green-500" />}>
              {pedido.podRecebedor && <InfoRow label="Recebedor" value={pedido.podRecebedor} />}
              <div className="grid grid-cols-2 gap-3 mt-2">
                <div className="h-24 bg-gray-100 rounded-xl flex flex-col items-center justify-center gap-1.5 text-xs text-gray-400 border border-dashed border-gray-200">
                  <Camera size={16} className="text-gray-300" />
                  Foto de entrega
                </div>
                <div className="h-24 bg-gray-100 rounded-xl flex flex-col items-center justify-center gap-1.5 text-xs text-gray-400 border border-dashed border-gray-200">
                  <FileSignature size={16} className="text-gray-300" />
                  Assinatura
                </div>
              </div>
            </Section>
          )}
        </div>

        {/* footer actions */}
        <div className="px-5 py-4 border-t border-gray-100 flex gap-2 flex-shrink-0 flex-wrap">
          <button className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors">
            <Ban size={13} /> Cancelar
          </button>
          <button className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-amber-600 border border-amber-200 rounded-lg hover:bg-amber-50 transition-colors">
            <RotateCcw size={13} /> Reagendar
          </button>
          <button
            onClick={() => setShowAlterarEndereco(true)}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
          >
            <Navigation size={13} /> Alterar Endereço
          </button>
          <button className="ml-auto flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <Printer size={13} /> Imprimir Etiqueta
          </button>
        </div>
      </div>

      {showAlterarEndereco && (
        <ModalAlterarEndereco
          pedido={pedido}
          onClose={() => setShowAlterarEndereco(false)}
          onSave={handleSaveEndereco}
        />
      )}
    </>
  );
}

// ─── helpers ──────────────────────────────────────────────────────────────────

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-1.5 mb-3">
        {icon}
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{title}</p>
      </div>
      {children}
    </div>
  );
}

function InfoRow({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2 text-sm mb-1.5">
      {icon && <span className="mt-0.5 flex-shrink-0">{icon}</span>}
      <div className="min-w-0">
        <span className="text-gray-400 text-xs">{label}: </span>
        <span className="text-gray-900">{value}</span>
      </div>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-gray-50 rounded-lg p-2 text-center">
      <p className="text-sm font-bold text-gray-900">{value}</p>
      <p className="text-xs text-gray-400">{label}</p>
    </div>
  );
}

// ─── Filter Panel ─────────────────────────────────────────────────────────────

interface FilterState {
  status: StatusPedido | "";
  motorista: string;
  tipoServico: TipoServico | "";
  prazo: "todos" | "hoje" | "atrasado";
  tipoPedido: "" | "NORMAL" | "COLETA" | "REVERSA";
}

const FILTER_INIT: FilterState = { status: "", motorista: "", tipoServico: "", prazo: "todos", tipoPedido: "" };

function FilterPanel({
  filters,
  onChange,
  onReset,
  onClose,
}: {
  filters: FilterState;
  onChange: (f: Partial<FilterState>) => void;
  onReset: () => void;
  onClose: () => void;
}) {
  const motoristas = Array.from(new Set(pedidosMock.map((p) => p.motorista).filter(Boolean) as string[]));
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-4 shadow-lg">
      <div className="flex items-center justify-between">
        <p className="font-bold text-gray-900 text-sm">Filtros detalhados</p>
        <div className="flex gap-2">
          <button onClick={onReset} className="text-xs text-gray-400 hover:text-gray-600">Limpar</button>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg"><X size={14} /></button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-semibold text-gray-500 mb-1 block">Status</label>
          <select
            value={filters.status}
            onChange={(e) => onChange({ status: e.target.value as StatusPedido | "" })}
            className="w-full border border-gray-200 rounded-lg px-2.5 py-2 text-xs focus:outline-none focus:border-blue-300 bg-white"
          >
            <option value="">Todos</option>
            {(["PENDENTE", "EM_TRANSITO", "ENTREGUE", "OCORRENCIA"] as StatusPedido[]).map((s) => (
              <option key={s} value={s}>{STATUS_PEDIDO_LABELS[s]}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold text-gray-500 mb-1 block">Motorista</label>
          <select
            value={filters.motorista}
            onChange={(e) => onChange({ motorista: e.target.value })}
            className="w-full border border-gray-200 rounded-lg px-2.5 py-2 text-xs focus:outline-none focus:border-blue-300 bg-white"
          >
            <option value="">Todos</option>
            {motoristas.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold text-gray-500 mb-1 block">Serviço</label>
          <select
            value={filters.tipoServico}
            onChange={(e) => onChange({ tipoServico: e.target.value as TipoServico | "" })}
            className="w-full border border-gray-200 rounded-lg px-2.5 py-2 text-xs focus:outline-none focus:border-blue-300 bg-white"
          >
            <option value="">Todos</option>
            {(["EXPRESSO", "ECONOMICO", "MESMO_DIA"] as TipoServico[]).map((t) => (
              <option key={t} value={t}>{TIPO_SERVICO_LABELS[t]}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold text-gray-500 mb-1 block">Prazo</label>
          <select
            value={filters.prazo}
            onChange={(e) => onChange({ prazo: e.target.value as FilterState["prazo"] })}
            className="w-full border border-gray-200 rounded-lg px-2.5 py-2 text-xs focus:outline-none focus:border-blue-300 bg-white"
          >
            <option value="todos">Todos</option>
            <option value="hoje">Entrega hoje</option>
            <option value="atrasado">Atrasados</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold text-gray-500 mb-1 block">Tipo de Pedido</label>
          <select
            value={filters.tipoPedido}
            onChange={(e) => onChange({ tipoPedido: e.target.value as FilterState["tipoPedido"] })}
            className="w-full border border-gray-200 rounded-lg px-2.5 py-2 text-xs focus:outline-none focus:border-blue-300 bg-white"
          >
            <option value="">Todos</option>
            <option value="NORMAL">Normal</option>
            <option value="COLETA">Coleta</option>
            <option value="REVERSA">Reversa</option>
          </select>
        </div>
      </div>
    </div>
  );
}

// ─── main page ────────────────────────────────────────────────────────────────

const QUICK_STATUS: { value: StatusPedido | ""; label: string }[] = [
  { value: "", label: "Todos" },
  { value: "PENDENTE", label: "Pendentes" },
  { value: "EM_TRANSITO", label: "Em trânsito" },
  { value: "ENTREGUE", label: "Entregues" },
  { value: "OCORRENCIA", label: "Ocorrências" },
];

type PageTab = "lista" | "rastreamento";

export default function PedidosPage() {
  const [pageTab, setPageTab] = useState<PageTab>("lista");
  const [selected, setSelected] = useState<PedidoDetail | null>(null);
  const [search, setSearch] = useState("");
  const [quickStatus, setQuickStatus] = useState<StatusPedido | "">("");
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [filters, setFilters] = useState<FilterState>(FILTER_INIT);

  const handleClose = useCallback(() => setSelected(null), []);

  const today = new Date(); today.setHours(0, 0, 0, 0);

  const filtered = pedidosMock.filter((p) => {
    const matchSearch = !search ||
      p.nomeDestinatario.toLowerCase().includes(search.toLowerCase()) ||
      p.numeroPedido.toLowerCase().includes(search.toLowerCase()) ||
      (p.codigoRastreio?.toLowerCase().includes(search.toLowerCase()) ?? false);
    const matchQuickStatus = !quickStatus || p.status === quickStatus;
    const matchStatus = !filters.status || p.status === filters.status;
    const matchMotorista = !filters.motorista || p.motorista === filters.motorista;
    const matchServico = !filters.tipoServico || p.tipoServico === filters.tipoServico;
    const matchTipo = !filters.tipoPedido ? true :
      filters.tipoPedido === "COLETA" ? p.isColeta :
      filters.tipoPedido === "REVERSA" ? !!p.isReversa :
      !p.isColeta && !p.isReversa;
    const matchPrazo = filters.prazo === "todos" ? true :
      filters.prazo === "hoje" ? (
        p.dataPrevistaEntrega >= today &&
        p.dataPrevistaEntrega < new Date(today.getTime() + 86400000)
      ) : (
        p.dataPrevistaEntrega < today && p.status !== "ENTREGUE"
      );
    return matchSearch && matchQuickStatus && matchStatus && matchMotorista && matchServico && matchTipo && matchPrazo;
  });

  const activeFilterCount = Object.values(filters).filter((v) => v && v !== "todos").length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Consulta de Pedidos</h1>
          <p className="text-sm text-gray-500 mt-1">Gestão de ordens de coleta e entrega</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
            <button onClick={() => setPageTab("lista")} className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all", pageTab === "lista" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700")}>
              <Package size={14} /> Lista
            </button>
            <button onClick={() => setPageTab("rastreamento")} className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all", pageTab === "rastreamento" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700")}>
              <Map size={14} /> Rastreamento
            </button>
          </div>
          <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
            <Plus size={16} /> Novo Pedido
          </button>
        </div>
      </div>

      {/* Rastreamento tab */}
      {pageTab === "rastreamento" && (
        <div className="space-y-4">
          <div className="grid grid-cols-4 gap-4 text-center">
            {(["ENTREGUE","EM_TRANSITO","PENDENTE","OCORRENCIA"] as StatusPedido[]).map((s) => (
              <div key={s} className="bg-white border border-gray-200 rounded-xl p-4">
                <p className="text-2xl font-bold text-gray-900">{pedidosMock.filter((p) => p.status === s).length}</p>
                <Badge className={`mt-1 ${STATUS_PEDIDO_COLORS[s]}`}>{STATUS_PEDIDO_LABELS[s]}</Badge>
              </div>
            ))}
          </div>
          <div style={{ height: 500 }} className="rounded-xl overflow-hidden border border-gray-200">
            <DriversMap drivers={rastreamentoDrivers} />
          </div>
        </div>
      )}

      {/* Lista tab */}
      {pageTab === "lista" && (<>

      {/* Quick status chips */}
      <div className="flex gap-2 flex-wrap">
        {QUICK_STATUS.map(({ value, label }) => {
          const count = value === "" ? pedidosMock.length : pedidosMock.filter((p) => p.status === value).length;
          return (
            <button
              key={value}
              onClick={() => { setQuickStatus(value); setFilters(FILTER_INIT); }}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors",
                quickStatus === value && !activeFilterCount
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-gray-600 border-gray-200 hover:border-gray-300"
              )}
            >
              {label}
              <span className={cn(
                "text-[10px] px-1.5 py-0.5 rounded-full font-bold min-w-[18px] text-center",
                quickStatus === value && !activeFilterCount ? "bg-white/20 text-white" : "bg-gray-100 text-gray-500"
              )}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search + filter button */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por pedido, destinatário, rastreio..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <button
          onClick={() => setShowFilterPanel((v) => !v)}
          className={cn(
            "flex items-center gap-2 border px-4 py-2.5 rounded-lg text-sm font-medium transition-colors relative",
            activeFilterCount > 0
              ? "bg-blue-50 border-blue-300 text-blue-700"
              : "border-gray-200 text-gray-600 hover:bg-gray-50"
          )}
        >
          <Filter size={16} />
          Filtrar
          {activeFilterCount > 0 && (
            <span className="bg-blue-600 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
          {showFilterPanel ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>

      {/* Filter panel */}
      {showFilterPanel && (
        <FilterPanel
          filters={filters}
          onChange={(f) => { setFilters((prev) => ({ ...prev, ...f })); setQuickStatus(""); }}
          onReset={() => setFilters(FILTER_INIT)}
          onClose={() => setShowFilterPanel(false)}
        />
      )}

      {/* Stat tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {(["PENDENTE", "EM_TRANSITO", "ENTREGUE", "OCORRENCIA"] as StatusPedido[]).map((status) => (
          <button
            key={status}
            onClick={() => { setQuickStatus(status === quickStatus ? "" : status); setFilters(FILTER_INIT); }}
            className={cn(
              "bg-white border rounded-xl p-4 text-center transition-all",
              quickStatus === status ? "border-blue-400 ring-1 ring-blue-200 shadow-sm" : "border-gray-200 hover:border-gray-300"
            )}
          >
            <p className="text-2xl font-bold text-gray-900">
              {pedidosMock.filter((p) => p.status === status).length}
            </p>
            <Badge className={`mt-1 ${STATUS_PEDIDO_COLORS[status]}`}>
              {STATUS_PEDIDO_LABELS[status]}
            </Badge>
          </button>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>
            Lista de Pedidos
            <span className="ml-2 text-sm font-normal text-gray-400">({filtered.length})</span>
          </CardTitle>
          {(activeFilterCount > 0 || quickStatus) && (
            <button
              onClick={() => { setFilters(FILTER_INIT); setQuickStatus(""); }}
              className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600"
            >
              <X size={12} /> Limpar filtros
            </button>
          )}
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
                <tr>
                  {["Pedido", "Tipo", "Destinatário", "Destino", "Localização", "Peso", "Valor", "Serviço", "Motorista", "Prazo", "Status", "Ações"].map((h) => (
                    <th key={h} className="px-5 py-3 text-left font-semibold tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((pedido) => (
                  <tr
                    key={pedido.id}
                    className="hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={() => setSelected(pedido)}
                  >
                    <td className="px-5 py-3">
                      <div className="font-mono text-xs text-blue-600">{pedido.numeroPedido}</div>
                      {pedido.codigoRastreio && (
                        <div className="text-xs text-gray-400 mt-0.5">{pedido.codigoRastreio}</div>
                      )}
                      {pedido.alteracaoEndereco && (
                        <div className="flex items-center gap-1 mt-0.5">
                          <AlertTriangle size={9} className="text-amber-500" />
                          <span className="text-[10px] text-amber-600 font-semibold">End. alterado</span>
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      {pedido.isReversa ? (
                        <span className="inline-flex items-center text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 whitespace-nowrap">
                          Reversa
                        </span>
                      ) : pedido.isColeta ? (
                        <span className="inline-flex items-center text-[11px] font-bold px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 whitespace-nowrap">
                          Coleta
                        </span>
                      ) : (
                        <span className="inline-flex items-center text-[11px] font-bold px-2.5 py-1 rounded-full bg-green-100 text-green-700 whitespace-nowrap">
                          Entrega
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3 font-medium text-gray-900">{pedido.nomeDestinatario}</td>
                    <td className="px-5 py-3 text-gray-500">{pedido.enderecoCidade}/{pedido.enderecoUF}</td>
                    <td className="px-5 py-3">
                      <div className="space-y-1">
                        <span className={cn(
                          "inline-block text-[10px] px-2 py-0.5 rounded-full font-semibold whitespace-nowrap",
                          pedido.localizacaoAtual === "CD Porto Alegre" ? "bg-purple-100 text-purple-700" :
                          pedido.localizacaoAtual === "Em Transferência" ? "bg-amber-100 text-amber-700" :
                          pedido.localizacaoAtual === "CD Santa Catarina" ? "bg-indigo-100 text-indigo-700" :
                          "bg-green-100 text-green-700"
                        )}>
                          {pedido.localizacaoAtual}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-gray-500">{pedido.pesoKg} kg</td>
                    <td className="px-5 py-3 text-gray-500">{formatCurrency(pedido.valorDeclarado)}</td>
                    <td className="px-5 py-3">
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                        {TIPO_SERVICO_LABELS[pedido.tipoServico]}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-gray-500">{pedido.motorista ?? "-"}</td>
                    <td className="px-5 py-3 text-gray-500">{formatDate(pedido.dataPrevistaEntrega)}</td>
                    <td className="px-5 py-3">
                      <Badge className={STATUS_PEDIDO_COLORS[pedido.status]}>
                        {STATUS_PEDIDO_LABELS[pedido.status]}
                      </Badge>
                    </td>
                    <td className="px-5 py-3">
                      <button
                        onClick={(e) => { e.stopPropagation(); setSelected(pedido); }}
                        className="text-xs text-blue-600 font-medium hover:text-blue-700 whitespace-nowrap"
                      >
                        Ver detalhes
                      </button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={11} className="px-5 py-10 text-center text-gray-400">
                      <BarChart2 size={32} className="mx-auto mb-2 opacity-20" />
                      <p className="text-sm">Nenhum pedido encontrado com os filtros selecionados</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {selected && <PedidoDrawer pedido={selected} onClose={handleClose} />}
      </>)}
    </div>
  );
}
