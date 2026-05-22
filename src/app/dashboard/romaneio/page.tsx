import { FileText, Download, Plus, Printer } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatDate, formatCurrency } from "@/lib/utils";

const romaneiosMock = [
  {
    id: "ROM-2025-042",
    data: new Date("2025-05-10"),
    motorista: "Roberto Ferreira",
    rota: "Rota SP Centro",
    totalPedidos: 12,
    totalPeso: 28.4,
    totalValor: 4250.0,
    status: "EMITIDO",
    pedidos: [
      { numero: "PED-2025-001", destinatario: "João Silva", cep: "01310-100", peso: 2.5, valor: 150.0 },
      { numero: "PED-2025-007", destinatario: "Fernanda Rocha", cep: "01320-010", peso: 1.8, valor: 320.0 },
      { numero: "PED-2025-011", destinatario: "Bruno Torres", cep: "01330-900", peso: 3.2, valor: 89.9 },
    ],
  },
  {
    id: "ROM-2025-041",
    data: new Date("2025-05-09"),
    motorista: "Paulo Santos",
    rota: "Rota SP ABC",
    totalPedidos: 24,
    totalPeso: 56.1,
    totalValor: 9800.0,
    status: "EMITIDO",
    pedidos: [],
  },
  {
    id: "ROM-2025-043",
    data: new Date("2025-05-10"),
    motorista: "Marcos Oliveira",
    rota: "-",
    totalPedidos: 8,
    totalPeso: 12.0,
    totalValor: 1890.0,
    status: "RASCUNHO",
    pedidos: [],
  },
];

export default function RomaneioPage() {
  const romaneio = romaneiosMock[0];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Romaneio Legal PDF</h1>
          <p className="text-sm text-gray-500 mt-1">
            Gere romaneios de última milha com validade legal para os motoristas próprios
          </p>
        </div>
        <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
          <Plus size={16} />
          Novo Romaneio
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-3">
          <h2 className="text-sm font-medium text-gray-700">Romaneios Emitidos</h2>
          {romaneiosMock.map((r) => (
            <button
              key={r.id}
              className="w-full text-left bg-white border border-gray-200 rounded-xl p-4 hover:border-blue-400 transition-colors"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-mono text-sm font-medium text-blue-600">{r.id}</span>
                <Badge
                  className={
                    r.status === "EMITIDO"
                      ? "bg-green-100 text-green-700"
                      : "bg-yellow-100 text-yellow-700"
                  }
                >
                  {r.status === "EMITIDO" ? "Emitido" : "Rascunho"}
                </Badge>
              </div>
              <p className="text-sm text-gray-700">{r.motorista}</p>
              <p className="text-xs text-gray-500 mt-0.5">
                {formatDate(r.data)} · {r.totalPedidos} pedidos · {r.totalPeso} kg
              </p>
            </button>
          ))}
        </div>

        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Romaneio {romaneio.id}</CardTitle>
                <p className="text-xs text-gray-500 mt-0.5">
                  {romaneio.motorista} · {formatDate(romaneio.data)}
                </p>
              </div>
              <div className="flex gap-2">
                <button className="flex items-center gap-1.5 text-xs text-gray-600 border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-50">
                  <Printer size={14} />
                  Imprimir
                </button>
                <button className="flex items-center gap-1.5 text-xs text-white bg-blue-600 rounded-lg px-3 py-1.5 hover:bg-blue-700">
                  <Download size={14} />
                  Baixar PDF
                </button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-50 rounded-lg p-6 border border-dashed border-gray-300">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">ROMANEIO DE ENTREGA</h3>
                    <p className="text-sm text-gray-600">Nº {romaneio.id}</p>
                  </div>
                  <div className="text-right text-sm text-gray-600">
                    <p className="font-bold">CUBBO TECNOLOGIA S.A.</p>
                    <p>CNPJ: 30.124.507/0001-08</p>
                    <p>Data: {formatDate(romaneio.data)}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                  <div className="bg-white rounded-lg p-3 border border-gray-200">
                    <p className="text-xs text-gray-500 mb-1">MOTORISTA</p>
                    <p className="font-semibold">{romaneio.motorista}</p>
                    <p className="text-gray-600">{romaneio.rota}</p>
                  </div>
                  <div className="bg-white rounded-lg p-3 border border-gray-200">
                    <p className="text-xs text-gray-500 mb-1">TOTAIS</p>
                    <p className="font-semibold">{romaneio.totalPedidos} volumes</p>
                    <p className="text-gray-600">
                      {romaneio.totalPeso} kg · {formatCurrency(romaneio.totalValor)}
                    </p>
                  </div>
                </div>

                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-gray-200">
                      <th className="border border-gray-300 px-3 py-2 text-left">Nº Pedido</th>
                      <th className="border border-gray-300 px-3 py-2 text-left">Destinatário</th>
                      <th className="border border-gray-300 px-3 py-2 text-left">CEP</th>
                      <th className="border border-gray-300 px-3 py-2 text-right">Peso (kg)</th>
                      <th className="border border-gray-300 px-3 py-2 text-right">Valor (R$)</th>
                      <th className="border border-gray-300 px-3 py-2 text-center">Recebido</th>
                    </tr>
                  </thead>
                  <tbody>
                    {romaneio.pedidos.map((p) => (
                      <tr key={p.numero} className="bg-white">
                        <td className="border border-gray-300 px-3 py-2 font-mono">{p.numero}</td>
                        <td className="border border-gray-300 px-3 py-2">{p.destinatario}</td>
                        <td className="border border-gray-300 px-3 py-2">{p.cep}</td>
                        <td className="border border-gray-300 px-3 py-2 text-right">{p.peso}</td>
                        <td className="border border-gray-300 px-3 py-2 text-right">
                          {formatCurrency(p.valor)}
                        </td>
                        <td className="border border-gray-300 px-3 py-2 text-center">
                          <div className="w-4 h-4 border-2 border-gray-400 rounded mx-auto" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="mt-8 grid grid-cols-2 gap-8">
                  <div>
                    <p className="text-xs text-gray-500 mb-8">Assinatura remetente:</p>
                    <div className="border-t-2 border-gray-400" />
                    <p className="text-xs text-gray-500 mt-1">Cubbo Tecnologia S.A.</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-8">Assinatura motorista:</p>
                    <div className="border-t-2 border-gray-400" />
                    <p className="text-xs text-gray-500 mt-1">{romaneio.motorista}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
