import type { NextRequest } from "next/server";
import { z } from "zod";

const statusUpdateSchema = z.object({
  status: z.enum([
    "PENDENTE",
    "COLETADO",
    "EM_TRANSITO",
    "ENTREGUE",
    "DEVOLVIDO",
    "CANCELADO",
    "OCORRENCIA",
  ]),
  descricao: z.string().optional(),
  cidade: z.string().optional(),
  uf: z.string().length(2).optional(),
});

export async function GET(
  _req: NextRequest,
  ctx: RouteContext<"/api/pedidos/[id]">
) {
  const { id } = await ctx.params;
  try {
    // TODO: const pedido = await prisma.pedido.findUnique({ where: { id }, include: { ... } });
    return Response.json({ data: null, id });
  } catch {
    return Response.json({ error: "Pedido não encontrado" }, { status: 404 });
  }
}

export async function PATCH(
  request: NextRequest,
  ctx: RouteContext<"/api/pedidos/[id]">
) {
  const { id } = await ctx.params;
  try {
    const body = await request.json();
    const data = statusUpdateSchema.parse(body);
    // TODO: prisma.pedido.update + prisma.eventoRastreamento.create
    return Response.json({ data, id });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return Response.json({ error: "Dados inválidos", details: err.issues }, { status: 422 });
    }
    return Response.json({ error: "Erro ao atualizar pedido" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  ctx: RouteContext<"/api/pedidos/[id]">
) {
  const { id } = await ctx.params;
  try {
    // TODO: prisma.pedido.delete({ where: { id } });
    return Response.json({ message: "Pedido removido", id });
  } catch {
    return Response.json({ error: "Erro ao remover pedido" }, { status: 500 });
  }
}
