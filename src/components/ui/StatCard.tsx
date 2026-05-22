import { cn } from "@/lib/utils";
import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: { value: number; positive: boolean };
  color?: "blue" | "green" | "yellow" | "red" | "purple";
}

const colorMap = {
  blue:   { icon: "bg-blue-50 text-blue-600",   bar: "bg-blue-500",   glow: "shadow-blue-100" },
  green:  { icon: "bg-green-50 text-green-600",  bar: "bg-green-500",  glow: "shadow-green-100" },
  yellow: { icon: "bg-amber-50 text-amber-600",  bar: "bg-amber-400",  glow: "shadow-amber-100" },
  red:    { icon: "bg-red-50 text-red-600",      bar: "bg-red-500",    glow: "shadow-red-100" },
  purple: { icon: "bg-purple-50 text-purple-600", bar: "bg-purple-500", glow: "shadow-purple-100" },
};

export function StatCard({ title, value, subtitle, icon: Icon, trend, color = "blue" }: StatCardProps) {
  const c = colorMap[color];
  return (
    <div className={cn(
      "bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow p-5 relative overflow-hidden",
      c.glow
    )}>
      {/* Subtle top accent bar */}
      <div className={cn("absolute top-0 left-0 right-0 h-0.5", c.bar)} />

      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{title}</p>
          <p className="text-2xl font-black text-gray-900 mt-1.5 leading-none">{value}</p>
          {subtitle && <p className="text-xs text-gray-400 mt-1.5">{subtitle}</p>}
          {trend && (
            <div className={cn(
              "flex items-center gap-1 mt-2 text-xs font-semibold",
              trend.positive ? "text-green-600" : "text-red-500"
            )}>
              {trend.positive
                ? <TrendingUp size={12} />
                : <TrendingDown size={12} />
              }
              {trend.positive ? "+" : "-"}{Math.abs(trend.value)}% vs mês anterior
            </div>
          )}
        </div>
        <div className={cn("p-2.5 rounded-xl flex-shrink-0 ml-3", c.icon)}>
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}
