"use client";

import { useEffect } from "react";
import { CheckCircle, XCircle, AlertTriangle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Toast as ToastItem } from "@/hooks/useToast";

const TYPE_CONFIG = {
  success: {
    icon: CheckCircle,
    bg: "bg-green-600",
    bar: "bg-green-400",
  },
  error: {
    icon: XCircle,
    bg: "bg-red-600",
    bar: "bg-red-400",
  },
  warning: {
    icon: AlertTriangle,
    bg: "bg-orange-500",
    bar: "bg-orange-300",
  },
  info: {
    icon: Info,
    bg: "bg-blue-600",
    bar: "bg-blue-400",
  },
};

function ToastItem({ toast, onRemove }: { toast: ToastItem; onRemove: (id: string) => void }) {
  const cfg = TYPE_CONFIG[toast.type];
  const Icon = cfg.icon;

  return (
    <div
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-2xl text-white shadow-2xl min-w-[260px] max-w-[90vw] relative overflow-hidden",
        cfg.bg
      )}
      style={{ animation: "slideInRight 0.25s ease-out" }}
    >
      <Icon size={18} className="flex-shrink-0" />
      <p className="text-sm font-medium flex-1 leading-snug">{toast.message}</p>
      <button onClick={() => onRemove(toast.id)} className="flex-shrink-0 opacity-80 hover:opacity-100 transition-opacity">
        <X size={16} />
      </button>
      {/* Progress bar */}
      <div
        className={cn("absolute bottom-0 left-0 h-0.5", cfg.bar)}
        style={{
          animation: `shrink ${toast.duration ?? 3500}ms linear forwards`,
          width: "100%",
        }}
      />
    </div>
  );
}

interface ToastContainerProps {
  toasts: ToastItem[];
  onRemove: (id: string) => void;
}

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  return (
    <>
      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes shrink {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
      <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <ToastItem toast={t} onRemove={onRemove} />
          </div>
        ))}
      </div>
    </>
  );
}
