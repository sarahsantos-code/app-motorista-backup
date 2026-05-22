"use client";

import Dexie, { type Table } from "dexie";
import type { Rota, SyncQueue, MensagemTorre } from "@/types";

interface AuthRecord {
  key: string;
  value: string;
}

class MotoristaDB extends Dexie {
  rotas!: Table<Rota, string>;
  syncQueue!: Table<SyncQueue, string>;
  mensagens!: Table<MensagemTorre, string>;
  auth!: Table<AuthRecord, string>;

  constructor() {
    super("motorista-db");
    this.version(1).stores({
      rotas: "id",
      syncQueue: "id, criadoEm",
      mensagens: "id, timestamp",
      auth: "key",
    });
  }
}

const db = new MotoristaDB();

export async function saveRotas(rotas: Rota[]) {
  await db.rotas.bulkPut(rotas);
}

export async function getRotas(): Promise<Rota[]> {
  return db.rotas.toArray();
}

export async function getRota(id: string): Promise<Rota | undefined> {
  return db.rotas.get(id);
}

export async function updateRota(rota: Rota) {
  await db.rotas.put(rota);
}

export async function addToSyncQueue(item: Omit<SyncQueue, "id" | "criadoEm" | "tentativas">) {
  const entry: SyncQueue = {
    ...item,
    id: crypto.randomUUID(),
    criadoEm: new Date().toISOString(),
    tentativas: 0,
  };
  await db.syncQueue.add(entry);
  return entry;
}

export async function getSyncQueue(): Promise<SyncQueue[]> {
  return db.syncQueue.toArray();
}

export async function removeSyncItem(id: string) {
  await db.syncQueue.delete(id);
}

export async function saveMensagem(msg: MensagemTorre) {
  await db.mensagens.put(msg);
}

export async function getMensagens(): Promise<MensagemTorre[]> {
  return db.mensagens.orderBy("timestamp").toArray();
}

export async function setAuthToken(token: string) {
  await db.auth.put({ key: "token", value: token });
}

export async function getAuthToken(): Promise<string | null> {
  const record = await db.auth.get("token");
  return record?.value ?? null;
}

export async function clearAuth() {
  await db.auth.bulkDelete(["token", "motorista"]);
}

export async function setMotoristaData(data: unknown) {
  await db.auth.put({ key: "motorista", value: JSON.stringify(data) });
}

export async function getMotoristaData(): Promise<unknown | null> {
  const record = await db.auth.get("motorista");
  if (!record) return null;
  try {
    return JSON.parse(record.value);
  } catch {
    return null;
  }
}
