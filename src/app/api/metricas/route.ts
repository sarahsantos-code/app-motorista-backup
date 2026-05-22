import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const dataInicio = searchParams.get("dataInicio");
  const dataFim = searchParams.get("dataFim");

  try {
    // TODO: buscar métricas por período
    // const metricas = await prisma.metricaDiaria.findMany({
    //   where: { data: { gte: new Date(dataInicio), lte: new Date(dataFim) } },
    //   orderBy: { data: "asc" },
    // });
    return Response.json({ data: [] });
  } catch {
    return Response.json({ error: "Erro ao buscar métricas" }, { status: 500 });
  }
}
