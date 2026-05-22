import { NextRequest, NextResponse } from "next/server";
import { review } from "@/lib/notas-fiscais-store";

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
  const { id } = await params;
  const body = await req.json();
  const { status, motivoRejeicao } = body;

  if (status !== "APROVADA" && status !== "REJEITADA") {
    return NextResponse.json({ error: "Status inválido" }, { status: 400, headers: CORS });
  }
  if (status === "REJEITADA" && !motivoRejeicao?.trim()) {
    return NextResponse.json({ error: "Informe o motivo da rejeição" }, { status: 400, headers: CORS });
  }

  const updated = review(id, status, motivoRejeicao);
  if (!updated) {
    return NextResponse.json({ error: "NF não encontrada" }, { status: 404, headers: CORS });
  }
  return NextResponse.json(updated, { headers: CORS });
}
