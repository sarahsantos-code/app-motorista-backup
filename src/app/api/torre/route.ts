import { NextRequest, NextResponse } from "next/server";
import { getAll, addMotoristaMensagem } from "@/lib/torre-store";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

export async function GET() {
  return NextResponse.json(getAll(), { headers: CORS });
}

export async function POST(req: NextRequest) {
  const { cpf, nome, texto } = await req.json();
  if (!cpf || !texto?.trim()) {
    return NextResponse.json({ error: "cpf e texto são obrigatórios" }, { status: 400, headers: CORS });
  }
  const msg = addMotoristaMensagem(cpf, nome ?? "Motorista", texto.trim());
  return NextResponse.json(msg, { status: 201, headers: CORS });
}
