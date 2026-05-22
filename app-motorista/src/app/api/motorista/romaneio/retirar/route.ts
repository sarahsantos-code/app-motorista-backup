import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { rotaId, foto, lat, lng, device, timestamp } = body;

  if (!rotaId || !foto) {
    return NextResponse.json({ error: "rotaId e foto são obrigatórios" }, { status: 400 });
  }

  const evidencia = {
    id: crypto.randomUUID(),
    rotaId,
    foto: foto.slice(0, 30) + "...",
    lat: lat ?? null,
    lng: lng ?? null,
    device: device ?? "desconhecido",
    timestamp: timestamp ?? new Date().toISOString(),
    registradoEm: new Date().toISOString(),
  };

  console.log("[romaneio/retirar] evidencia registrada:", evidencia);

  return NextResponse.json({ ok: true, id: evidencia.id });
}
