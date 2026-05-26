"use client";

import { useState } from "react";
import { Download, Plus, Printer, FileText, Check, FileCheck2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { formatDate, formatCurrency } from "@/lib/utils";

// ─── CT-e mock data ───────────────────────────────────────────────────────────

interface CTeEntry {
  id: string;
  chave: string;
  numero: string;
  serie: string;
  dataEmissao: Date;
  emitente: string;
  destinatario: string;
  tomador: string;
  origem: string;
  destino: string;
  valorTotal: number;
  pesoKg: number;
  status: "AUTORIZADO" | "CANCELADO" | "PENDENTE";
  modal: string;
  nfes: string[];
}

const cteMock: CTeEntry[] = [
  {
    id: "cte-001", chave: "35250530124507000108570010000001231000012312", numero: "000001231", serie: "001",
    dataEmissao: new Date("2025-05-10T08:00:00"), emitente: "CUBBO TECNOLOGIA S.A.",
    destinatario: "João Silva", tomador: "Remetente", origem: "São Paulo/SP", destino: "Porto Alegre/RS",
    valorTotal: 4250.0, pesoKg: 28.4, status: "AUTORIZADO", modal: "Rodoviário",
    nfes: ["NF-12345", "NF-12346", "NF-12347"],
  },
  {
    id: "cte-002", chave: "35250530124507000108570010000001232000012328", numero: "000001232", serie: "001",
    dataEmissao: new Date("2025-05-09T07:30:00"), emitente: "CUBBO TECNOLOGIA S.A.",
    destinatario: "Fernanda Rocha", tomador: "Remetente", origem: "São Paulo/SP", destino: "Curitiba/PR",
    valorTotal: 9800.0, pesoKg: 56.1, status: "AUTORIZADO", modal: "Rodoviário",
    nfes: ["NF-12348", "NF-12349"],
  },
  {
    id: "cte-003", chave: "35250530124507000108570010000001233000012335", numero: "000001233", serie: "001",
    dataEmissao: new Date("2025-05-10T09:15:00"), emitente: "CUBBO TECNOLOGIA S.A.",
    destinatario: "Bruno Torres", tomador: "Tomador", origem: "São Paulo/SP", destino: "Belo Horizonte/MG",
    valorTotal: 1890.0, pesoKg: 12.0, status: "PENDENTE", modal: "Rodoviário",
    nfes: ["NF-12350"],
  },
  {
    id: "cte-004", chave: "35250530124507000108570010000001220000012206", numero: "000001220", serie: "001",
    dataEmissao: new Date("2025-05-07T14:00:00"), emitente: "CUBBO TECNOLOGIA S.A.",
    destinatario: "Ana Costa", tomador: "Remetente", origem: "Rio de Janeiro/RJ", destino: "São Paulo/SP",
    valorTotal: 2100.0, pesoKg: 18.2, status: "CANCELADO", modal: "Rodoviário",
    nfes: ["NF-12310"],
  },
];

const cteStatusColors: Record<CTeEntry["status"], string> = {
  AUTORIZADO: "bg-green-100 text-green-700",
  CANCELADO: "bg-red-100 text-red-700",
  PENDENTE: "bg-yellow-100 text-yellow-700",
};

function CTePage() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">Conhecimentos de Transporte Eletrônico emitidos</p>
        <button className="flex items-center gap-2 bg-blue-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">
          <Plus size={14} /> Emitir CT-e
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <p className="text-2xl font-black text-green-600">{cteMock.filter(c => c.status === "AUTORIZADO").length}</p>
          <p className="text-xs text-gray-500 mt-0.5">Autorizados</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <p className="text-2xl font-black text-yellow-500">{cteMock.filter(c => c.status === "PENDENTE").length}</p>
          <p className="text-xs text-gray-500 mt-0.5">Pendentes</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <p className="text-2xl font-black text-red-500">{cteMock.filter(c => c.status === "CANCELADO").length}</p>
          <p className="text-xs text-gray-500 mt-0.5">Cancelados</p>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle>CT-e Emitidos</CardTitle></CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[900px]">
              <thead className="bg-gray-50 text-xs text-gray-400 uppercase tracking-wider">
                <tr>
                  {["Número/Série", "Data Emissão", "Emitente", "Destinatário", "Origem → Destino", "NF-e vinculadas", "Peso", "Valor", "Status", ""].map((h) => (
                    <th key={h} className="px-4 py-2.5 text-left font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {cteMock.map((cte) => (
                  <tr key={cte.id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-mono text-xs font-bold text-blue-600">{cte.numero}/{cte.serie}</p>
                      <p className="text-[10px] text-gray-400 mt-0.5 font-mono truncate max-w-[120px]" title={cte.chave}>{cte.chave.slice(0, 18)}…</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600">{cte.dataEmissao.toLocaleDateString("pt-BR")} {cte.dataEmissao.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</td>
                    <td className="px-4 py-3 text-xs text-gray-700 font-medium">{cte.emitente}</td>
                    <td className="px-4 py-3 text-xs text-gray-700">{cte.destinatario}<br /><span className="text-gray-400">{cte.tomador}</span></td>
                    <td className="px-4 py-3 text-xs text-gray-600">{cte.origem}<br /><span className="font-semibold text-gray-800">→ {cte.destino}</span></td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-0.5">
                        {cte.nfes.map((nf) => (
                          <span key={nf} className="text-[10px] font-mono bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">{nf}</span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600">{cte.pesoKg} kg</td>
                    <td className="px-4 py-3 text-xs font-semibold text-gray-900">{formatCurrency(cte.valorTotal)}</td>
                    <td className="px-4 py-3"><Badge className={cteStatusColors[cte.status]}>{cte.status}</Badge></td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50" title="Baixar DACTE"><Download size={12} /></button>
                        <button className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50" title="Imprimir"><Printer size={12} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── mock data ────────────────────────────────────────────────────────────────

const romaneiosMock = [
  {
    id: "ROM-2025-042",
    data: new Date("2025-05-10"),
    motorista: "Roberto Ferreira",
    cpfMotorista: "123.456.789-00",
    placaVeiculo: "ABC-1D34",
    veiculo: "Fiat Strada",
    rota: "Rota SP Centro",
    totalPedidos: 12,
    totalVolumes: 18,
    totalPeso: 28.4,
    totalValor: 4250.0,
    status: "EMITIDO",
    emitidoEm: new Date("2025-05-10T08:00:00"),
    observacoes: "Priorizar entregas do bairro Consolação pela manhã.",
    pedidos: [
      { numero: "PED-2025-001", nf: "NF-12345", destinatario: "João Silva", endereco: "Rua Augusta, 123 — Consolação", cep: "01310-100", volumes: 2, peso: 2.5, valor: 150.0 },
      { numero: "PED-2025-007", nf: "NF-12346", destinatario: "Fernanda Rocha", endereco: "Av. Paulista, 789 — Bela Vista", cep: "01320-010", volumes: 1, peso: 1.8, valor: 320.0 },
      { numero: "PED-2025-011", nf: "NF-12347", destinatario: "Bruno Torres", endereco: "Rua Oscar Freire, 321 — Jardins", cep: "01330-900", volumes: 3, peso: 3.2, valor: 89.9 },
    ],
  },
  {
    id: "ROM-2025-041",
    data: new Date("2025-05-09"),
    motorista: "Paulo Santos",
    cpfMotorista: "234.567.890-11",
    placaVeiculo: "GHI-3F78",
    veiculo: "Renault Master",
    rota: "Rota SP ABC",
    totalPedidos: 24,
    totalVolumes: 36,
    totalPeso: 56.1,
    totalValor: 9800.0,
    status: "EMITIDO",
    emitidoEm: new Date("2025-05-09T07:30:00"),
    observacoes: "",
    pedidos: [],
  },
  {
    id: "ROM-2025-043",
    data: new Date("2025-05-10"),
    motorista: "Marcos Oliveira",
    cpfMotorista: "345.678.901-22",
    placaVeiculo: "DEF-2E56",
    veiculo: "VW Saveiro",
    rota: "—",
    totalPedidos: 8,
    totalVolumes: 12,
    totalPeso: 12.0,
    totalValor: 1890.0,
    status: "RASCUNHO",
    emitidoEm: null,
    observacoes: "",
    pedidos: [],
  },
];

type Romaneio = typeof romaneiosMock[0];

// ─── preview component ────────────────────────────────────────────────────────

function RomaneioPreview({ rom }: { rom: Romaneio }) {
  const emissao = rom.emitidoEm
    ? rom.emitidoEm.toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })
    : "—";

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden text-xs font-sans">
      {/* Document header */}
      <div className="bg-gray-800 text-white px-6 py-4 flex items-center justify-between">
        <div>
          <p className="text-[10px] text-gray-400 uppercase tracking-widest mb-0.5">Romaneio de Entrega</p>
          <p className="text-lg font-black">{rom.id}</p>
        </div>
        <div className="text-right">
          <p className="font-bold text-sm">CUBBO TECNOLOGIA S.A.</p>
          <p className="text-gray-400 text-[11px]">CNPJ: 30.124.507/0001-08</p>
          <p className="text-gray-400 text-[11px]">Emissão: {emissao}</p>
        </div>
      </div>

      {/* 01 Dados da Carga */}
      <div className="px-6 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2 mb-3">
          <span className="bg-blue-600 text-white text-[10px] font-black px-2 py-0.5 rounded">01</span>
          <p className="font-bold text-gray-800 text-sm">DADOS DA CARGA</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex gap-2">
              <span className="text-gray-400 w-24 flex-shrink-0">Motorista:</span>
              <span className="font-semibold text-gray-800">{rom.motorista}</span>
            </div>
            <div className="flex gap-2">
              <span className="text-gray-400 w-24 flex-shrink-0">CPF:</span>
              <span className="text-gray-700">{rom.cpfMotorista}</span>
            </div>
            <div className="flex gap-2">
              <span className="text-gray-400 w-24 flex-shrink-0">Veículo:</span>
              <span className="text-gray-700">{rom.veiculo}</span>
            </div>
            <div className="flex gap-2">
              <span className="text-gray-400 w-24 flex-shrink-0">Placa:</span>
              <span className="font-mono text-gray-700">{rom.placaVeiculo}</span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex gap-2">
              <span className="text-gray-400 w-24 flex-shrink-0">Rota:</span>
              <span className="text-gray-700">{rom.rota}</span>
            </div>
            <div className="flex gap-2">
              <span className="text-gray-400 w-24 flex-shrink-0">Data entrega:</span>
              <span className="text-gray-700">{formatDate(rom.data)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 02 Totais */}
      <div className="px-6 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2 mb-3">
          <span className="bg-blue-600 text-white text-[10px] font-black px-2 py-0.5 rounded">02</span>
          <p className="font-bold text-gray-800 text-sm">TOTAIS</p>
        </div>
        <div className="grid grid-cols-4 gap-3">
          {[
            { label: "Pedidos", value: rom.totalPedidos },
            { label: "Volumes", value: rom.totalVolumes },
            { label: "Peso total", value: `${rom.totalPeso} kg` },
            { label: "Valor declarado", value: formatCurrency(rom.totalValor) },
          ].map(({ label, value }) => (
            <div key={label} className="bg-gray-50 rounded-xl p-3 text-center border border-gray-200">
              <p className="font-black text-gray-900 text-base">{value}</p>
              <p className="text-gray-400 text-[10px] mt-0.5 uppercase tracking-wide">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 03 Pedidos / NFs */}
      <div className="px-6 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2 mb-3">
          <span className="bg-blue-600 text-white text-[10px] font-black px-2 py-0.5 rounded">03</span>
          <p className="font-bold text-gray-800 text-sm">PEDIDOS / NOTAS FISCAIS</p>
        </div>
        {rom.pedidos.length > 0 ? (
          <table className="w-full text-[11px] border-collapse">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-gray-200 px-3 py-2 text-left font-bold text-gray-700">Pedido</th>
                <th className="border border-gray-200 px-3 py-2 text-left font-bold text-gray-700">NF</th>
                <th className="border border-gray-200 px-3 py-2 text-left font-bold text-gray-700">Destinatário</th>
                <th className="border border-gray-200 px-3 py-2 text-left font-bold text-gray-700">Endereço / CEP</th>
                <th className="border border-gray-200 px-3 py-2 text-right font-bold text-gray-700">Vol.</th>
                <th className="border border-gray-200 px-3 py-2 text-right font-bold text-gray-700">Peso</th>
                <th className="border border-gray-200 px-3 py-2 text-right font-bold text-gray-700">Valor</th>
                <th className="border border-gray-200 px-3 py-2 text-center font-bold text-gray-700">Recebido</th>
              </tr>
            </thead>
            <tbody>
              {rom.pedidos.map((p) => (
                <tr key={p.numero} className="bg-white hover:bg-gray-50">
                  <td className="border border-gray-200 px-3 py-2 font-mono font-bold text-blue-600">{p.numero}</td>
                  <td className="border border-gray-200 px-3 py-2 font-mono text-gray-600">{p.nf}</td>
                  <td className="border border-gray-200 px-3 py-2">{p.destinatario}</td>
                  <td className="border border-gray-200 px-3 py-2 text-gray-600">{p.endereco}<br /><span className="font-mono">{p.cep}</span></td>
                  <td className="border border-gray-200 px-3 py-2 text-right">{p.volumes}</td>
                  <td className="border border-gray-200 px-3 py-2 text-right">{p.peso} kg</td>
                  <td className="border border-gray-200 px-3 py-2 text-right">{formatCurrency(p.valor)}</td>
                  <td className="border border-gray-200 px-3 py-2 text-center">
                    <div className="w-4 h-4 border-2 border-gray-400 rounded mx-auto" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="text-center py-6 text-gray-400 border border-dashed border-gray-200 rounded-xl">
            <FileText size={20} className="mx-auto mb-1 opacity-30" />
            <p>Pedidos não listados nesta visualização</p>
          </div>
        )}
      </div>

      {/* 04 Observações */}
      <div className="px-6 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2 mb-3">
          <span className="bg-blue-600 text-white text-[10px] font-black px-2 py-0.5 rounded">04</span>
          <p className="font-bold text-gray-800 text-sm">OBSERVAÇÕES</p>
        </div>
        <div className="min-h-[60px] bg-gray-50 rounded-xl border border-gray-200 p-3">
          <p className="text-gray-700">{rom.observacoes || <span className="text-gray-400 italic">Sem observações.</span>}</p>
        </div>
      </div>

      {/* 05 Conferência */}
      <div className="px-6 py-4">
        <div className="flex items-center gap-2 mb-3">
          <span className="bg-blue-600 text-white text-[10px] font-black px-2 py-0.5 rounded">05</span>
          <p className="font-bold text-gray-800 text-sm">CONFERÊNCIA E ASSINATURAS</p>
        </div>
        <div className="grid grid-cols-3 gap-6">
          <div className="space-y-2">
            <p className="text-gray-400 text-[10px] uppercase tracking-wide">Responsável pela carga (Cubbo)</p>
            <div className="h-16 border-b-2 border-gray-400" />
            <p className="text-gray-600 text-[11px]">Cubbo Tecnologia S.A.</p>
          </div>
          <div className="space-y-2">
            <p className="text-gray-400 text-[10px] uppercase tracking-wide">Motorista (coleta)</p>
            <div className="h-16 border-b-2 border-gray-400" />
            <p className="text-gray-600 text-[11px]">{rom.motorista} — {rom.cpfMotorista}</p>
          </div>
          <div className="space-y-2">
            <p className="text-gray-400 text-[10px] uppercase tracking-wide">Conferente</p>
            <div className="h-16 border-b-2 border-gray-400" />
            <p className="text-gray-600 text-[11px]">Cubbo Tecnologia S.A.</p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-xl px-3 py-2">
          <Check size={14} className="text-blue-600 flex-shrink-0" />
          <p className="text-[11px] text-blue-700">
            Este romaneio tem validade legal conforme legislação vigente para transporte de cargas — Lei 11.442/2007.
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── main page ────────────────────────────────────────────────────────────────

type RomaneioTab = "romaneio" | "cte";

export default function RomaneioPage() {
  const [selected, setSelected] = useState<Romaneio>(romaneiosMock[0]);
  const [activeTab, setActiveTab] = useState<RomaneioTab>("romaneio");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Romaneio / CT-e</h1>
          <p className="text-sm text-gray-500 mt-1">Romaneios de última milha e Conhecimentos de Transporte Eletrônico</p>
        </div>
        {activeTab === "romaneio" && (
          <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
            <Plus size={16} /> Novo Romaneio
          </button>
        )}
      </div>

      {/* Tab switcher */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
        <button
          onClick={() => setActiveTab("romaneio")}
          className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${activeTab === "romaneio" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
        >
          <FileText size={14} /> Romaneio
        </button>
        <button
          onClick={() => setActiveTab("cte")}
          className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${activeTab === "cte" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
        >
          <FileCheck2 size={14} /> CT-e
        </button>
      </div>

      {activeTab === "cte" && <CTePage />}

      {activeTab === "romaneio" && <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* List */}
        <div className="lg:col-span-1 space-y-2">
          <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider px-1 mb-3">Romaneios</h2>
          {romaneiosMock.map((r) => (
            <button
              key={r.id}
              onClick={() => setSelected(r)}
              className={`w-full text-left rounded-xl p-3.5 border-2 transition-all ${
                selected.id === r.id ? "border-blue-500 bg-blue-50" : "border-gray-200 bg-white hover:border-gray-300"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-mono text-xs font-bold text-blue-600">{r.id}</span>
                <Badge className={r.status === "EMITIDO" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}>
                  {r.status === "EMITIDO" ? "Emitido" : "Rascunho"}
                </Badge>
              </div>
              <p className="text-sm font-semibold text-gray-800">{r.motorista}</p>
              <p className="text-xs text-gray-400 mt-0.5">
                {formatDate(r.data)} · {r.totalPedidos} pedidos · {r.totalPeso} kg
              </p>
            </button>
          ))}
        </div>

        {/* Preview */}
        <div className="lg:col-span-3">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="font-mono text-xs text-blue-600">{selected.id}</p>
              <p className="font-bold text-gray-900">{selected.motorista} · {formatDate(selected.data)}</p>
            </div>
            <div className="flex gap-2">
              <button className="flex items-center gap-1.5 text-xs text-gray-600 border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-50">
                <Printer size={14} /> Imprimir
              </button>
              <button className="flex items-center gap-1.5 text-xs text-white bg-blue-600 rounded-lg px-3 py-1.5 hover:bg-blue-700">
                <Download size={14} /> Baixar PDF
              </button>
            </div>
          </div>
          <RomaneioPreview rom={selected} />
        </div>
      </div>}
    </div>
  );
}
