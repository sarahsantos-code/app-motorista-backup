import { NextRequest, NextResponse } from "next/server";
import { getRota } from "@/lib/rotas-store";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const rota = getRota(id);
  if (!rota) return NextResponse.json({ error: "Rota não encontrada" }, { status: 404 });
  return NextResponse.json(rota);
}
