"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MapPin, LayoutDashboard, DollarSign, Radio, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/rotas", label: "Rotas", icon: MapPin },
  { href: "/dashboard", label: "Início", icon: LayoutDashboard },
  { href: "/financeiro", label: "Financeiro", icon: DollarSign },
  { href: "/treinamento", label: "Treinar", icon: BookOpen },
  { href: "/torre", label: "Torre", icon: Radio },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex items-stretch h-16">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "relative flex flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium transition-colors",
                active ? "text-blue-600" : "text-gray-400"
              )}
            >
              <Icon size={18} strokeWidth={active ? 2.5 : 1.5} />
              <span className={cn("text-[10px]", active ? "font-bold" : "font-normal")}>{label}</span>
              {active && (
                <div className="absolute bottom-0 w-8 h-0.5 bg-blue-600 rounded-full" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
