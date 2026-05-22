import { NextRequest } from "next/server";
import { z } from "zod";

const pedidoSchema = z.object({
  numeroPedido: z.string().min(1),
  nomeDestinatario: z.string().min(1),
  cpfCnpjDestinatario: z.string().optional(),
  emailDestinatario: z.string().email().optional(),
  telefoneDestinatario: z.string().optional(),
  enderecoRua: z.string().min(1),
  enderecoNumero: z.string().min(1),
  enderecoComplemento: z.string().optional(),
  enderecoBairro: z.string().min(1),
  enderecoCidade: z.string().min(1),
  enderecoUF: z.string().length(2),
  enderecoCEP: z.string().min(8).max(9),
  pesoKg: z.number().positive(),
  volumesCubicos: z.number().positive().optional(),
  valorDeclarado: z.number().positive(),
  tipoServico: z.enum(["EXPRESSO", "ECONOMICO", "MESMO_DIA", "AGENDADO"]).default("ECONOMICO"),
  driverId: z.string().optional(),
  dataPrevistaEntrega: z.string().datetime().optional(),
  observacoes: z.string().optional(),
});

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const driverId = searchParams.get("driverId");
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = parseInt(searchParams.get("limit") ?? "20");

  try {
    // TODO: Replace with real DB query using prisma
    // const pedidos = await prisma.pedido.findMany({
    //   where: {
    //     ...(status && { status: status as StatusPedido }),
    //     ...(driverId && { driverId }),
    //   },
    //   include: { driver: true },
    //   orderBy: { createdAt: "desc" },
    //   skip: (page - 1) * limit,
    //   take: limit,
    // });
    return Response.json({ data: [], page, limit, total: 0 });
  } catch {
    return Response.json({ error: "Erro ao buscar pedidos" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = pedidoSchema.parse(body);

    // TODO: Replace with real DB insert using prisma
    // const pedido = await prisma.pedido.create({ data });
    return Response.json({ data, message: "Pedido criado com sucesso" }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return Response.json({ error: "Dados inválidos", details: err.issues }, { status: 422 });
    }
    return Response.json({ error: "Erro ao criar pedido" }, { status: 500 });
  }
}
