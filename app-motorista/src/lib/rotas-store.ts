import { rotasMock, mensagensMock } from "@/lib/mock-data";
import type { Rota, MensagemTorre, StatusEntrega, MotivoInsucesso } from "@/types";

// Deep-clone mock data so mutations don't affect the imported constants
function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

let rotas: Rota[] = deepClone(rotasMock);
let mensagens: MensagemTorre[] = deepClone(mensagensMock);

// ── Rotas ────────────────────────────────────────────────────────────────────

export function getRotas(): Rota[] {
  return rotas;
}

export function getRota(id: string): Rota | undefined {
  return rotas.find((r) => r.id === id);
}

export function updatePedidoStatus(
  pedidoId: string,
  status: StatusEntrega,
  extra?: Partial<{
    fotoEntrega: string;
    assinaturaEntrega: string;
    dataEntrega: string;
    motivoInsucesso: MotivoInsucesso;
    observacaoInsucesso: string;
  }>
): { rota: Rota; pedidoId: string } | null {
  for (const rota of rotas) {
    const idx = rota.pedidos.findIndex((p) => p.id === pedidoId);
    if (idx === -1) continue;

    rota.pedidos[idx] = { ...rota.pedidos[idx], status, ...(extra ?? {}) };

    // Keep counters in sync
    rota.pedidosEntregues = rota.pedidos.filter((p) => p.status === "ENTREGUE").length;

    return { rota, pedidoId };
  }
  return null;
}

// ── Mensagens ────────────────────────────────────────────────────────────────

export function getMensagens(): MensagemTorre[] {
  return mensagens;
}

export function addMensagem(msg: MensagemTorre): void {
  mensagens.push(msg);
}
