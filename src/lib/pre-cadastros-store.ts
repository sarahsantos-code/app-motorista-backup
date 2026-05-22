export type PreCadastroStatus = "PENDENTE" | "APROVADO" | "REJEITADO" | "CORRECAO";

export interface PreCadastroEntry {
  id: string;
  nome: string;
  cpf: string;
  telefone: string;
  email: string;
  dataNascimento: string;
  tipoVeiculo: string;
  marcaModelo: string;
  placa: string;
  anoFabricacao: string;
  experiencia: string;
  disponibilidade: string[];
  observacoes: string;
  status: PreCadastroStatus;
  dataCadastro: string;
  observacaoInterna?: string;
  documentos: {
    cnh: boolean;
    docVeiculo: boolean;
    comprovanteEndereco: boolean;
  };
}

// Module-level in-memory store — persists while the server process is running
const store: PreCadastroEntry[] = [];

export function getAll(): PreCadastroEntry[] {
  return store;
}

export function insert(entry: PreCadastroEntry): void {
  store.unshift(entry);
}

export function updateStatus(
  id: string,
  status: PreCadastroStatus,
  observacaoInterna?: string
): PreCadastroEntry | null {
  const item = store.find((e) => e.id === id);
  if (!item) return null;
  item.status = status;
  if (observacaoInterna !== undefined) item.observacaoInterna = observacaoInterna;
  return item;
}
