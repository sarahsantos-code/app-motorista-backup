"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  UserCheck,
  Route,
  FileText,
  DollarSign,
  AlertTriangle,
  FolderOpen,
  Truck,
  BookOpen,
  UserPlus,
  MessageSquare,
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
      { href: "/dashboard/gestao-entregas", label: "Gestão de Entregas", icon: Truck },
      { href: "/dashboard/pedidos", label: "Pedidos", icon: Package },
      { href: "/dashboard/motoristas", label: "Motoristas", icon: UserCheck },
      { href: "/dashboard/roteirizacao", label: "Roteirização", icon: Route },
      { href: "/dashboard/romaneio", label: "Romaneio PDF", icon: FileText },
    ],
  },
  {
    label: "Controle",
    items: [
      { href: "/dashboard/financeiro", label: "Financeiro / NF", icon: DollarSign },
      { href: "/dashboard/sla", label: "Torre de Controle SLA", icon: AlertTriangle },
      { href: "/dashboard/torre", label: "Torre de Suporte", icon: MessageSquare },
    ],
  },
  {
    label: "Cadastros",
    items: [
      { href: "/dashboard/pre-cadastros", label: "Pré-cadastros", icon: UserPlus },
      { href: "/dashboard/treinamentos", label: "Treinamentos", icon: BookOpen },
      { href: "/dashboard/documentos", label: "Documentos", icon: FolderOpen },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 min-h-screen bg-gray-950 text-white flex flex-col border-r border-gray-800/60">
      {/* Brand */}
      <div className="px-5 py-5 border-b border-gray-800/60">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-900/50">
            <Truck size={16} className="text-white" />
          </div>
          <div>
            <Logo size="small" variant="white" />
            <p className="text-[10px] text-gray-500 mt-0.5 font-medium tracking-wider uppercase">Gestão TMS</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-3 space-y-5 overflow-y-auto">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest px-3 mb-1.5">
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
                        ? "bg-blue-600 text-white shadow-md shadow-blue-900/40"
                        : "text-gray-400 hover:bg-gray-800/70 hover:text-gray-100"
                    )}
                  >
                    <Icon size={16} className={cn("flex-shrink-0", isActive ? "text-white" : "text-gray-500 group-hover:text-gray-300")} />
                    <span className="flex-1 truncate">{label}</span>
                    {isActive && <ChevronRight size={12} className="text-blue-300 flex-shrink-0" />}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-gray-800/60 flex items-center gap-2.5">
        <div className="w-7 h-7 bg-gray-700 rounded-full flex items-center justify-center flex-shrink-0">
          <span className="text-[10px] font-bold text-gray-300">AD</span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-gray-300 truncate">Admin Cubbo</p>
          <p className="text-[10px] text-gray-600">v1.0.0</p>
        </div>
      </div>
    </aside>
  );
}
