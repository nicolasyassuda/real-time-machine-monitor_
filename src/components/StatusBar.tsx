import { Card } from "@/components/ui/card";
import { Activity, AlertCircle, CheckCircle2, Gauge } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface StatusBarProps {
  machineCode: string;
  pressao: number;
  vibracao: number;
  alarmCode: number;
  onMachineChange: (machine: string) => void;
  selectedMetric: "temperatura" | "torque" | "corrente";
  onMetricChange: (metric: "temperatura" | "torque" | "corrente") => void;
}

export const StatusBar = ({ machineCode, pressao, vibracao, alarmCode, onMachineChange, selectedMetric, onMetricChange }: StatusBarProps) => {
  const hasAlarm = alarmCode > 0;
  const statusText = hasAlarm ? "ALARME ATIVO" : "OPERACIONAL";
  const StatusIcon = hasAlarm ? AlertCircle : CheckCircle2;

  return (
    <Card className={cn(
      "border-2 backdrop-blur-sm transition-all duration-300",
      hasAlarm 
        ? "border-destructive/30 bg-destructive/5 shadow-[0_0_20px_hsl(var(--destructive)/0.2)]" 
        : "border-success/30 bg-success/5 shadow-[0_0_20px_hsl(var(--success)/0.15)]"
    )}>
      <div className="p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
            <div className="flex items-center gap-4">
              <div className={cn(
                "p-3 rounded-lg",
                hasAlarm ? "bg-destructive/10" : "bg-success/10"
              )}>
                <StatusIcon className={cn(
                  "h-6 w-6",
                  hasAlarm ? "text-destructive" : "text-success"
                )} />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs text-muted-foreground uppercase tracking-wider">
                    Máquina
                  </span>
                  <div className={cn(
                    "h-2 w-2 rounded-full animate-pulse-glow",
                    hasAlarm ? "bg-destructive" : "bg-success"
                  )} />
                </div>
                <Select value={machineCode} onValueChange={onMachineChange}>
                  <SelectTrigger className="w-[180px] h-12 border-2 border-primary/30 bg-card/80 font-mono text-xl font-bold hover:border-primary/50 transition-colors">
                    <SelectValue placeholder="Selecione..." />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-2 border-primary/30 z-50">
                    <SelectItem value="MT10" className="font-mono text-lg font-bold cursor-pointer hover:bg-primary/10">
                      MT10
                    </SelectItem>
                    <SelectItem value="TR10" className="font-mono text-lg font-bold cursor-pointer hover:bg-primary/10">
                      TR10
                    </SelectItem>
                    <SelectItem value="CU10" className="font-mono text-lg font-bold cursor-pointer hover:bg-primary/10">
                      CU10
                    </SelectItem>
                  </SelectContent>
                </Select>
                <p className={cn(
                  "text-sm font-medium mt-2",
                  hasAlarm ? "text-destructive" : "text-success"
                )}>
                  {statusText}
                  {hasAlarm && ` - Código: ${alarmCode}`}
                </p>
              </div>
            </div>

            <div className="border-l border-border/50 pl-4 sm:pl-6">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs text-muted-foreground uppercase tracking-wider">
                  Visualizar
                </span>
              </div>
              <Select value={selectedMetric} onValueChange={onMetricChange}>
                <SelectTrigger className="w-[180px] h-12 border-2 border-accent/30 bg-card/80 font-medium hover:border-accent/50 transition-colors">
                  <SelectValue placeholder="Selecione métrica..." />
                </SelectTrigger>
                <SelectContent className="bg-card border-2 border-accent/30 z-50">
                  <SelectItem value="temperatura" className="font-medium cursor-pointer hover:bg-accent/10">
                    🌡️ Temperatura
                  </SelectItem>
                  <SelectItem value="torque" className="font-medium cursor-pointer hover:bg-accent/10">
                    ⚙️ Torque
                  </SelectItem>
                  <SelectItem value="corrente" className="font-medium cursor-pointer hover:bg-accent/10">
                    ⚡ Corrente
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 border border-border/50">
              <Gauge className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Pressão</p>
                <p className="text-lg font-bold font-mono text-foreground">
                  {pressao?.toFixed(1)} <span className="text-xs text-muted-foreground">bar</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 border border-border/50">
              <Activity className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Vibração</p>
                <p className="text-lg font-bold font-mono text-foreground">
                  {vibracao?.toFixed(2)} <span className="text-xs text-muted-foreground">RMS</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};
