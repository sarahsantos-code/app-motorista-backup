// Design system tokens for TMS Cubbo

export const colors = {
  brand: {
    primary: "#1e40af",
    secondary: "#3b82f6",
    accent: "#6366f1",
  },
  status: {
    success: "#16a34a",
    warning: "#d97706",
    danger: "#dc2626",
    info: "#0284c7",
    neutral: "#6b7280",
  },
  pedido: {
    PENDENTE: { bg: "bg-gray-100", text: "text-gray-600", dot: "#9ca3af" },
    EM_TRANSITO: { bg: "bg-blue-100", text: "text-blue-700", dot: "#3b82f6" },
    ENTREGUE: { bg: "bg-green-100", text: "text-green-700", dot: "#16a34a" },
    OCORRENCIA: { bg: "bg-orange-100", text: "text-orange-700", dot: "#f97316" },
    CANCELADO: { bg: "bg-red-100", text: "text-red-700", dot: "#dc2626" },
  },
  rota: {
    PLANEJADA: { bg: "bg-blue-100", text: "text-blue-700" },
    EM_ANDAMENTO: { bg: "bg-yellow-100", text: "text-yellow-700" },
    CONCLUIDA: { bg: "bg-green-100", text: "text-green-700" },
    CANCELADA: { bg: "bg-red-100", text: "text-red-700" },
  },
  driver: {
    ON_ROUTE: "#16a34a",
    ACTIVE: "#2563eb",
    INACTIVE: "#9ca3af",
    BLOCKED: "#dc2626",
  },
  nf: {
    PENDENTE: { bg: "bg-yellow-100", text: "text-yellow-700" },
    APROVADA: { bg: "bg-green-100", text: "text-green-700" },
    REJEITADA: { bg: "bg-red-100", text: "text-red-700" },
  },
  torre: {
    AGUARDANDO: { bg: "bg-red-100", text: "text-red-700", pulse: true },
    EM_ATENDIMENTO: { bg: "bg-blue-100", text: "text-blue-700" },
    RESOLVIDO: { bg: "bg-green-100", text: "text-green-700" },
  },
} as const;

export const typography = {
  heading1: "text-2xl font-bold text-gray-900",
  heading2: "text-xl font-bold text-gray-900",
  heading3: "text-lg font-semibold text-gray-900",
  body: "text-sm text-gray-700",
  bodySmall: "text-xs text-gray-500",
  label: "text-xs font-semibold text-gray-500 uppercase tracking-wider",
  mono: "font-mono text-xs",
} as const;

export const spacing = {
  card: "p-5",
  cardSm: "p-4",
  section: "space-y-6",
  sectionSm: "space-y-4",
  gap: "gap-4",
  gapSm: "gap-2",
} as const;

export const radius = {
  sm: "rounded-lg",
  md: "rounded-xl",
  lg: "rounded-2xl",
  full: "rounded-full",
} as const;

export const shadow = {
  sm: "shadow-sm",
  md: "shadow-md",
  lg: "shadow-lg shadow-blue-100",
} as const;

export const animation = {
  spin: "animate-spin",
  pulse: "animate-pulse",
  ping: "animate-ping",
  bounce: "animate-bounce",
} as const;
