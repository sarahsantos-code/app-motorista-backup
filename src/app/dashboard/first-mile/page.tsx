"use client";

import { Truck, ArrowRight, Package } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";

// ─── mock data ────────────────────────────────────────────────────────────────

const firstMileData = [
  {
    id: "VEI-001",
    veiculo: "Carreta Scania R450",
    placa: "RIO-2B45",
    origem: "São Paulo/SP",
    destino: "Porto Alegre/RS",
    pedidos: 284,
    cidades: ["Porto Alegre", "Caxias do Sul", "Litoral RS"],
    dataSaida: "25/05 06:00",
    previsaoChegada: "Hoje 18:30",
    status: "em_rota",
  },
  {
    id: "VEI-002",
    veiculo: "Truck Mercedes 1933",
    placa: "CWB-4D12",
    origem: "Curitiba/PR",
    destino: "Caxias do Sul/RS",
    pedidos: 156,
    cidades: ["Caxias do Sul", "Bento Gonçalves", "Garibaldi"],
    dataSaida: "25/05 08:30",
    previsaoChegada: "Hoje 21:00",
    status: "em_rota",
  },
  {
    id: "VEI-003",
    veiculo: "Bitrem Volvo FH",
    placa: "SPO-9A77",
    origem: "Florianópolis/SC",
    destino: "Litoral RS",
    pedidos: 98,
    cidades: ["Torres", "Capão da Canoa", "Tramandaí"],
    dataSaida: "25/05 14:00",
    previsaoChegada: "Amanhã 07:00",
    status: "programado",
  },
  {
    id: "VEI-004",
    veiculo: "Carreta DAF XF",
    placa: "GYN-7C33",
    origem: "Brasília/DF",
    destino: "Porto Alegre/RS",
    pedidos: 203,
    cidades: ["Porto Alegre", "Canoas", "Novo Hamburgo"],
    dataSaida: "25/05 00:00",
    previsaoChegada: "Amanhã 14:00",
    status: "programado",
  },
];

const chegandoHoje = firstMileData.filter((v) => v.status === "em_rota");
const programados  = firstMileData.filter((v) => v.status === "programado");
const volumeHoje       = chegandoHoje.reduce((acc, v) => acc + v.pedidos, 0);
const volumeProgramado = programados.reduce((acc, v) => acc + v.pedidos, 0);

// ─── page ─────────────────────────────────────────────────────────────────────

export default function FirstMilePage() {
  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-xl font-black text-gray-900">First Mile</h1>
        <p className="text-xs text-gray-400 mt-0.5">Veículos em rota e programados para recebimento</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4">
        {/* Chegando Hoje */}
        <div className="bg-white border border-green-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <Truck size={15} className="text-green-600" />
            </div>
            <p className="text-sm font-bold text-gray-800">Chegando Hoje</p>
            <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-100 text-green-700">Em Rota</span>
          </div>
          <div className="grid grid-cols-2 divide-x divide-gray-100">
            <div className="pr-4 text-center">
              <p className="text-3xl font-black text-gray-900">{chegandoHoje.length}</p>
              <p className="text-xs text-gray-400 mt-1">Veículos</p>
            </div>
            <div className="pl-4 text-center">
              <p className="text-3xl font-black text-green-600">{volumeHoje}</p>
              <p className="text-xs text-gray-400 mt-1">Volume (pedidos)</p>
            </div>
          </div>
        </div>

        {/* Programados */}
        <div className="bg-white border border-blue-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <Package size={15} className="text-blue-600" />
            </div>
            <p className="text-sm font-bold text-gray-800">Programados</p>
            <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">Próximos</span>
          </div>
          <div className="grid grid-cols-2 divide-x divide-gray-100">
            <div className="pr-4 text-center">
              <p className="text-3xl font-black text-gray-900">{programados.length}</p>
              <p className="text-xs text-gray-400 mt-1">Veículos</p>
            </div>
            <div className="pl-4 text-center">
              <p className="text-3xl font-black text-blue-600">{volumeProgramado}</p>
              <p className="text-xs text-gray-400 mt-1">Volume (pedidos)</p>
            </div>
          </div>
        </div>
      </div>

      {/* Vehicles table */}
      <Card>
        <CardHeader className="flex flex-row items-center gap-2 py-3">
          <Truck size={15} className="text-blue-600" />
          <CardTitle>Veículos Programados</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs text-gray-400 uppercase tracking-wider">
              <tr>
                {["Veículo / Placa", "Origem → Destino", "Pedidos", "Cidades de Distribuição", "Data de Saída", "Previsão de Chegada", "Status"].map((h) => (
                  <th key={h} className="px-5 py-2.5 text-left font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {firstMileData.map((v) => (
                <tr key={v.id} className="hover:bg-gray-50/60">
                  <td className="px-5 py-3">
                    <p className="font-semibold text-gray-800 text-sm">{v.veiculo}</p>
                    <p className="font-mono text-xs text-gray-400 mt-0.5">{v.placa}</p>
                  </td>
                  <td className="px-5 py-3">
                    <p className="text-xs text-gray-500">{v.origem}</p>
                    <p className="text-xs font-semibold text-gray-800 flex items-center gap-1 mt-0.5">
                      <ArrowRight size={10} className="text-gray-400" /> {v.destino}
                    </p>
                  </td>
                  <td className="px-5 py-3">
                    <span className="text-base font-black text-gray-900">{v.pedidos}</span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex flex-wrap gap-1">
                      {v.cidades.map((c) => (
                        <span key={c} className="text-[10px] font-medium bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-full">{c}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-5 py-3 text-xs font-semibold text-gray-700">{v.dataSaida}</td>
                  <td className="px-5 py-3 text-xs font-semibold text-gray-700">{v.previsaoChegada}</td>
                  <td className="px-5 py-3">
                    {v.status === "em_rota" ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full bg-green-100 text-green-700">
                        Em Rota
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                        Programado
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
