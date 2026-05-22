"use client";

import { useState } from "react";
import { WifiOff, RefreshCw, Clock, ChevronDown, ChevronUp, X } from "lucide-react";
import { useOffline } from "@/hooks/useOffline";

export function OfflineIndicator() {
  const { isOffline, pendingCount, syncing, lastSynced, syncNow } = useOffline();
  const [expanded, setExpanded] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  if (!isOffline && pendingCount === 0) return null;
  if (dismissed && !isOffline) return null;

  return (
    <>
      {/* Main bar */}
      <div
        className={`fixed top-0 left-0 right-0 z-50 ${isOffline ? "bg-yellow-500" : "bg-blue-500"} text-white text-xs font-semibold shadow-lg`}
      >
        <div className="flex items-center justify-between px-4 py-2">
          <button className="flex items-center gap-2 flex-1" onClick={() => setExpanded((v) => !v)}>
            <WifiOff size={14} />
            {isOffline ? (
              <span>
                Modo offline
                {pendingCount > 0 && (
                  <span className="ml-1 bg-white/25 rounded-full px-1.5 py-0.5 text-[10px] font-bold">
                    {pendingCount} pendente{pendingCount !== 1 ? "s" : ""}
                  </span>
                )}
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                {syncing ? (
                  <><RefreshCw size={12} className="animate-spin" /> Sincronizando...</>
                ) : (
                  <><Clock size={12} /> {pendingCount} pendente{pendingCount !== 1 ? "s" : ""} para sincronizar</>
                )}
              </span>
            )}
            {expanded ? <ChevronUp size={12} className="ml-auto" /> : <ChevronDown size={12} className="ml-auto" />}
          </button>

          {!isOffline && (
            <button
              onClick={(e) => { e.stopPropagation(); setDismissed(true); }}
              className="ml-2 p-0.5 hover:bg-white/20 rounded"
            >
              <X size={13} />
            </button>
          )}
        </div>

        {/* Expanded panel */}
        {expanded && (
          <div className="px-4 pb-3 pt-1 bg-black/10 space-y-2">
            <p className="text-[11px] opacity-80">
              {isOffline
                ? "Suas ações serão salvas localmente e sincronizadas automaticamente quando a conexão voltar."
                : "Há ações pendentes que ainda não foram enviadas ao servidor."}
            </p>

            {pendingCount > 0 && (
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-white/20 rounded-full h-1.5">
                  <div
                    className={`h-1.5 rounded-full ${syncing ? "bg-white animate-pulse" : "bg-white"}`}
                    style={{ width: syncing ? "60%" : "100%" }}
                  />
                </div>
                <span className="text-[11px] font-mono">{pendingCount} ação{pendingCount !== 1 ? "ões" : ""}</span>
              </div>
            )}

            {!isOffline && !syncing && (
              <button
                onClick={syncNow}
                className="flex items-center gap-1.5 text-[11px] font-bold bg-white/20 hover:bg-white/30 rounded-lg px-3 py-1.5 transition-colors"
              >
                <RefreshCw size={12} /> Sincronizar agora
              </button>
            )}

            {lastSynced && (
              <p className="text-[10px] opacity-60">
                Última sincronização: {lastSynced.toLocaleTimeString("pt-BR")}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Spacer so content doesn't hide behind the bar */}
      <div className={`${expanded ? "h-28" : "h-9"} transition-all`} />
    </>
  );
}
