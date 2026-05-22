import { NextRequest, NextResponse } from "next/server";
import { updatePedidoStatus } from "@/lib/rotas-store";
import type { MotivoInsucesso } from "@/types";

const MOTIVO_MAP: Record<string, MotivoInsucesso> = {
  cliente_ausente: "AUSENTE",
  recusa_cliente: "RECUSOU",
  endereco_nao_localizado: "ENDERECO_ERRADO",
  mudou_endereco: "ENDERECO_ERRADO",
  portaria_sem_autorizacao: "AUSENTE",
  destinatario_desconhecido: "AUSENTE",
  comercial_fechado: "AUSENTE",
  area_risco: "OUTRO",
};

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();

  const motivoInsucesso: MotivoInsucesso =
    MOTIVO_MAP[body.tipoInsucesso] ?? "OUTRO";

  const result = updatePedidoStatus(id, "INSUCESSO", {
    motivoInsucesso,
    observacaoInsucesso: body.observacaoInsucesso ?? body.observacoes,
    fotoEntrega: body.fotoInsucesso,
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
