import { NextResponse } from "next/server";
import { fechamentosMock } from "@/lib/mock-data";

export async function GET() {
  return NextResponse.json(fechamentosMock);
}
