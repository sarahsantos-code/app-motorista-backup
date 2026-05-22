import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { getAll, insert } from "@/lib/notas-fiscais-store";
import type { NotaFiscalEntry } from "@/lib/notas-fiscais-store";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

export async function GET(req: NextRequest) {
  const cpf = req.nextUrl.searchParams.get("cpf");
  if (cpf) {
    const clean = cpf.replace(/\D/g, "");
    const filtered = getAll().filter((e) => e.motoristaCPF.replace(/\D/g, "") === clean);
    return NextResponse.json(filtered, { headers: CORS });
  }
  return NextResponse.json(getAll(), { headers: CORS });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const entry: NotaFiscalEntry = {
      id: body.id ?? `nf-${Date.now()}`,
      motoristaNome: body.motoristaNome ?? "Motorista",
      motoristaCPF: body.motoristaCPF ?? "",
      arquivo: body.arquivo ?? "nota.pdf",
      tamanho: body.tamanho ?? "—",
      fechamentoId: body.fechamentoId ?? "",
      fechamentoPeriodo: body.fechamentoPeriodo ?? "",
      status: "PENDENTE",
      dataEnvio: new Date().toISOString(),
    };

    // Persist file to public/nf-uploads/ so admin can view it
    if (body.arquivoBase64 && typeof body.arquivoBase64 === "string") {
      try {
        const uploadDir = path.join(process.cwd(), "public", "nf-uploads");
        await mkdir(uploadDir, { recursive: true });
        const originalName = (body.arquivo as string) ?? "nota.pdf";
        const ext = originalName.split(".").pop()?.toLowerCase() ?? "pdf";
        const fileName = `${entry.id}.${ext}`;
        const buffer = Buffer.from(body.arquivoBase64, "base64");
        await writeFile(path.join(uploadDir, fileName), buffer);
        entry.arquivoUrl = `/nf-uploads/${fileName}`;
      } catch { /* non-fatal — store without URL */ }
    }

    insert(entry);
    return NextResponse.json({ success: true, id: entry.id }, { status: 201, headers: CORS });
  } catch {
    return NextResponse.json({ error: "Erro ao registrar NF" }, { status: 500, headers: CORS });
  }
}
