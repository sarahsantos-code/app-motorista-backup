export interface PODData {
  pedidoId: string;
  codigoRastreio: string;
  destinatario: string;
  endereco: string;
  fotoDataUrl: string;
  assinaturaDataUrl?: string;
  tipoAssinatura?: "desenho" | "voz";
  latitude?: number;
  longitude?: number;
  motoristaId?: string;
  motoristaNome?: string;
  timestamp?: Date;
  // Recipient data
  nomeRecebedor?: string;
  grauParentesco?: string;
  documentoRecebedor?: string;
  // Insucesso fields
  tipoInsucesso?: string;
  tentativa?: string;
  observacoes?: string;
  isInsucesso?: boolean;
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export async function generatePOD(data: PODData): Promise<string> {
  return new Promise((resolve, reject) => {
    const W = 800;
    const isInsucesso = data.isInsucesso ?? false;
    const H = data.nomeRecebedor ? 1500 : 1200;

    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) { reject(new Error("Canvas not supported")); return; }

    const ts = (data.timestamp ?? new Date()).toLocaleString("pt-BR", {
      day: "2-digit", month: "2-digit", year: "numeric",
      hour: "2-digit", minute: "2-digit", second: "2-digit",
    });

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);

    // Header bar
    ctx.fillStyle = isInsucesso ? "#dc2626" : "#1d4ed8";
    ctx.fillRect(0, 0, W, 90);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 28px sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillText(isInsucesso ? "REGISTRO DE INSUCESSO" : "COMPROVANTE DE ENTREGA", 36, 45);

    // Sub-header
    ctx.fillStyle = isInsucesso ? "#fef2f2" : "#f0f9ff";
    ctx.fillRect(0, 90, W, 36);
    ctx.fillStyle = isInsucesso ? "#991b1b" : "#1e40af";
    ctx.font = "bold 14px monospace";
    ctx.textBaseline = "middle";
    ctx.fillText(`${isInsucesso ? "INSUCESSO" : "POD"} · ${ts}`, 36, 108);

    let y = 148;

    function row(label: string, value: string, indent = 36) {
      if (!ctx) return;
      ctx.fillStyle = "#6b7280";
      ctx.font = "13px sans-serif";
      ctx.textBaseline = "top";
      ctx.fillText(label, indent, y);
      ctx.fillStyle = "#111827";
      ctx.font = "bold 15px sans-serif";
      const lines = wrapText(ctx, value, W - indent - 36);
      lines.forEach((l, i) => {
        ctx!.fillText(l, indent, y + 16 + i * 18);
      });
      y += 16 + lines.length * 18 + 14;
    }

    function divider() {
      if (!ctx) return;
      ctx.strokeStyle = "#e5e7eb";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(36, y);
      ctx.lineTo(W - 36, y);
      ctx.stroke();
      y += 16;
    }

    function sectionTitle(title: string, color = "#374151") {
      if (!ctx) return;
      ctx.fillStyle = color;
      ctx.font = "bold 14px sans-serif";
      ctx.textBaseline = "top";
      ctx.fillText(title.toUpperCase(), 36, y);
      y += 22;
    }

    row("Pedido / Rastreio", `${data.pedidoId} · ${data.codigoRastreio}`);
    row("Destinatário", data.destinatario);
    row("Endereço", data.endereco);
    if (data.motoristaNome) row("Motorista", data.motoristaNome);
    if (data.latitude && data.longitude) row("GPS", `${data.latitude.toFixed(6)}, ${data.longitude.toFixed(6)}`);

    if (isInsucesso && data.tipoInsucesso) {
      divider();
      sectionTitle("Dados do Insucesso", "#dc2626");
      row("Tipo", data.tipoInsucesso);
      if (data.tentativa) row("Tentativa", `${data.tentativa}ª tentativa`);
      if (data.observacoes) row("Observações", data.observacoes);
    }

    if (data.nomeRecebedor) {
      divider();
      sectionTitle("Dados do Recebedor", "#1d4ed8");
      row("Recebido por", data.nomeRecebedor);
      if (data.grauParentesco) row("Relação", data.grauParentesco);
      if (data.documentoRecebedor) row("Documento", data.documentoRecebedor);
    }

    divider();

    const drawFoto = (fotoDataUrl: string, sigDataUrl?: string, callback?: () => void) => {
      sectionTitle(isInsucesso ? "Foto do Local" : "Foto da Entrega");
      const img = new Image();
      img.onload = () => {
        const photoH = 340;
        const photoW = W - 72;
        ctx.drawImage(img, 36, y, photoW, photoH);
        ctx.strokeStyle = "#d1d5db";
        ctx.lineWidth = 1;
        ctx.strokeRect(36, y, photoW, photoH);
        y += photoH + 20;

        if (sigDataUrl && !isInsucesso) {
          divider();
          sectionTitle("Assinatura do Recebedor");
          const sigImg = new Image();
          sigImg.onload = () => {
            const sigH = 140;
            ctx.drawImage(sigImg, 36, y, W - 72, sigH);
            ctx.strokeStyle = "#d1d5db";
            ctx.lineWidth = 1;
            ctx.strokeRect(36, y, W - 72, sigH);
            y += sigH + 16;
            callback?.();
          };
          sigImg.onerror = () => callback?.();
          sigImg.src = sigDataUrl;
        } else {
          if (!isInsucesso && data.tipoAssinatura === "voz") {
            divider();
            sectionTitle("Confirmação por Voz");
            ctx.fillStyle = "#6b7280";
            ctx.font = "13px sans-serif";
            ctx.textBaseline = "top";
            ctx.fillText("🎤 Áudio de confirmação gravado", 36, y);
            y += 30;
          }
          callback?.();
        }
      };
      img.onerror = () => callback?.();
      img.src = fotoDataUrl;
    };

    const finalize = () => {
      // Footer
      ctx.fillStyle = "#f9fafb";
      ctx.fillRect(0, H - 60, W, 60);
      ctx.strokeStyle = "#e5e7eb";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, H - 60);
      ctx.lineTo(W, H - 60);
      ctx.stroke();
      ctx.fillStyle = "#9ca3af";
      ctx.font = "12px sans-serif";
      ctx.textBaseline = "middle";
      ctx.fillText("Cubbo TMS · Comprovante gerado automaticamente · Válido como prova de entrega", 36, H - 30);
      resolve(canvas.toDataURL("image/jpeg", 0.92));
    };

    drawFoto(data.fotoDataUrl, data.assinaturaDataUrl, finalize);
  });
}

export async function generateInsucessoPOD(data: Omit<PODData, "isInsucesso"> & {
  tipoInsucesso: string;
  tentativa: string;
}): Promise<string> {
  return generatePOD({ ...data, isInsucesso: true });
}

export function downloadPOD(dataUrl: string, pedidoId: string, suffix = "") {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = `POD-${pedidoId}${suffix ? `-${suffix}` : ""}-${Date.now()}.jpg`;
  a.click();
}
