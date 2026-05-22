import { NextRequest, NextResponse } from "next/server";
import { updateStatus } from "@/lib/pre-cadastros-store";
import type { PreCadastroStatus } from "@/lib/pre-cadastros-store";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "PATCH, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { status, observacaoInterna } = await req.json();

    const validStatuses: PreCadastroStatus[] = ["PENDENTE", "APROVADO", "REJEITADO", "CORRECAO"];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: "Status inválido" }, { status: 400, headers: CORS });
    }

    const updated = updateStatus(id, status, observacaoInterna);
    if (!updated) {
      return NextResponse.json({ error: "Não encontrado" }, { status: 404, headers: CORS });
    }

    return NextResponse.json(updated, { headers: CORS });
  } catch {
    return NextResponse.json({ error: "Erro ao atualizar" }, { status: 500, headers: CORS });
  }
}
