"use client";

import { useEffect, useState } from "react";

export type PermissionLevel = "FULL" | "DRIVER" | "GUEST";

export interface DriverPermissions {
  level: PermissionLevel;
  canSeeValorDeclarado: boolean;
  canSeeCPFDestinatario: boolean;
  canSeeTelefoneCompleto: boolean;
  canSeeMotoristasSLA: boolean;
  canSeeFinanceiroOutros: boolean;
  canSeeRankingCompleto: boolean;
}

const DRIVER_DEFAULTS: DriverPermissions = {
  level: "DRIVER",
  canSeeValorDeclarado: false,
  canSeeCPFDestinatario: false,
  canSeeTelefoneCompleto: false,
  canSeeMotoristasSLA: false,
  canSeeFinanceiroOutros: false,
  canSeeRankingCompleto: false,
};

export const HIDDEN_PLACEHOLDER = "••••••";

export function maskPhone(tel: string): string {
  const digits = tel.replace(/\D/g, "");
  if (digits.length < 8) return HIDDEN_PLACEHOLDER;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 3)}•••• ${digits.slice(-4)}`;
}

export function maskCPF(cpf: string): string {
  const digits = cpf.replace(/\D/g, "");
  if (digits.length < 11) return HIDDEN_PLACEHOLDER;
  return `${digits.slice(0, 3)}.•••.•••-${digits.slice(-2)}`;
}

export function maskValue(): string {
  return "R$ ••,••";
}

export function usePermissions(): DriverPermissions {
  const [permissions, setPermissions] = useState<DriverPermissions>(DRIVER_DEFAULTS);

  useEffect(() => {
    // In the future this can fetch from /api/motorista/permissions
    // For now, driver always gets DRIVER_DEFAULTS (least privilege)
    setPermissions(DRIVER_DEFAULTS);
  }, []);

  return permissions;
}
