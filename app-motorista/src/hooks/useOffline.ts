"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { getSyncQueue, removeSyncItem } from "@/lib/db";
import type { SyncQueue } from "@/types";

const DASH_URL = process.env.NEXT_PUBLIC_DASHBOARD_URL ?? "http://localhost:3002";

async function processItem(item: SyncQueue): Promise<boolean> {
  try {
    switch (item.tipo) {
      case "ENTREGA": {
        const res = await fetch(`${DASH_URL}/api/entregas`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(item.payload),
        });
        return res.ok;
      }
      case "INSUCESSO": {
        const res = await fetch(`${DASH_URL}/api/torre`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(item.payload),
        });
        return res.ok;
      }
      case "LOCALIZACAO": {
        const res = await fetch(`${DASH_URL}/api/torre`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(item.payload),
        });
        return res.ok;
      }
      default:
        return true;
    }
  } catch {
    return false;
  }
}

export function useOffline() {
  const [isOffline, setIsOffline] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [lastSynced, setLastSynced] = useState<Date | null>(null);
  const syncingRef = useRef(false);

  const refreshCount = useCallback(async () => {
    try {
      const queue = await getSyncQueue();
      setPendingCount(queue.length);
    } catch {
      setPendingCount(0);
    }
  }, []);

  const syncNow = useCallback(async () => {
    if (syncingRef.current) return;
    syncingRef.current = true;
    setSyncing(true);
    try {
      const queue = await getSyncQueue();
      for (const item of queue) {
        const ok = await processItem(item);
        if (ok) await removeSyncItem(item.id);
      }
      await refreshCount();
      setLastSynced(new Date());
    } finally {
      syncingRef.current = false;
      setSyncing(false);
    }
  }, [refreshCount]);

  useEffect(() => {
    setIsOffline(!navigator.onLine);
    refreshCount();

    const handleOnline = () => {
      setIsOffline(false);
      syncNow();
    };
    const handleOffline = () => setIsOffline(true);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [syncNow, refreshCount]);

  return { isOffline, pendingCount, syncing, lastSynced, syncNow, refreshCount };
}
