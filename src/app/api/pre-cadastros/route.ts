import { NextRequest, NextResponse } from "next/server";
import { getAll, insert } from "@/lib/pre-cadastros-store";
import type { PreCadastroEntry } from "@/lib/pre-cadastros-store";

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
    const all = getAll();
    const clean = cpf.replace(/\D/g, "");
    const found = all.find((e) => e.cpf.replace(/\D/g, "") === clean) ?? null;
    return NextResponse.json(found, { headers: CORS });
  }
  return NextResponse.json(getAll(), { headers: CORS });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const entry: PreCadastroEntry = {
      id: `pc-${Date.now()}`,
      nome: body.nome ?? "",
      cpf: body.cpf ?? "",
      telefone: body.telefone ?? "",
      email: body.email ?? "",
      dataNascimento: body.dataNascimento ?? "",
      tipoVeiculo: body.tipoVeiculo ?? "",
      marcaModelo: body.marcaModelo ?? "",
      placa: body.placa ?? "",
      anoFabricacao: body.anoFabricacao ?? "",
      experiencia: body.experiencia ?? "",
      disponibilidade: Array.isArray(body.disponibilidade) ? body.disponibilidade : [],
      observacoes: body.observacoes ?? "",
      status: "PENDENTE",
      dataCadastro: new Date().toISOString().split("T")[0],
      cidadesInteresse: body.cidadesInteresse ?? "",
      fotoCNH: body.fotoCNH ?? undefined,
      fotoDocVeiculo: body.fotoDocVeiculo ?? undefined,
      fotoComprovanteEndereco: body.fotoComprovanteEndereco ?? undefined,
      fotoPerfil: body.fotoPerfil ?? undefined,
      documentos: {
        cnh: !!body.fotoCNH,
        docVeiculo: !!body.fotoDocVeiculo,
        comprovanteEndereco: !!body.fotoComprovanteEndereco,
      },
    };

    insert(entry);
    return NextResponse.json({ success: true, id: entry.id }, { status: 201, headers: CORS });
  } catch {
    return NextResponse.json({ error: "Erro ao salvar" }, { status: 500, headers: CORS });
  }
}
