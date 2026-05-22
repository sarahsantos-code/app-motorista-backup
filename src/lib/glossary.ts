// Canonical Portuguese term mappings for TMS Cubbo
// Use these consistently across TMS (port 3000) and driver app (port 3002)

export const GLOSSARY = {
  // Pedido statuses
  PEDIDO_PENDENTE: "Pendente",
  PEDIDO_EM_TRANSITO: "Em Trânsito",
  PEDIDO_ENTREGUE: "Entregue",
  PEDIDO_OCORRENCIA: "Ocorrência",
  PEDIDO_CANCELADO: "Cancelado",

  // Rota statuses
  ROTA_PLANEJADA: "Planejada",
  ROTA_EM_ANDAMENTO: "Em Andamento",
  ROTA_CONCLUIDA: "Concluída",
  ROTA_CANCELADA: "Cancelada",

  // Motorista statuses
  MOTORISTA_ATIVO: "Ativo",
  MOTORISTA_EM_ROTA: "Em Rota",
  MOTORISTA_INATIVO: "Inativo",
  MOTORISTA_BLOQUEADO: "Bloqueado",

  // NF statuses
  NF_PENDENTE: "Pendente de revisão",
  NF_APROVADA: "Aprovada",
  NF_REJEITADA: "Rejeitada",

  // Torre de Suporte statuses
  SUPORTE_AGUARDANDO: "Aguardando atendimento",
  SUPORTE_EM_ATENDIMENTO: "Em atendimento",
  SUPORTE_RESOLVIDO: "Resolvido",

  // Fechamento financeiro statuses
  FECHAMENTO_ABERTO: "Em aberto",
  FECHAMENTO_FECHADO: "Fechado",
  FECHAMENTO_PAGO: "Pago",
  FECHAMENTO_CONTESTADO: "Contestado",

  // Serviços
  SERVICO_EXPRESSO: "Expresso",
  SERVICO_ECONOMICO: "Econômico",
  SERVICO_MESMO_DIA: "Mesmo Dia",

  // Desconto flags (S2.3)
  DESCONTO_AVARIA: "Avaria",
  DESCONTO_ATRASO: "Atraso",
  DESCONTO_DEVOLUCAO: "Devolução",
  DESCONTO_REENTREGA: "Reentrega",
  DESCONTO_EXTRAVIO: "Extravio",
  DESCONTO_MULTA: "Multa",
  DESCONTO_OUTROS: "Outros",

  // UI labels
  LABEL_ROMANEIO: "Romaneio de Entrega",
  LABEL_POD: "Comprovante de Entrega",
  LABEL_SLA: "Taxa de Sucesso (SLA)",
  LABEL_TORRE_CONTROLE: "Torre de Controle SLA",
  LABEL_TORRE_SUPORTE: "Torre de Suporte",
  LABEL_PRE_CADASTRO: "Pré-cadastro de Motorista",
  LABEL_FECHAMENTO: "Fechamento Financeiro",
  LABEL_NOTA_FISCAL: "Nota Fiscal de Serviço",

  // Actions
  ACAO_APROVAR: "Aprovar",
  ACAO_REJEITAR: "Rejeitar",
  ACAO_RESOLVER: "Marcar como Resolvido",
  ACAO_REABRIR: "Reabrir",
  ACAO_CANCELAR: "Cancelar",
  ACAO_REAGENDAR: "Reagendar",
  ACAO_ALTERAR_ENDERECO: "Alterar Endereço",
  ACAO_RETIRAR_ROMANEIO: "Retirar Romaneio",
  ACAO_INICIAR_ROTA: "Iniciar Rota",
  ACAO_FINALIZAR_ROTA: "Finalizar Rota",
} as const;

export type GlossaryKey = keyof typeof GLOSSARY;
