import { NextResponse } from "next/server";
import { getRotas } from "@/lib/rotas-store";

export async function GET() {
  return NextResponse.json(getRotas());
}
