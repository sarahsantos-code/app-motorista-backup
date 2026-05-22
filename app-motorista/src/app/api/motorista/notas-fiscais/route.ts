import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const arquivo = formData.get("arquivo") as File | null;
  const fechamentoId = (formData.get("fechamentoId") as string) ?? "";
  const motoristaCPF = (formData.get("motoristaCPF") as string) ?? "";
  const fechamentoPeriodo = (formData.get("fechamentoPeriodo") as string) ?? "";

  if (!arquivo) {
    return NextResponse.json({ error: "Arquivo não enviado" }, { status: 400 });
  }

  const id = `nf-${Date.now()}`;
  const tamanho = `${(arquivo.size / 1024).toFixed(0)} KB`;
  const dashUrl = process.env.NEXT_PUBLIC_DASHBOARD_URL ?? "http://localhost:3000";

  // Resolve motorista name from pre-cadastros
  let motoristaNome = "Motorista";
  try {
    const res = await fetch(`${dashUrl}/api/pre-cadastros?cpf=${motoristaCPF}`);
    if (res.ok) {
      const data = await res.json();
      if (data?.nome) motoristaNome = data.nome;
    }
  } catch {}

  // Register NF in TMS (with file bytes so admin can view it)
  try {
    const arrayBuffer = await arquivo.arrayBuffer();
    const arquivoBase64 = Buffer.from(arrayBuffer).toString("base64");
    await fetch(`${dashUrl}/api/notas-fiscais`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        motoristaNome,
        motoristaCPF,
        arquivo: arquivo.name,
        tamanho,
        fechamentoId,
        fechamentoPeriodo,
        arquivoBase64,
      }),
    });
  } catch {}

  return NextResponse.json({
    success: true,
    id,
    nome: arquivo.name,
    tamanho,
    fechamentoId,
    status: "ENVIADA",
    dataEnvio: new Date().toISOString(),
  });
}
