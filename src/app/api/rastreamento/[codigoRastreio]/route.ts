import type { NextRequest } from "next/server";

export async function GET(
  _req: NextRequest,
  ctx: RouteContext<"/api/rastreamento/[codigoRastreio]">
) {
  const { codigoRastreio } = await ctx.params;
  try {
    // TODO: const pedido = await prisma.pedido.findFirst({
    //   where: { codigoRastreio },
    //   include: { eventos: { orderBy: { createdAt: "desc" } } },
    // });
    return Response.json({ data: null, codigoRastreio });
  } catch {
    return Response.json({ error: "Código de rastreio não encontrado" }, { status: 404 });
  }
}
