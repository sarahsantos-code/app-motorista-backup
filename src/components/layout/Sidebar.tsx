"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  UserCheck,
  FileText,
  DollarSign,
  BookOpen,
  UserPlus,
  ChevronRight,
  Headphones,
  MapPin,
  ChevronDown,
  Truck,
} from "lucide-react";
import { useState } from "react";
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
      { href: "/dashboard/pedidos", label: "Consulta de Pedidos", icon: Package },
      { href: "/dashboard/motoristas", label: "Rotas & Rastreamento", icon: UserCheck },
      { href: "/dashboard/romaneio", label: "Romaneio / CT-e", icon: FileText },
      { href: "/dashboard/first-mile", label: "First Mile", icon: Truck },
    ],
  },
  {
    label: "Controle",
    items: [
      { href: "/dashboard/financeiro", label: "Financeiro", icon: DollarSign },
      { href: "/dashboard/suporte", label: "Suporte - Tower Control", icon: Headphones },
    ],
  },
  {
    label: "Cadastros",
    items: [
      { href: "/dashboard/pre-cadastros", label: "Cadastro de Entregadores", icon: UserPlus },
      { href: "/dashboard/treinamentos", label: "Treinamentos", icon: BookOpen },
    ],
  },
];

const UNITS = ["Porto Alegre", "Caxias", "Litoral"];

export default function Sidebar() {
  const pathname = usePathname();
  const [selectedUnit, setSelectedUnit] = useState("Porto Alegre");
  const [unitDropdownOpen, setUnitDropdownOpen] = useState(false);

  return (
    <aside className="w-60 min-h-screen bg-white text-gray-800 flex flex-col border-r border-gray-200">
      {/* Brand */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-800 px-5 py-5 flex-shrink-0">
        <div className="flex flex-col items-center gap-2">
          <Logo size="medium" variant="white" />
          <div className="flex items-center gap-2 mt-0.5">
            <div className="h-px w-8 bg-blue-300/50" />
            <p className="text-[9px] text-blue-200/90 font-bold tracking-[0.18em] uppercase">Gestão TMS</p>
            <div className="h-px w-8 bg-blue-300/50" />
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 px-2.5 space-y-4 overflow-y-auto">
        {/* Unit Selector */}
        <div className="relative">
          <button
            onClick={() => setUnitDropdownOpen((prev) => !prev)}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 transition-all"
          >
            <MapPin size={13} className="flex-shrink-0 text-gray-400" />
            <span className="flex-1 truncate text-left">{selectedUnit}</span>
            <ChevronDown
              size={12}
              className={cn(
                "flex-shrink-0 text-gray-400 transition-transform",
                unitDropdownOpen && "rotate-180"
              )}
            />
          </button>
          {unitDropdownOpen && (
            <div className="absolute left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-md z-10 overflow-hidden">
              {UNITS.map((unit) => (
                <button
                  key={unit}
                  onClick={() => {
                    setSelectedUnit(unit);
                    setUnitDropdownOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center gap-2 px-2.5 py-1.5 text-[12px] font-medium transition-all text-left",
                    selectedUnit === unit
                      ? "bg-blue-50 text-blue-700"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  )}
                >
                  <MapPin
                    size={12}
                    className={cn(
                      "flex-shrink-0",
                      selectedUnit === unit ? "text-blue-500" : "text-gray-400"
                    )}
                  />
                  {unit}
                </button>
              ))}
            </div>
          )}
        </div>

        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest px-2.5 mb-1">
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
                      "group flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[13px] font-medium transition-all",
                      isActive
                        ? "bg-blue-600 text-white shadow-sm"
                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                    )}
                  >
                    <Icon
                      size={14}
                      className={cn(
                        "flex-shrink-0",
                        isActive
                          ? "text-white"
                          : "text-gray-400 group-hover:text-blue-600"
                      )}
                    />
                    <span className="flex-1 truncate">{label}</span>
                    {isActive && (
                      <ChevronRight size={11} className="text-blue-300 flex-shrink-0" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-3.5 py-3 border-t border-gray-200 flex items-center gap-2 flex-shrink-0">
        <div className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
          <span className="text-[10px] font-bold text-blue-700">AD</span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-semibold text-gray-800 truncate">Admin Cubbo</p>
          <p className="text-[10px] text-gray-400">v1.0.0</p>
        </div>
      </div>
    </aside>
  );
}
