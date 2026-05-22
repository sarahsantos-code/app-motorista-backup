import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    const codigoPedido = formData.get("codigoPedido") as string;
    const grauParentesco = formData.get("grauParentesco") as string;
    const nomeRecebedor = formData.get("nomeRecebedor") as string;
    const documentoRecebedor = formData.get("documentoRecebedor") as string;
    const tipoDocumento = formData.get("tipoDocumento") as string;
    const tipoAssinatura = formData.get("tipoAssinatura") as string;
    const observacoes = formData.get("observacoes") as string;
    const gps = formData.get("gps") as string;

    if (!codigoPedido || !nomeRecebedor || !documentoRecebedor) {
      return NextResponse.json(
        { error: "Campos obrigatórios ausentes: codigoPedido, nomeRecebedor, documentoRecebedor" },
        { status: 400 }
      );
    }

    // In a real implementation, persist to DB and return the record
    return NextResponse.json({
      success: true,
      id: crypto.randomUUID(),
      codigoPedido,
      nomeRecebedor,
      grauParentesco,
      documentoRecebedor,
      tipoDocumento,
      tipoAssinatura,
      observacoes,
      gps: gps ? JSON.parse(gps) : null,
      timestamp: new Date().toISOString(),
      status: "ENTREGUE",
    });
  } catch {
    return NextResponse.json({ error: "Erro interno ao confirmar entrega" }, { status: 500 });
  }
}
