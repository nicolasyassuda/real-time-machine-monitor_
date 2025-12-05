import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: number;
  unit: string;
  icon: LucideIcon;
  status?: "normal" | "warning" | "critical";
  trend?: number;
}

export const MetricCard = ({ title, value, unit, icon: Icon, status = "normal", trend }: MetricCardProps) => {
  const statusColors = {
    normal: "border-primary/30 shadow-[0_0_15px_hsl(var(--primary)/0.15)]",
    warning: "border-warning/30 shadow-[0_0_15px_hsl(var(--warning)/0.15)]",
    critical: "border-destructive/30 shadow-[0_0_15px_hsl(var(--destructive)/0.15)]",
  };

  const statusIndicators = {
    normal: "bg-success",
    warning: "bg-warning",
    critical: "bg-destructive",
  };

  return (
    <Card className={cn(
      "relative overflow-hidden border-2 bg-card/50 backdrop-blur-sm transition-all duration-300 hover:scale-[1.02]",
      statusColors[status]
    )}>
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
      
      <div className="relative p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={cn(
              "p-2 rounded-lg bg-secondary/50",
              status === "warning" && "bg-warning/10",
              status === "critical" && "bg-destructive/10"
            )}>
              <Icon className="h-4 w-4 text-primary" />
            </div>
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              {title}
            </span>
          </div>
          <div className={cn(
            "h-2 w-2 rounded-full animate-pulse-glow",
            statusIndicators[status]
          )} />
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold font-mono tabular-nums text-foreground">
            {value?.toFixed(1)}
          </span>
          <span className="text-sm font-medium text-muted-foreground">
            {unit}
          </span>
        </div>

        {trend !== undefined && (
          <div className="flex items-center gap-1 text-xs">
            <span className={cn(
              "font-medium",
              trend > 0 ? "text-success" : trend < 0 ? "text-destructive" : "text-muted-foreground"
            )}>
              {trend > 0 ? "↑" : trend < 0 ? "↓" : "→"} {Math.abs(trend)?.toFixed(1)}%
            </span>
            <span className="text-muted-foreground">vs anterior</span>
          </div>
        )}
      </div>
    </Card>
  );
};
