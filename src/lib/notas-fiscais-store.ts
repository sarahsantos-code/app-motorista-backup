export type StatusNFReview = "PENDENTE" | "APROVADA" | "REJEITADA";

export interface NotaFiscalEntry {
  id: string;
  motoristaNome: string;
  motoristaCPF: string;
  arquivo: string;
  tamanho: string;
  fechamentoId: string;
  fechamentoPeriodo: string;
  status: StatusNFReview;
  motivoRejeicao?: string;
  dataEnvio: string;
  dataRevisao?: string;
  arquivoUrl?: string;
}

const store: NotaFiscalEntry[] = [
  {
    id: "nf-001",
    motoristaNome: "Roberto Ferreira",
    motoristaCPF: "12345678901",
    arquivo: "NF-maio-quinzena1.pdf",
    tamanho: "142 KB",
    fechamentoId: "fech-1",
    fechamentoPeriodo: "Maio/2025 — Quinzena 1",
    status: "PENDENTE",
    dataEnvio: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
  },
  {
    id: "nf-002",
    motoristaNome: "Paulo Santos",
    motoristaCPF: "98765432100",
    arquivo: "NF-abril-quinzena2.pdf",
    tamanho: "98 KB",
    fechamentoId: "fech-2",
    fechamentoPeriodo: "Abril/2025 — Quinzena 2",
    status: "APROVADA",
    dataEnvio: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    dataRevisao: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
  {
    id: "nf-003",
    motoristaNome: "Marcos Oliveira",
    motoristaCPF: "11122233344",
    arquivo: "NF-abril-quinzena1.pdf",
    tamanho: "201 KB",
    fechamentoId: "fech-3",
    fechamentoPeriodo: "Abril/2025 — Quinzena 1",
    status: "REJEITADA",
    motivoRejeicao: "CNPJ do emitente não corresponde ao cadastrado. Reenviar com dados corretos.",
    dataEnvio: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    dataRevisao: new Date(Date.now() - 1000 * 60 * 60 * 50).toISOString(),
  },
];

export function getAll(): NotaFiscalEntry[] {
  return [...store].sort((a, b) => new Date(b.dataEnvio).getTime() - new Date(a.dataEnvio).getTime());
}

export function insert(entry: NotaFiscalEntry): void {
  store.unshift(entry);
}

export function review(
  id: string,
  status: "APROVADA" | "REJEITADA",
  motivoRejeicao?: string
): NotaFiscalEntry | null {
  const item = store.find((e) => e.id === id);
  if (!item) return null;
  item.status = status;
  item.dataRevisao = new Date().toISOString();
  if (motivoRejeicao !== undefined) item.motivoRejeicao = motivoRejeicao;
  return item;
}
