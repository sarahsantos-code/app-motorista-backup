import { NextRequest, NextResponse } from "next/server";
import { getMensagens, addMensagem } from "@/lib/rotas-store";
import type { MensagemTorre } from "@/types";

function cpfFromToken(req: NextRequest): string {
  const token = req.cookies.get("token")?.value;
  if (!token) return "";
  try {
    return Buffer.from(token, "base64").toString().split(":")[0];
  } catch {
    return "";
  }
}

const dashUrl = process.env.NEXT_PUBLIC_DASHBOARD_URL ?? "http://localhost:3002";

export async function GET(req: NextRequest) {
  const cpf = cpfFromToken(req);
  if (cpf) {
    try {
      const res = await fetch(`${dashUrl}/api/torre/${cpf}`, { cache: "no-store" });
      if (res.ok) return NextResponse.json(await res.json());
    } catch {}
  }
  return NextResponse.json(getMensagens());
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const cpf = cpfFromToken(req);

  // Optimistic local add
  const localMsg: MensagemTorre = {
    id: crypto.randomUUID(),
    de: "MOTORISTA",
    texto: body.texto,
    timestamp: new Date().toISOString(),
    lida: false,
  };
  addMensagem(localMsg);

  if (cpf) {
    // Resolve motorista name
    let nome = "Motorista";
    try {
      const r = await fetch(`${dashUrl}/api/pre-cadastros?cpf=${cpf}`);
      if (r.ok) {
        const d = await r.json();
        if (d?.nome) nome = d.nome;
      }
    } catch {}

    // Forward to TMS torre store
    try {
      await fetch(`${dashUrl}/api/torre`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cpf, nome, texto: body.texto }),
      });
    } catch {}
  }

  return NextResponse.json(localMsg);
}
