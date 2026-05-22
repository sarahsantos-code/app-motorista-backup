import { NextRequest } from "next/server";
import { z } from "zod";

const fechamentoSchema = z.object({
  driverId: z.string().min(1),
  periodo: z.string().min(1),
  dataInicio: z.string().datetime(),
  dataFim: z.string().datetime(),
  observacoes: z.string().optional(),
});

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const driverId = searchParams.get("driverId");
  const status = searchParams.get("status");

  try {
    // TODO: buscar fechamentos com filtros
    return Response.json({ data: [] });
  } catch {
    return Response.json({ error: "Erro ao buscar fechamentos" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = fechamentoSchema.parse(body);
    // TODO: criar fechamento e calcular itens
    return Response.json({ data, message: "Fechamento criado" }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return Response.json({ error: "Dados inválidos", details: err.issues }, { status: 422 });
    }
    return Response.json({ error: "Erro ao criar fechamento" }, { status: 500 });
  }
}
