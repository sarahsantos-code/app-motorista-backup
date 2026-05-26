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
  cidadesInteresse?: string;
  fotoCNH?: string;
  fotoDocVeiculo?: string;
  fotoComprovanteEndereco?: string;
  fotoPerfil?: string;
  documentos: {
    cnh: boolean;
    docVeiculo: boolean;
    comprovanteEndereco: boolean;
  };
}

// Module-level in-memory store — persists while the server process is running
const store: PreCadastroEntry[] = [
  {
    id: "pc-001",
    nome: "Lucas Andrade",
    cpf: "111.222.333-44",
    telefone: "(51) 98765-4321",
    email: "lucas.andrade@email.com",
    dataNascimento: "1992-03-15",
    tipoVeiculo: "Moto",
    marcaModelo: "Honda CG 160",
    placa: "XYZ-1A23",
    anoFabricacao: "2022",
    experiencia: "3 anos como entregador de aplicativo",
    disponibilidade: ["Seg-Sex", "Sábado"],
    observacoes: "",
    status: "PENDENTE",
    dataCadastro: "2026-05-20",
    cidadesInteresse: "Canoas, Novo Hamburgo",
    documentos: { cnh: true, docVeiculo: true, comprovanteEndereco: false },
  },
  {
    id: "pc-002",
    nome: "Fernanda Costa",
    cpf: "222.333.444-55",
    telefone: "(51) 97654-3210",
    email: "fernanda.costa@email.com",
    dataNascimento: "1989-07-22",
    tipoVeiculo: "Passeio",
    marcaModelo: "Fiat Strada",
    placa: "ABC-2B34",
    anoFabricacao: "2021",
    experiencia: "5 anos como motorista de frete",
    disponibilidade: ["Seg-Sex", "Sábado"],
    observacoes: "",
    status: "APROVADO",
    dataCadastro: "2026-05-18",
    cidadesInteresse: "Porto Alegre, Guaíba",
    documentos: { cnh: true, docVeiculo: true, comprovanteEndereco: true },
  },
  {
    id: "pc-003",
    nome: "Ricardo Nunes",
    cpf: "333.444.555-66",
    telefone: "(51) 96543-2109",
    email: "ricardo.nunes@email.com",
    dataNascimento: "1995-11-08",
    tipoVeiculo: "Van",
    marcaModelo: "Renault Master",
    placa: "DEF-3C45",
    anoFabricacao: "2020",
    experiencia: "2 anos em transportadora",
    disponibilidade: ["Seg-Sex"],
    observacoes: "",
    status: "CORRECAO",
    dataCadastro: "2026-05-19",
    observacaoInterna: "CNH ilegível, solicitar reenvio",
    cidadesInteresse: "Gravataí, Cachoeirinha, Esteio",
    documentos: { cnh: false, docVeiculo: true, comprovanteEndereco: true },
  },
  {
    id: "pc-004",
    nome: "Juliana Martins",
    cpf: "444.555.666-77",
    telefone: "(51) 99876-5432",
    email: "juliana.martins@email.com",
    dataNascimento: "1998-02-14",
    tipoVeiculo: "Moto",
    marcaModelo: "Yamaha Factor 150",
    placa: "GHI-4D56",
    anoFabricacao: "2023",
    experiencia: "1 ano como motoboy",
    disponibilidade: ["Seg-Sex", "Sábado", "Domingo"],
    observacoes: "",
    status: "PENDENTE",
    dataCadastro: "2026-05-21",
    cidadesInteresse: "Porto Alegre",
    documentos: { cnh: true, docVeiculo: false, comprovanteEndereco: false },
  },
  {
    id: "pc-005",
    nome: "Bruno Carvalho",
    cpf: "555.666.777-88",
    telefone: "(51) 98765-1234",
    email: "bruno.carvalho@email.com",
    dataNascimento: "1987-09-30",
    tipoVeiculo: "Utilitário",
    marcaModelo: "VW Saveiro",
    placa: "JKL-5E67",
    anoFabricacao: "2019",
    experiencia: "8 anos em logística e entregas",
    disponibilidade: ["Seg-Sex"],
    observacoes: "",
    status: "REJEITADO",
    dataCadastro: "2026-05-15",
    observacaoInterna: "Veículo fora do padrão exigido (ano mínimo 2020)",
    cidadesInteresse: "Campo Bom, Estância Velha, Dois Irmãos",
    documentos: { cnh: true, docVeiculo: true, comprovanteEndereco: true },
  },
];

export function getAll(): PreCadastroEntry[] {
  return store;
}

export function insert(entry: PreCadastroEntry): void {
  store.unshift(entry);
}

export function remove(id: string): boolean {
  const idx = store.findIndex((e) => e.id === id);
  if (idx === -1) return false;
  store.splice(idx, 1);
  return true;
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
