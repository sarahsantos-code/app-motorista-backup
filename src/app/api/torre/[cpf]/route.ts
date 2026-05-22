import { NextRequest, NextResponse } from "next/server";
import { getByCPF, addTorreMensagem, marcarResolvida, reabrir } from "@/lib/torre-store";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, PATCH, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

// Driver polls this to get their messages
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ cpf: string }> }
) {
  const { cpf } = await params;
  const conversa = getByCPF(cpf);
  return NextResponse.json(conversa?.mensagens ?? [], { headers: CORS });
}

// Admin actions: reply | resolve | reopen
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ cpf: string }> }
) {
  const { cpf } = await params;
  const { action, texto } = await req.json();

  if (action === "reply") {
    if (!texto?.trim()) {
      return NextResponse.json({ error: "texto é obrigatório" }, { status: 400, headers: CORS });
    }
    const msg = addTorreMensagem(cpf, texto.trim());
    if (!msg) return NextResponse.json({ error: "Conversa não encontrada" }, { status: 404, headers: CORS });
    return NextResponse.json(msg, { headers: CORS });
  }

  if (action === "resolve") {
    marcarResolvida(cpf);
    return NextResponse.json({ ok: true }, { headers: CORS });
  }

  if (action === "reopen") {
    reabrir(cpf);
    return NextResponse.json({ ok: true }, { headers: CORS });
  }

  return NextResponse.json({ error: "action inválida" }, { status: 400, headers: CORS });
}
