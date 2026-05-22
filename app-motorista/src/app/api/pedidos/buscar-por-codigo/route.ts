import { NextRequest, NextResponse } from "next/server";

// Mock pedidos database for demo
const NATU_REGEX = /^NATU\d{8}$/;

const PEDIDOS_MOCK: Record<string, {
  id: string;
  codigo: string;
  destinatario: string;
  endereco: string;
  cidade: string;
  cep: string;
}> = {
  "NATU14937101": { id: "ped-001", codigo: "NATU14937101", destinatario: "João Silva", endereco: "Av. Paulista, 1578, Apto 42", cidade: "São Paulo/SP", cep: "01310-100" },
  "NATU14937102": { id: "ped-002", codigo: "NATU14937102", destinatario: "Fernanda Rocha", endereco: "Rua Augusta, 890", cidade: "São Paulo/SP", cep: "01320-010" },
  "NATU14937103": { id: "ped-003", codigo: "NATU14937103", destinatario: "Bruno Torres", endereco: "Rua da Consolação, 233, Bloco B", cidade: "São Paulo/SP", cep: "01330-900" },
  "NATU14937104": { id: "ped-004", codigo: "NATU14937104", destinatario: "Ana Lima", endereco: "Alameda Santos, 455", cidade: "São Paulo/SP", cep: "01340-200" },
  "NATU14937105": { id: "ped-005", codigo: "NATU14937105", destinatario: "Carlos Mendes", endereco: "Rua Haddock Lobo, 1009", cidade: "São Paulo/SP", cep: "01350-100" },
};

export async function POST(req: NextRequest) {
  try {
    const { codigo } = await req.json();

    if (!codigo) {
      return NextResponse.json({ error: "Código não informado" }, { status: 400 });
    }

    const baseCode = String(codigo).replace(/_\d+$/, "");
    const pedido = PEDIDOS_MOCK[baseCode];

    if (pedido) {
      return NextResponse.json(pedido);
    }

    // Generate dynamic mock for any valid NATU code not in the static list
    if (NATU_REGEX.test(baseCode)) {
      return NextResponse.json({
        id: crypto.randomUUID(),
        codigo: baseCode,
        destinatario: "Destinatário Demo",
        endereco: "Rua Exemplo, 100, Centro",
        cidade: "São Paulo/SP",
        cep: "01310-100",
      });
    }

    return NextResponse.json({ error: "Pedido não encontrado" }, { status: 404 });
  } catch {
    return NextResponse.json({ error: "Erro ao buscar pedido" }, { status: 500 });
  }
}
