import { useEffect, useState } from "react";
import { StatusBar } from "@/components/StatusBar";
import { AxisMonitor } from "@/components/AxisMonitor";
import { RealtimeChart } from "@/components/RealtimeChart";
import { io, Socket } from "socket.io-client";

interface MachineData {
  timestamp: string;
  Cod_Maq: string;
  X_Temp: number;
  X_Torque: number;
  X_Corrente: number;
  Y_Temp: number;
  Y_Torque: number;
  Y_Corrente: number;
  Z_Temp: number;
  Z_Torque: number;
  Z_Corrente: number;
  Drive_Temp: number;
  Drive_Torque: number;
  Drive_Corrente: number;
  Pressao: number;
  VibrRMS: number;
  Cod_Alarme: number;
}

const Index = () => {
  const [selectedMachine, setSelectedMachine] = useState<string>("MT10");
  const [selectedMetric, setSelectedMetric] = useState<"temperatura" | "torque" | "corrente">("temperatura");
  const [socket, setSocket] = useState<Socket | null>(null);
  const [currentData, setCurrentData] = useState<MachineData[]>([{
    timestamp: new Date().toLocaleString(),
    Cod_Maq: "MT10",
    X_Temp: 45.2,
    X_Torque: 52.8,
    X_Corrente: 4.5,
    Y_Temp: 48.1,
    Y_Torque: 58.3,
    Y_Corrente: 5.2,
    Z_Temp: 43.7,
    Z_Torque: 49.5,
    Z_Corrente: 4.8,
    Drive_Temp: 55.3,
    Drive_Torque: 65.4,
    Drive_Corrente: 6.7,
    Pressao: 6.5,
    VibrRMS: 0.12,
    Cod_Alarme: 0,
  }]);

  const [chartData, setChartData] = useState<Array<{
    timestamp: string;
    x_value: number;
    y_value: number;
    z_value: number;
    drive_value: number;
    alarm: number;
  }>>([]);

  const handleMachineChange = (machine: string) => {
    
    setSelectedMachine(machine);
    setChartData([]);
  };

  const handleMetricChange = (metric: "temperatura" | "torque" | "corrente") => {
    setSelectedMetric(metric);
    setChartData([]);
  };

  const getMetricValue = (data: MachineData, axis: "X" | "Y" | "Z" | "Drive", metric: "temperatura" | "torque" | "corrente") => {
    const prefix = axis;
    switch (metric) {
      case "temperatura":
        let tempData = data[`${prefix}_Temp` as keyof MachineData] as number;
        return tempData;
      case "torque":
        return data[`${prefix}_Torque` as keyof MachineData] as number;
      case "corrente":
        return data[`${prefix}_Corrente` as keyof MachineData] as number;
    }
  };

  useEffect(() => {
    // Use environment variable or fallback to relative URL for production
    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000';
    const newSocket = io(socketUrl);
    
    newSocket.on('connect', () => {
      console.log('Connected to WebSocket');
      newSocket.emit('subscribe', { Cod_Maq: selectedMachine });
    });

    newSocket.on('metrics:new', (data: MachineData[]) => {
      if (data && data.length > 0) {
        console.log('Received metrics:', data.length, 'points');
        setCurrentData(prevData => {
          const combinedData = [...prevData, ...data];
          return combinedData.slice(-1000); // Keep last 1000 records
        });
        
        setChartData(prevChart => {
          const newChartData = data.map(d => ({
            timestamp: d.timestamp,
            x_value: getMetricValue(d, "X", selectedMetric),
            y_value: getMetricValue(d, "Y", selectedMetric),
            z_value: getMetricValue(d, "Z", selectedMetric),
            drive_value: getMetricValue(d, "Drive", selectedMetric),
            alarm: d.Cod_Alarme,
          }));
          return [...prevChart, ...newChartData].slice(-100); // Keep last 100 for chart
        });
      }
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from WebSocket');
    });

    newSocket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error);
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, [selectedMetric]);

  useEffect(() => {
    if (socket && socket.connected) {
      console.log(`Subscribing to machine: ${selectedMachine}`);
      socket.emit('subscribe', { Cod_Maq: selectedMachine });
      setCurrentData([{
        timestamp: new Date().toLocaleString(),
        Cod_Maq: selectedMachine,
        X_Temp: 0,
        X_Torque: 0,
        X_Corrente: 0,
        Y_Temp: 0,
        Y_Torque: 0,
        Y_Corrente: 0,
        Z_Temp: 0,
        Z_Torque: 0,
        Z_Corrente: 0,
        Drive_Temp: 0,
        Drive_Torque: 0,
        Drive_Corrente: 0,
        Pressao: 0,
        VibrRMS: 0,
        Cod_Alarme: 0,
      }]); // Reset with placeholder
      setChartData([]); // Reset chart data
    }
  }, [selectedMachine, socket]);

  return (
    <div className="min-h-screen bg-background">
      <div className="fixed inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 pointer-events-none" />
      
      <div className="relative">
        {/* Header */}
        <header className="border-b border-border/50 bg-card/30 backdrop-blur-md sticky top-0 z-10">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
                  Dashboard Industrial
                </h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Monitoramento em Tempo Real
                </p>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10 border border-primary/30">
                <div className="h-3 w-3 rounded-full bg-primary animate-pulse-glow" />
                <span className="text-sm font-medium text-primary uppercase tracking-wider">
                  LIVE
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Main content */}
        <main className="container mx-auto px-4 py-6 space-y-6">
          {/* Status overview */}
          <div className="animate-slide-up">
            <StatusBar
              machineCode={currentData[currentData.length - 1]?.Cod_Maq}
              pressao={currentData[currentData.length - 1]?.Pressao}
              vibracao={currentData[currentData.length - 1]?.VibrRMS}
              alarmCode={currentData[currentData.length - 1]?.Cod_Alarme}
              onMachineChange={handleMachineChange}
              selectedMetric={selectedMetric}
              onMetricChange={handleMetricChange}
            />
          </div>

          {/* Axes monitoring */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-6">
              <AxisMonitor
                axis="X"
                data={{
                  temp: currentData[currentData.length - 1]?.X_Temp,
                  torque: currentData[currentData.length - 1]?.X_Torque,
                  corrente: currentData[currentData.length - 1]?.X_Corrente,
                }}
              />
              <AxisMonitor
                axis="Y"
                data={{
                  temp: currentData[currentData.length - 1]?.Y_Temp,
                  torque: currentData[currentData.length - 1]?.Y_Torque,
                  corrente: currentData[currentData.length - 1]?.Y_Corrente,
                }}
              />
            </div>

            <div className="space-y-6">
              <AxisMonitor
                axis="Z"
                data={{
                  temp: currentData[currentData.length - 1]?.Z_Temp,
                  torque: currentData[currentData.length - 1]?.Z_Torque,
                  corrente: currentData[currentData.length - 1]?.Z_Corrente,
                }}
              />
              <AxisMonitor
                axis="Drive"
                data={{
                  temp: currentData[currentData.length - 1]?.Drive_Temp,
                  torque: currentData[currentData.length - 1]?.Drive_Torque,
                  corrente: currentData[currentData.length - 1]?.Drive_Corrente,
                }}
              />
            </div>
          </div>

          {/* Real-time chart */}
          <RealtimeChart
            title={`${selectedMetric === "temperatura" ? "Temperaturas" : selectedMetric === "torque" ? "Torques" : "Correntes"} - Histórico`}
            data={chartData}
            metric={selectedMetric}
          />
        </main>
      </div>
    </div>
  );
};

export default Index;
