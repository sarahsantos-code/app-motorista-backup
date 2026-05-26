"use client";

import { createContext, useContext } from "react";
import { useToast } from "@/hooks/useToast";

type ToastActions = ReturnType<typeof useToast>["toast"];

interface ToastContextValue {
  toast: ToastActions;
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
