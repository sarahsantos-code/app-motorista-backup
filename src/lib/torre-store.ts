export type StatusConversa = "AGUARDANDO" | "EM_ATENDIMENTO" | "RESOLVIDO";

export interface TorreMensagem {
  id: string;
  de: "MOTORISTA" | "TORRE";
  texto: string;
  timestamp: string;
  lida: boolean;
}

export interface TorreConversa {
  id: string;
  motoristaCPF: string;
  motoristaNome: string;
  status: StatusConversa;
  criadaEm: string;
  mensagens: TorreMensagem[];
}

function ago(ms: number): string {
  return new Date(Date.now() - ms).toISOString();
}

const store: TorreConversa[] = [
  {
    id: "conv-1",
    motoristaCPF: "12345678901",
    motoristaNome: "Roberto Ferreira",
    status: "AGUARDANDO",
    criadaEm: ago(3 * 3600000),
    mensagens: [
      { id: "m1-1", de: "TORRE", texto: "Bom dia Roberto! Rota SP Centro liberada. Saída prevista às 08:30.", timestamp: ago(3 * 3600000), lida: true },
      { id: "m1-2", de: "MOTORISTA", texto: "Bom dia! Ok, já saí do armazém.", timestamp: ago(2.5 * 3600000), lida: true },
      { id: "m1-3", de: "TORRE", texto: "Atenção: trânsito pesado na Av. Paulista. Recomendo desviar pela Rua Augusta.", timestamp: ago(2 * 3600000), lida: true },
      { id: "m1-4", de: "MOTORISTA", texto: "Entendido, já estou desviando.", timestamp: ago(1.8 * 3600000), lida: true },
      { id: "m1-5", de: "MOTORISTA", texto: "URGENTE: pneu furado na Rua Augusta, 890. Preciso de suporte, não consigo continuar a rota.", timestamp: ago(28 * 60000), lida: false },
    ],
  },
  {
    id: "conv-2",
    motoristaCPF: "98765432100",
    motoristaNome: "Paulo Santos",
    status: "EM_ATENDIMENTO",
    criadaEm: ago(90 * 60000),
    mensagens: [
      { id: "m2-1", de: "MOTORISTA", texto: "O endereço do pedido NATU14937102 parece estar errado no sistema. Destinatário não reconhece o CEP.", timestamp: ago(90 * 60000), lida: true },
      { id: "m2-2", de: "TORRE", texto: "Verificando aqui, Paulo. Um momento.", timestamp: ago(88 * 60000), lida: true },
      { id: "m2-3", de: "TORRE", texto: "Confirmado: endereço correto é Rua Augusta, 890 — São Paulo/SP, CEP 01320-010. O sistema tinha o CEP desatualizado. Pode prosseguir!", timestamp: ago(82 * 60000), lida: true },
    ],
  },
  {
    id: "conv-3",
    motoristaCPF: "11122233344",
    motoristaNome: "Marcos Oliveira",
    status: "RESOLVIDO",
    criadaEm: ago(25 * 3600000),
    mensagens: [
      { id: "m3-1", de: "MOTORISTA", texto: "Não consegui entregar o pedido NATU14937105, destinatário ausente após 3 tentativas. O que faço?", timestamp: ago(25 * 3600000), lida: true },
      { id: "m3-2", de: "TORRE", texto: "Tudo bem Marcos. Registre o insucesso no app selecionando 'Destinatário ausente' e devolva o pacote à base. Já estamos notificando o cliente.", timestamp: ago(24.5 * 3600000), lida: true },
      { id: "m3-3", de: "MOTORISTA", texto: "Feito! Registrado no app e estou voltando pra base.", timestamp: ago(24 * 3600000), lida: true },
      { id: "m3-4", de: "TORRE", texto: "Perfeito! Ocorrência registrada. Pode seguir normalmente com as demais entregas.", timestamp: ago(23.8 * 3600000), lida: true },
    ],
  },
];

export function getAll(): TorreConversa[] {
  const order: Record<StatusConversa, number> = { AGUARDANDO: 0, EM_ATENDIMENTO: 1, RESOLVIDO: 2 };
  return [...store].sort((a, b) => {
    if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
    const aLast = a.mensagens.at(-1)?.timestamp ?? a.criadaEm;
    const bLast = b.mensagens.at(-1)?.timestamp ?? b.criadaEm;
    return new Date(bLast).getTime() - new Date(aLast).getTime();
  });
}

export function getByCPF(cpf: string): TorreConversa | null {
  const clean = cpf.replace(/\D/g, "");
  return store.find((c) => c.motoristaCPF.replace(/\D/g, "") === clean) ?? null;
}

export function addMotoristaMensagem(cpf: string, nome: string, texto: string): TorreMensagem {
  const clean = cpf.replace(/\D/g, "");
  let conversa = store.find((c) => c.motoristaCPF.replace(/\D/g, "") === clean);
  if (!conversa) {
    conversa = {
      id: `conv-${Date.now()}`,
      motoristaCPF: clean,
      motoristaNome: nome,
      status: "AGUARDANDO",
      criadaEm: new Date().toISOString(),
      mensagens: [],
    };
    store.push(conversa);
  }
  const msg: TorreMensagem = {
    id: crypto.randomUUID(),
    de: "MOTORISTA",
    texto,
    timestamp: new Date().toISOString(),
    lida: false,
  };
  conversa.mensagens.push(msg);
  conversa.status = "AGUARDANDO";
  return msg;
}

export function addTorreMensagem(cpf: string, texto: string): TorreMensagem | null {
  const clean = cpf.replace(/\D/g, "");
  const conversa = store.find((c) => c.motoristaCPF.replace(/\D/g, "") === clean);
  if (!conversa) return null;
  const msg: TorreMensagem = {
    id: crypto.randomUUID(),
    de: "TORRE",
    texto,
    timestamp: new Date().toISOString(),
    lida: false,
  };
  conversa.mensagens.push(msg);
  conversa.status = "EM_ATENDIMENTO";
  // Mark all driver messages as read
  conversa.mensagens.forEach((m) => { if (m.de === "MOTORISTA") m.lida = true; });
  return msg;
}

export function marcarResolvida(cpf: string): boolean {
  const clean = cpf.replace(/\D/g, "");
  const conversa = store.find((c) => c.motoristaCPF.replace(/\D/g, "") === clean);
  if (!conversa) return false;
  conversa.status = "RESOLVIDO";
  return true;
}

export function reabrir(cpf: string): boolean {
  const clean = cpf.replace(/\D/g, "");
  const conversa = store.find((c) => c.motoristaCPF.replace(/\D/g, "") === clean);
  if (!conversa) return false;
  const last = conversa.mensagens.at(-1);
  conversa.status = last?.de === "MOTORISTA" ? "AGUARDANDO" : "EM_ATENDIMENTO";
  return true;
}
