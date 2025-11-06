import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { customAlphabet } from "nanoid";
import os from "os";

// ===== Estado en memoria =====
const rooms = new Map(); // code -> room
const genCode = customAlphabet("ABCDEFGHJKLMNPQRSTUVWXYZ23456789", 5);

function roomSnapshot(room) {
  return {
    started: room.started,
    config: room.config,
    players: Array.from(room.players.entries()).map(([id, p]) => ({ id, name: p.name })),
  };
}

// ===== App / Sockets =====
const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: "*" } });

// archivos estáticos
app.use(express.static("public"));

io.on("connection", (socket) => {
  socket.on("host:create_room", (_ = {}, cb) => {
    const code = genCode();
    rooms.set(code, {
      hostId: socket.id,
      players: new Map(),
      started: false,
      config: { asesinos: 1, sherif: 1, doctor: 1, stripper: 0, cupido: 0, carnicero: 0 },
      assignments: new Map(),
    });
    socket.join(code);
    cb?.({ ok: true, code });
  });
});

// ===== Arrancar server =====
const PORT = process.env.PORT || 3000;
const HOST = "0.0.0.0"; // acepta conexiones desde la red local

httpServer.listen(PORT, HOST, () => {
  // detectar IPs locales para que las uses en el celular
  const nets = os.networkInterfaces();
  const locals = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === "IPv4" && !net.internal) locals.push(net.address);
    }
  }
  console.log(`[server] escuchando en:`);
  console.log(`  • http://localhost:${PORT}`);
  locals.forEach((ip) => console.log(`  • http://${ip}:${PORT}  ← usa esta en el celular`));
});
