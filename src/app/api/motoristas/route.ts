import { NextRequest } from "next/server";
import { z } from "zod";

const motoristaSchema = z.object({
  nome: z.string().min(1),
  cpf: z.string().min(11).max(14),
  telefone: z.string().optional(),
  email: z.string().email().optional(),
  tipoVeiculo: z.string().optional(),
  placa: z.string().optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "ON_ROUTE", "BLOCKED"]).default("ACTIVE"),
});

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");

  try {
    // TODO: const motoristas = await prisma.driver.findMany({
    //   where: status ? { status: status as DriverStatus } : undefined,
    //   orderBy: { nome: "asc" },
    // });
    return Response.json({ data: [] });
  } catch {
    return Response.json({ error: "Erro ao buscar motoristas" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = motoristaSchema.parse(body);
    // TODO: const motorista = await prisma.driver.create({ data });
    return Response.json({ data, message: "Motorista criado" }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return Response.json({ error: "Dados inválidos", details: err.issues }, { status: 422 });
    }
    return Response.json({ error: "Erro ao criar motorista" }, { status: 500 });
  }
}
