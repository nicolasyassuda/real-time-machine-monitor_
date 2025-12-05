import express from 'express';
import http from 'http';
import { Server as IoServer } from 'socket.io';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const PORT = Number(process.env.PORT ?? 3000);
const POLL_INTERVAL_MS = Number(process.env.POLL_INTERVAL_MS ?? 2000);
const CORS_ORIGIN = process.env.CORS_ORIGIN ?? '*';
const DB_HOST = process.env.DB_HOST;
const DB_USER = process.env.DB_USER;
const DB_PASS = process.env.DB_PASS;
const DB_NAME = process.env.DB_NAME;
if (!process.env.DB_HOST || !process.env.DB_USER || !process.env.DB_NAME) {
  console.warn('Warning: some DB env vars are missing. Check .env');
}

/** MySQL pool */
const pool = mysql.createPool({
  host: DB_HOST ?? 'localhost',
  user: DB_USER ?? 'root',
  password: DB_PASS ?? '',
  database: DB_NAME ?? 'dashboard_db',
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT ?? 10),
});

/** Typed row interface matching the SQL used below */
interface MetricRow {
  timestamp: string;
  cod_maq: string;
  x_temp: number;
  x_torque: number;
  x_corrente: number;
  y_temp: number;
  y_torque: number;
  y_corrente: number;
  z_temp: number;
  z_torque: number;
  z_corrente: number;
  drive_temp: number;
  drive_torque: number;
  drive_corrente: number;
  pressao: number;
  vibr_rms: number;
  cod_alarme: number;
}
// `timestamp`	Cod_Maq	X_Temp	X_Torque	X_Corrente	Y_Temp	Y_Torque	Y_Corrente	Z_Temp	Z_Torque	Z_Corrente	Drive_Temp	Drive_Torque	Drive_Corrente	Pressao	VibrRMS	Cod_Alarme

async function fetchNewMetrics(Cod_Maq: string): Promise<MetricRow[]> {
  const sql = `
  SELECT *
    FROM (
        SELECT *
        FROM process_data
        WHERE Cod_Maq = ?
        ORDER BY timestamp DESC
        LIMIT 100
    ) AS ultimos
  ORDER BY timestamp ASC;
  `;
  const [rows] = await pool.query(sql, [Cod_Maq]);
  return (rows as any) as MetricRow[];
}

/** App + HTTP server + Socket.IO */
const app = express();
const server = http.createServer(app);
const io = new IoServer(server, {
  cors: {
    origin: CORS_ORIGIN,
    methods: ['GET', 'POST'],
  },
});

app.get('/health', (_req: any, res: { json: (arg0: { ok: boolean; }) => any; }) => res.json({ ok: true }));

io.on('connection', (socket) => {
  console.log(`client connected: ${socket.id}`);
  
  // Listen for Cod_Maq from client
  socket.on('subscribe', (data: { Cod_Maq: string }) => {
    const { Cod_Maq } = data;
    console.log(`Client ${socket.id} subscribed to machine: ${Cod_Maq}`);
    
    // Store Cod_Maq for this socket
    (socket as any).Cod_Maq = Cod_Maq;
    
    // Join a room for this machine
    socket.join(`machine:${Cod_Maq}`);
  });
  
  socket.on('disconnect', (reason) => {
    console.log(`client disconnected: ${socket.id} (${reason})`);
  });
});

let pollTimer: NodeJS.Timeout | null = null;
let isPolling = false;

async function pollForChanges() {
  if (isPolling) return;
  isPolling = true;
  try {
    // Get all unique machines from connected sockets
    const machines = new Set<string>();
    const sockets = await io.fetchSockets();
    sockets.forEach(socket => {
      const codMaq = (socket as any).Cod_Maq;
      if (codMaq) machines.add(codMaq);
    });
    
    // Poll for each machine and emit to respective rooms
    for (const Cod_Maq of machines) {
      const newRows = await fetchNewMetrics(Cod_Maq);
      console.log(newRows[newRows.length - 1]);
      if (newRows.length > 0) {
        io.to(`machine:${Cod_Maq}`).emit('metrics:new', newRows);
        console.log(`emitted ${newRows.length} metrics for machine ${Cod_Maq}`);
      }
    }
  } catch (err) {
    console.error('pollForChanges error:', err);
  } finally {
    isPolling = false;
  }
}

function startPolling() {
  if (pollTimer) return;
  pollTimer = setInterval(pollForChanges, POLL_INTERVAL_MS);
  console.log(`Started polling every ${POLL_INTERVAL_MS}ms`);
}

function stopPolling() {
  if (!pollTimer) return;
  clearInterval(pollTimer);
  pollTimer = null;
  console.log('Stopped polling');
}

server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
  startPolling();
});

let isShuttingDown = false;

async function shutdown(signal?: string) {
  if (isShuttingDown) {
    console.log('Shutdown already in progress...');
    return;
  }
  isShuttingDown = true;
  
  console.log(`Received ${signal ?? 'shutdown'}, closing...`);
  stopPolling();
  
  try {
    await pool.end();
    console.log('DB pool closed');
  } catch (err) {
    console.warn('Error closing DB pool:', err instanceof Error ? err.message : err);
  }
  
  server.close((err) => {
    if (err) {
      console.error('Error closing server', err);
      process.exit(1);
    }
    console.log('Server closed');
    process.exit(0);
  });
  
  // Force exit after 5 seconds if graceful shutdown fails
  setTimeout(() => {
    console.error('Forced shutdown after timeout');
    process.exit(1);
  }, 5000);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));