import { NextRequest } from "next/server";
import { z } from "zod";

const rotaSchema = z.object({
  nome: z.string().min(1),
  data: z.string().datetime(),
  driverId: z.string().min(1),
  veiculo: z.string().optional(),
  placa: z.string().optional(),
  pedidoIds: z.array(z.string()).optional(),
});

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const data = searchParams.get("data");
  const driverId = searchParams.get("driverId");

  try {
    // TODO: const rotas = await prisma.rota.findMany({ where: { ... } });
    return Response.json({ data: [] });
  } catch {
    return Response.json({ error: "Erro ao buscar rotas" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = rotaSchema.parse(body);
    // TODO: criar rota e associar pedidos
    return Response.json({ data, message: "Rota criada" }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return Response.json({ error: "Dados inválidos", details: err.issues }, { status: 422 });
    }
    return Response.json({ error: "Erro ao criar rota" }, { status: 500 });
  }
}
