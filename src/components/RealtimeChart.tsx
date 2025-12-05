import { Card } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceDot } from "recharts";

interface ChartData {
  timestamp: string;
  x_value: number;
  y_value: number;
  z_value: number;
  drive_value?: number;
  alarm?: number;
}

interface RealtimeChartProps {
  data: ChartData[];
  title: string;
  metric: "temperatura" | "torque" | "corrente";
}

export const RealtimeChart = ({ data, title, metric }: RealtimeChartProps) => {
  const getUnit = () => {
    switch (metric) {
      case "temperatura": return "°C";
      case "torque": return "Nm";
      case "corrente": return "A";
    }
  };

  const getMetricIcon = () => {
    switch (metric) {
      case "temperatura": return "🌡️";
      case "torque": return "⚙️";
      case "corrente": return "⚡";
    }
  };

  const alarmPoints = data.filter(d => d.alarm && d.alarm !== 0);
  return (
    <Card className="border-2 border-primary/20 bg-card/50 backdrop-blur-sm shadow-[0_0_20px_hsl(var(--primary)/0.1)]">
      <div className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{getMetricIcon()}</span>
            <h3 className="text-lg font-semibold text-foreground uppercase tracking-wide">
              {title} <span className="text-muted-foreground text-sm">({getUnit()})</span>
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-primary animate-pulse-glow" />
            <span className="text-xs text-muted-foreground">LIVE</span>
          </div>
        </div>

        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="colorX" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorY" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorZ" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--chart-3))" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="hsl(var(--chart-3))" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid 
                strokeDasharray="3 3" 
                stroke="hsl(var(--border))" 
                opacity={0.3}
              />
              <XAxis 
                dataKey="timestamp" 
                stroke="hsl(var(--muted-foreground))"
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  color: 'hsl(var(--foreground))',
                }}
              />
              <Legend 
                wrapperStyle={{ color: 'hsl(var(--foreground))' }}
              />
              <Line 
                type="monotone" 
                dataKey="x_value" 
                stroke="hsl(var(--chart-1))" 
                strokeWidth={2}
                dot={false}
                name="Eixo X"
              />
              <Line 
                type="monotone" 
                dataKey="y_value" 
                stroke="hsl(var(--chart-2))" 
                strokeWidth={2}
                dot={false}
                name="Eixo Y"
              />
              <Line 
                type="monotone" 
                dataKey="z_value" 
                stroke="hsl(var(--chart-3))" 
                strokeWidth={2}
                dot={false}
                name="Eixo Z"
              />
              <Line 
                type="monotone" 
                dataKey="drive_value" 
                stroke="hsl(var(--chart-4))" 
                strokeWidth={2}
                dot={false}
                name="Drive"
              />
              
              {alarmPoints.map((point, index) => (
                <ReferenceDot
                  key={`alarm-x-${index}`}
                  x={point.timestamp}
                  y={point.x_value}
                  r={6}
                  fill="#ef4444"
                  stroke="#fff"
                  strokeWidth={2}
                />
              ))}
              {alarmPoints.map((point, index) => (
                <ReferenceDot
                  key={`alarm-y-${index}`}
                  x={point.timestamp}
                  y={point.y_value}
                  r={6}
                  fill="#ef4444"
                  stroke="#fff"
                  strokeWidth={2}
                />
              ))}
              {alarmPoints.map((point, index) => (
                <ReferenceDot
                  key={`alarm-z-${index}`}
                  x={point.timestamp}
                  y={point.z_value}
                  r={6}
                  fill="#ef4444"
                  stroke="#fff"
                  strokeWidth={2}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Card>
  );
};
