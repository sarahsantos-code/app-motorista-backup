import { NextRequest, NextResponse } from "next/server";

const MOCK_DRIVERS = [
  { id: "driver-1", nome: "Roberto Ferreira", cpf: "12345678901", senha: "123456", tipoVeiculo: "Fiat Strada", placa: "ABC-1D34" },
  { id: "driver-2", nome: "Paulo Santos", cpf: "98765432100", senha: "123456", tipoVeiculo: "VW Saveiro", placa: "DEF-2E56" },
];

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { cpf, senha } = body;

  const driver = MOCK_DRIVERS.find((d) => d.cpf === cpf && d.senha === senha);
  if (!driver) {
    return NextResponse.json({ error: "CPF ou senha inválidos" }, { status: 401 });
  }

  return NextResponse.json({
    token: `mock-token-${driver.id}`,
    motorista: { id: driver.id, nome: driver.nome, cpf: driver.cpf, tipoVeiculo: driver.tipoVeiculo, placa: driver.placa },
  });
}
