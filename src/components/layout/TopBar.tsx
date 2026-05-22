"use client";

import { usePathname } from "next/navigation";
import { Bell, Search, Settings, ChevronRight } from "lucide-react";

const ROUTE_LABELS: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/dashboard/gestao-entregas": "Gestão de Entregas",
  "/dashboard/pedidos": "Pedidos",
  "/dashboard/motoristas": "Motoristas",
  "/dashboard/roteirizacao": "Roteirização",
  "/dashboard/romaneio": "Romaneio PDF",
  "/dashboard/financeiro": "Financeiro / NF",
  "/dashboard/sla": "Torre de Controle SLA",
  "/dashboard/torre": "Torre de Suporte",
  "/dashboard/pre-cadastros": "Pré-cadastros",
  "/dashboard/treinamentos": "Treinamentos",
  "/dashboard/documentos": "Documentos",
};

export default function TopBar() {
  const pathname = usePathname();
  const pageLabel = ROUTE_LABELS[pathname] ?? "Dashboard";
  const today = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
  const todayCapitalized = today.charAt(0).toUpperCase() + today.slice(1);

  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center px-6 gap-4 flex-shrink-0 shadow-sm">
      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 text-sm flex-1">
        <span className="text-gray-400">Cubbo TMS</span>
        <ChevronRight size={14} className="text-gray-300" />
        <span className="font-semibold text-gray-800">{pageLabel}</span>
      </div>

      {/* Date */}
      <p className="text-xs text-gray-400 hidden md:block">{todayCapitalized}</p>

      {/* Actions */}
      <div className="flex items-center gap-1">
        <button className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
          <Search size={16} />
        </button>
        <button className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors relative">
          <Bell size={16} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
        </button>
        <button className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
          <Settings size={16} />
        </button>

        <div className="ml-2 flex items-center gap-2 border-l border-gray-200 pl-3">
          <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center">
            <span className="text-[10px] font-bold text-white">AD</span>
          </div>
          <span className="text-xs font-semibold text-gray-700 hidden sm:block">Admin</span>
        </div>
      </div>
    </header>
  );
}
