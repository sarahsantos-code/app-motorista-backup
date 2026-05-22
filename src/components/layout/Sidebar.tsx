"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  UserCheck,
  FileText,
  DollarSign,
  AlertTriangle,
  Truck,
  BookOpen,
  UserPlus,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/Logo";

const navGroups = [
  {
    label: "Visão Geral",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "Operações",
    items: [
      { href: "/dashboard/pedidos", label: "Pedidos", icon: Package },
      { href: "/dashboard/motoristas", label: "Motoristas", icon: UserCheck },
      { href: "/dashboard/romaneio", label: "Romaneio PDF", icon: FileText },
    ],
  },
  {
    label: "Controle",
    items: [
      { href: "/dashboard/financeiro", label: "Financeiro / NF", icon: DollarSign },
      { href: "/dashboard/sla", label: "Torre de Controle SLA", icon: AlertTriangle },
    ],
  },
  {
    label: "Cadastros",
    items: [
      { href: "/dashboard/pre-cadastros", label: "Motoristas e Docs", icon: UserPlus },
      { href: "/dashboard/treinamentos", label: "Treinamentos", icon: BookOpen },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 min-h-screen bg-sky-50 text-blue-900 flex flex-col border-r border-blue-100">
      {/* Brand */}
      <div className="px-5 py-5 border-b border-blue-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-md shadow-blue-200">
            <Truck size={16} className="text-white" />
          </div>
          <div>
            <Logo size="small" variant="default" />
            <p className="text-[10px] text-blue-400 mt-0.5 font-medium tracking-wider uppercase">Gestão TMS</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-3 space-y-5 overflow-y-auto">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest px-3 mb-1.5">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map(({ href, label, icon: Icon }) => {
                const isActive =
                  href === "/dashboard"
                    ? pathname === "/dashboard"
                    : pathname.startsWith(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    className={cn(
                      "group flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all",
                      isActive
                        ? "bg-blue-600 text-white shadow-md shadow-blue-300/40"
                        : "text-blue-800 hover:bg-blue-100 hover:text-blue-900"
                    )}
                  >
                    <Icon
                      size={16}
                      className={cn(
                        "flex-shrink-0",
                        isActive
                          ? "text-white"
                          : "text-blue-400 group-hover:text-blue-600"
                      )}
                    />
                    <span className="flex-1 truncate">{label}</span>
                    {isActive && (
                      <ChevronRight size={12} className="text-blue-300 flex-shrink-0" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-blue-100 bg-blue-100/50 flex items-center gap-2.5">
        <div className="w-7 h-7 bg-blue-200 rounded-full flex items-center justify-center flex-shrink-0">
          <span className="text-[10px] font-bold text-blue-700">AD</span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-blue-900 truncate">Admin Cubbo</p>
          <p className="text-[10px] text-blue-400">v1.0.0</p>
        </div>
      </div>
    </aside>
  );
}
