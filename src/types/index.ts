export type StatusPedido =
  | "PENDENTE"
  | "COLETADO"
  | "EM_TRANSITO"
  | "ENTREGUE"
  | "DEVOLVIDO"
  | "CANCELADO"
  | "OCORRENCIA";

export type TipoServico = "EXPRESSO" | "ECONOMICO" | "MESMO_DIA" | "AGENDADO";

export type StatusNF = "PENDENTE" | "AUTORIZADA" | "CANCELADA" | "DENEGADA";

export type StatusFinanceiro = "ABERTO" | "FECHADO" | "PAGO" | "CONTESTADO";

export type TipoOcorrencia =
  | "ENDERECO_NAO_ENCONTRADO"
  | "DESTINATARIO_AUSENTE"
  | "RECUSADO"
  | "AVARIADO"
  | "EXTRAVIADO"
  | "OUTROS";

export type StatusRota =
  | "PLANEJADA"
  | "EM_ANDAMENTO"
  | "CONCLUIDA"
  | "CANCELADA";

export type DriverStatus = "ACTIVE" | "INACTIVE" | "ON_ROUTE" | "BLOCKED";

export const DRIVER_STATUS_LABELS: Record<DriverStatus, string> = {
  ACTIVE: "Ativo",
  INACTIVE: "Inativo",
  ON_ROUTE: "Em Rota",
  BLOCKED: "Bloqueado",
};

export const DRIVER_STATUS_COLORS: Record<DriverStatus, string> = {
  ACTIVE: "bg-green-100 text-green-700",
  INACTIVE: "bg-gray-100 text-gray-500",
  ON_ROUTE: "bg-blue-100 text-blue-700",
  BLOCKED: "bg-red-100 text-red-700",
};

export const STATUS_PEDIDO_LABELS: Record<StatusPedido, string> = {
  PENDENTE: "Pendente",
  COLETADO: "Coletado",
  EM_TRANSITO: "Em Trânsito",
  ENTREGUE: "Entregue",
  DEVOLVIDO: "Devolvido",
  CANCELADO: "Cancelado",
  OCORRENCIA: "Ocorrência",
};

export const STATUS_PEDIDO_COLORS: Record<StatusPedido, string> = {
  PENDENTE: "bg-yellow-100 text-yellow-800",
  COLETADO: "bg-blue-100 text-blue-800",
  EM_TRANSITO: "bg-purple-100 text-purple-800",
  ENTREGUE: "bg-green-100 text-green-800",
  DEVOLVIDO: "bg-orange-100 text-orange-800",
  CANCELADO: "bg-red-100 text-red-800",
  OCORRENCIA: "bg-rose-100 text-rose-800",
};

export const TIPO_SERVICO_LABELS: Record<TipoServico, string> = {
  EXPRESSO: "Expresso",
  ECONOMICO: "Econômico",
  MESMO_DIA: "Mesmo Dia",
  AGENDADO: "Agendado",
};

export const STATUS_NF_LABELS: Record<StatusNF, string> = {
  PENDENTE: "Pendente",
  AUTORIZADA: "Autorizada",
  CANCELADA: "Cancelada",
  DENEGADA: "Denegada",
};

export const STATUS_FINANCEIRO_LABELS: Record<StatusFinanceiro, string> = {
  ABERTO: "Aberto",
  FECHADO: "Fechado",
  PAGO: "Pago",
  CONTESTADO: "Contestado",
};
