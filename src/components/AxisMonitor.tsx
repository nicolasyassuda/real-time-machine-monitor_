import { MetricCard } from "./MetricCard";
import { Thermometer, Gauge, Zap } from "lucide-react";

interface AxisData {
  temp: number;
  torque: number;
  corrente: number;
}

interface AxisMonitorProps {
  axis: string;
  data: AxisData;
}

export const AxisMonitor = ({ axis, data }: AxisMonitorProps) => {
  const getStatus = (value: number, type: "temp" | "torque" | "corrente") => {
    const thresholds = {
      temp: { warning: 60, critical: 80 },
      torque: { warning: 70, critical: 90 },
      corrente: { warning: 8, critical: 10 },
    };

    if (value >= thresholds[type].critical) return "critical";
    if (value >= thresholds[type].warning) return "warning";
    return "normal";
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-4">
        <div className="h-1 w-1 rounded-full bg-primary animate-pulse-glow" />
        <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">
          {axis==="Drive" ? "Drive" : `Eixo ${axis}`}
        </h3>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <MetricCard
          title="Temperatura"
          value={data.temp}
          unit="°C"
          icon={Thermometer}
          status={getStatus(data.temp, "temp")}
        />
        <MetricCard
          title="Torque"
          value={data.torque}
          unit="Nm"
          icon={Gauge}
          status={getStatus(data.torque, "torque")}
        />
        <MetricCard
          title="Corrente"
          value={data.corrente}
          unit="A"
          icon={Zap}
          status={getStatus(data.corrente, "corrente")}
        />
      </div>
    </div>
  );
};
