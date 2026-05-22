"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Download, Loader2, FileText, CheckCircle, XCircle, Clock, ShieldCheck } from "lucide-react";
import { getRota } from "@/lib/db";
import { rotasMock } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/utils";
import { ModalRetirarRomaneio } from "@/components/ModalRetirarRomaneio";
import type { Rota } from "@/types";

export default function RomaneioPDFPage({ params }: { params: Promise<{ rotaId: string }> }) {
  const { rotaId } = use(params);
  const router = useRouter();
  const [rota, setRota] = useState<Rota | null>(null);
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [showRetirarModal, setShowRetirarModal] = useState(false);
  const [retirado, setRetirado] = useState(false);

  useEffect(() => {
    async function load() {
      const r = await getRota(rotaId) ?? rotasMock.find((x) => x.id === rotaId) ?? null;
      setRota(r);
    }
    load();
  }, [rotaId]);

  async function handleGerarPDF() {
    if (!rota) return;
    setGenerating(true);
    try {
      const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");

      const doc = await PDFDocument.create();
      const page = doc.addPage([595.28, 841.89]); // A4
      const { width, height } = page.getSize();

      const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
      const fontReg = await doc.embedFont(StandardFonts.Helvetica);

      const blue = rgb(0.118, 0.251, 0.686);
      const gray = rgb(0.4, 0.4, 0.4);
      const black = rgb(0, 0, 0);
      const white = rgb(1, 1, 1);
      const green = rgb(0.133, 0.545, 0.133);
      const red = rgb(0.8, 0.1, 0.1);

      let y = height - 40;

      // Header background
      page.drawRectangle({ x: 0, y: y - 20, width, height: 80, color: blue });

      page.drawText("ROMANEIO DE ENTREGA", {
        x: 40,
        y: y + 20,
        size: 20,
        font: fontBold,
        color: white,
      });
      page.drawText("Cubbo Tecnologia S.A. · CNPJ: 30.124.507/0001-08", {
        x: 40,
        y: y + 4,
        size: 9,
        font: fontReg,
        color: rgb(0.7, 0.8, 1),
      });

      const now = new Date().toLocaleString("pt-BR");
      page.drawText(`Emitido: ${now}`, {
        x: width - 180,
        y: y + 12,
        size: 8,
        font: fontReg,
        color: rgb(0.7, 0.8, 1),
      });

      y -= 50;

      // Rota info box
      page.drawRectangle({ x: 40, y: y - 60, width: width - 80, height: 70, color: rgb(0.95, 0.97, 1) });
      page.drawText("DADOS DA ROTA", { x: 52, y: y + 2, size: 8, font: fontBold, color: blue });
      page.drawText(rota.nome, { x: 52, y: y - 14, size: 13, font: fontBold, color: black });
      page.drawText(`Data: ${new Date(rota.data).toLocaleDateString("pt-BR")}`, { x: 52, y: y - 28, size: 9, font: fontReg, color: gray });
      page.drawText(`Distância: ${rota.distanciaKm} km`, { x: 52, y: y - 40, size: 9, font: fontReg, color: gray });
      page.drawText(`Pedidos: ${rota.pedidosEntregues}/${rota.totalPedidos} entregues`, {
        x: width / 2,
        y: y - 28,
        size: 9,
        font: fontReg,
        color: gray,
      });

      y -= 80;

      // Table header
      const cols = [52, 160, 320, 420, 480, 540];
      const colLabels = ["Nº Pedido", "Destinatário", "CEP", "Peso", "Valor", "Status"];
      page.drawRectangle({ x: 40, y: y - 2, width: width - 80, height: 18, color: blue });
      colLabels.forEach((label, i) => {
        page.drawText(label, { x: cols[i], y: y + 2, size: 8, font: fontBold, color: white });
      });

      y -= 20;

      // Table rows
      for (const pedido of rota.pedidos) {
        if (y < 80) {
          // new page
          const newPage = doc.addPage([595.28, 841.89]);
          y = height - 40;
          // re-draw header on new page (simplified)
          newPage.drawRectangle({ x: 0, y: y - 5, width, height: 25, color: blue });
          newPage.drawText("ROMANEIO (continuação)", { x: 40, y: y + 2, size: 10, font: fontBold, color: white });
          y -= 30;
        }

        const rowBg = rota.pedidos.indexOf(pedido) % 2 === 0 ? rgb(1, 1, 1) : rgb(0.97, 0.97, 0.97);
        page.drawRectangle({ x: 40, y: y - 2, width: width - 80, height: 16, color: rowBg });

        const statusColor = pedido.status === "ENTREGUE" ? green : pedido.status === "INSUCESSO" ? red : gray;
        const statusLabel = pedido.status === "ENTREGUE" ? "ENTREGUE" : pedido.status === "INSUCESSO" ? "INSUCESSO" : "PENDENTE";

        const rowData = [
          pedido.numeroPedido,
          pedido.nomeDestinatario.slice(0, 20),
          pedido.enderecoCEP,
          `${pedido.pesoKg}kg`,
          formatCurrency(pedido.valorDeclarado),
        ];
        rowData.forEach((val, i) => {
          page.drawText(val, { x: cols[i], y: y + 2, size: 7.5, font: fontReg, color: black });
        });
        page.drawText(statusLabel, { x: cols[5], y: y + 2, size: 7, font: fontBold, color: statusColor });

        y -= 18;
      }

      // Totals
      y -= 10;
      page.drawRectangle({ x: 40, y: y - 4, width: width - 80, height: 20, color: rgb(0.95, 0.97, 1) });
      const totalValor = rota.pedidos.reduce((acc, p) => acc + p.valorDeclarado, 0);
      const totalPeso = rota.pedidos.reduce((acc, p) => acc + p.pesoKg, 0);
      page.drawText(`TOTAIS: ${rota.pedidos.length} pedidos · ${totalPeso.toFixed(1)} kg · ${formatCurrency(totalValor)}`, {
        x: 52,
        y: y + 2,
        size: 9,
        font: fontBold,
        color: blue,
      });

      // Signature area
      y -= 60;
      page.drawLine({ start: { x: 60, y }, end: { x: 240, y }, thickness: 1, color: gray });
      page.drawText("Assinatura do Motorista", { x: 100, y: y - 14, size: 8, font: fontReg, color: gray });
      page.drawLine({ start: { x: 280, y }, end: { x: 460, y }, thickness: 1, color: gray });
      page.drawText("Assinatura do Responsável", { x: 300, y: y - 14, size: 8, font: fontReg, color: gray });

      // Save and open
      const bytes = await doc.save();
      const blob = new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `romaneio-${rotaId}-${Date.now()}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      setGenerated(true);
    } catch (err) {
      console.error("PDF error:", err);
    } finally {
      setGenerating(false);
    }
  }

  if (!rota) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const entregues = rota.pedidos.filter((p) => p.status === "ENTREGUE").length;
  const insucessos = rota.pedidos.filter((p) => p.status === "INSUCESSO").length;
  const pendentes = rota.pedidos.filter((p) => p.status === "PENDENTE").length;
  const totalValor = rota.pedidos.reduce((acc, p) => acc + p.valorDeclarado, 0);
  const totalPeso = rota.pedidos.reduce((acc, p) => acc + p.pesoKg, 0);

  return (
    <div className="min-h-full bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-4 pt-12 pb-4">
        <button onClick={() => router.back()} className="flex items-center gap-1.5 text-gray-500 mb-3 -ml-1">
          <ArrowLeft size={18} />
          <span className="text-sm">Rota</span>
        </button>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center">
            <FileText size={20} className="text-purple-600" />
          </div>
          <div>
            <h1 className="text-lg font-black text-gray-900">Romaneio PDF</h1>
            <p className="text-xs text-gray-400">{rota.nome}</p>
          </div>
        </div>
      </header>

      <div className="px-4 py-4 space-y-4">
        {/* Preview card */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="bg-blue-700 px-5 py-4 text-white">
            <p className="text-xs font-bold opacity-70 uppercase tracking-widest mb-1">Romaneio de Entrega</p>
            <h2 className="text-lg font-black">{rota.nome}</h2>
            <p className="text-blue-200 text-sm">Cubbo Tecnologia S.A. · CNPJ: 30.124.507/0001-08</p>
          </div>

          <div className="grid grid-cols-3 divide-x divide-gray-100">
            <div className="py-4 text-center">
              <CheckCircle size={16} className="text-green-500 mx-auto mb-1" />
              <p className="text-xl font-black text-gray-900">{entregues}</p>
              <p className="text-xs text-gray-400">Entregues</p>
            </div>
            <div className="py-4 text-center">
              <XCircle size={16} className="text-red-500 mx-auto mb-1" />
              <p className="text-xl font-black text-gray-900">{insucessos}</p>
              <p className="text-xs text-gray-400">Insucessos</p>
            </div>
            <div className="py-4 text-center">
              <Clock size={16} className="text-gray-400 mx-auto mb-1" />
              <p className="text-xl font-black text-gray-900">{pendentes}</p>
              <p className="text-xs text-gray-400">Pendentes</p>
            </div>
          </div>

          <div className="px-5 py-3 bg-gray-50 flex justify-between text-sm border-t border-gray-100">
            <span className="text-gray-500">{totalPeso.toFixed(1)} kg total</span>
            <span className="font-bold text-gray-900">{formatCurrency(totalValor)}</span>
          </div>
        </div>

        {/* Pedido list preview */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <p className="px-4 py-3 text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-gray-50">
            {rota.pedidos.length} pedidos
          </p>
          {rota.pedidos.map((p, i) => (
            <div key={p.id} className={`px-4 py-3 flex items-center gap-3 ${i > 0 ? "border-t border-gray-50" : ""}`}>
              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                p.status === "ENTREGUE" ? "bg-green-500" :
                p.status === "INSUCESSO" ? "bg-red-500" : "bg-gray-300"
              }`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">{p.nomeDestinatario}</p>
                <p className="text-xs text-gray-400 font-mono">{p.numeroPedido}</p>
              </div>
              <span className="text-xs text-gray-500">{formatCurrency(p.valorDeclarado)}</span>
            </div>
          ))}
        </div>

        {!retirado ? (
          <button
            onClick={() => setShowRetirarModal(true)}
            className="w-full py-5 bg-blue-600 text-white font-black rounded-2xl text-base flex items-center justify-center gap-3 active:scale-[0.98] transition-all shadow-lg shadow-blue-200"
          >
            <ShieldCheck size={22} /> Retirar Romaneio
          </button>
        ) : (
          <div className="bg-green-50 border border-green-200 rounded-2xl px-5 py-4 flex items-center gap-3">
            <CheckCircle size={22} className="text-green-500 flex-shrink-0" />
            <div>
              <p className="font-bold text-green-700">Romaneio retirado com sucesso</p>
              <p className="text-xs text-green-500">Selfie e GPS registrados</p>
            </div>
          </div>
        )}

        <button
          onClick={handleGerarPDF}
          disabled={generating}
          className="w-full py-5 bg-purple-600 text-white font-black rounded-2xl text-base flex items-center justify-center gap-3 disabled:opacity-60 active:scale-[0.98] transition-all shadow-lg shadow-purple-200"
        >
          {generating ? (
            <><Loader2 size={22} className="animate-spin" /> Gerando PDF...</>
          ) : generated ? (
            <><CheckCircle size={22} /> Baixar Novamente</>
          ) : (
            <><Download size={22} /> Baixar Romaneio PDF</>
          )}
        </button>
      </div>

      {showRetirarModal && rota && (
        <ModalRetirarRomaneio
          rotaId={rotaId}
          rotaNome={rota.nome}
          onConfirm={() => { setRetirado(true); setShowRetirarModal(false); }}
          onClose={() => setShowRetirarModal(false)}
        />
      )}
    </div>
  );
}
