import { NextRequest, NextResponse } from "next/server";
import { updatePedidoStatus } from "@/lib/rotas-store";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();

  const result = updatePedidoStatus(id, "ENTREGUE", {
    fotoEntrega: body.fotoEntrega,
    assinaturaEntrega: body.assinaturaEntrega,
    dataEntrega: body.dataEntrega ?? new Date().toISOString(),
  });

  if (!result) {
    return NextResponse.json({ error: "Pedido não encontrado" }, { status: 404 });
  }

  return NextResponse.json({
    success: true,
    pedidoId: id,
    registradoEm: new Date().toISOString(),
    rota: result.rota,
  });
}
