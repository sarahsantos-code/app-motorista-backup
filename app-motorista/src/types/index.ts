export type StatusEntrega =
  | "PENDENTE"
  | "EM_TRANSITO"
  | "ENTREGUE"
  | "INSUCESSO"
  | "OCORRENCIA";

export type StatusRota = "PLANEJADA" | "EM_ANDAMENTO" | "CONCLUIDA" | "CANCELADA";

export type MotivoInsucesso =
  | "AUSENTE"
  | "RECUSOU"
  | "ENDERECO_ERRADO"
  | "CAIXA_DANIFICADA"
  | "OUTRO";

export interface Pedido {
  id: string;
  numeroPedido: string;
  nomeDestinatario: string;
  telefoneDestinatario?: string;
  enderecoCidade: string;
  enderecoUF: string;
  enderecoCEP: string;
  enderecoLogradouro: string;
  enderecoNumero: string;
  enderecoComplemento?: string;
  pesoKg: number;
  valorDeclarado: number;
  status: StatusEntrega;
  codigoRastreio?: string;
  observacoes?: string;
  fotoEntrega?: string;
  assinaturaEntrega?: string;
  dataEntrega?: string;
  motivoInsucesso?: MotivoInsucesso;
  observacaoInsucesso?: string;
  lat?: number;
  lng?: number;
}

export interface Rota {
  id: string;
  nome: string;
  data: string;
  status: StatusRota;
  distanciaKm: number;
  tempoEstimadoMin: number;
  totalPedidos: number;
  pedidosEntregues: number;
  pedidos: Pedido[];
}

export interface Motorista {
  id: string;
  nome: string;
  cpf: string;
  telefone?: string;
  email?: string;
  tipoVeiculo?: string;
  placa?: string;
}

export interface FechamentoPeriodo {
  id: string;
  periodo: string;
  dataInicio: string;
  dataFim: string;
  totalPedidos: number;
  totalFrete: number;
  status: "ABERTO" | "FECHADO" | "PAGO";
}

export interface MensagemTorre {
  id: string;
  de: "MOTORISTA" | "TORRE";
  texto: string;
  timestamp: string;
  lida: boolean;
}

export interface SyncQueue {
  id: string;
  tipo: "ENTREGA" | "INSUCESSO" | "LOCALIZACAO";
  payload: unknown;
  criadoEm: string;
  tentativas: number;
}
