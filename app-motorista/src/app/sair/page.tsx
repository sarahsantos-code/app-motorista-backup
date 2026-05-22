"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function SairPage() {
  const router = useRouter();

  useEffect(() => {
    document.cookie = "token=; path=/; max-age=0";
    try { localStorage.clear(); } catch {}
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.getRegistrations().then((regs) => regs.forEach((r) => r.unregister()));
    }
    if ("caches" in window) {
      caches.keys().then((keys) => keys.forEach((k) => caches.delete(k)));
    }
    router.replace("/login");
  }, [router]);

  return (
    <div className="min-h-screen bg-blue-700 flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin" />
    </div>
  );
}
