"use client";

import { BottomNav } from "@/components/BottomNav";
import { OfflineIndicator } from "@/components/OfflineIndicator";
import { ToastContainer } from "@/components/Toast";
import { useToast } from "@/hooks/useToast";
import { createContext, useContext } from "react";
import type { Toast as ToastHook } from "@/hooks/useToast";

interface ToastContextValue {
  toast: ReturnType<typeof useToast>["toast"];
}

export const ToastContext = createContext<ToastContextValue>({
  toast: {
    success: () => {},
    error: () => {},
    warning: () => {},
    info: () => {},
  },
});

export function useAppToast() {
  return useContext(ToastContext).toast;
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { toasts, toast, removeToast } = useToast();

  return (
    <ToastContext.Provider value={{ toast }}>
      <div className="h-full flex flex-col">
        <OfflineIndicator />
        <main className="flex-1 overflow-y-auto pb-16">{children}</main>
        <BottomNav />
        <ToastContainer toasts={toasts} onRemove={removeToast} />
      </div>
    </ToastContext.Provider>
  );
}
