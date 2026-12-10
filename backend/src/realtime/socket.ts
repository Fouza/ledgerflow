import { Server as HttpServer } from "http";
import { Server } from "socket.io";
import { config } from "../config/env";
import { verifyToken } from "../services/authService";

export function setupSocket(httpServer: HttpServer): Server {
  const io = new Server(httpServer, {
    cors: { origin: config.corsOrigin, methods: ["GET", "POST"] },
  });

  io.use((socket, next) => {
    const payload = verifyToken(socket.handshake.auth?.token);
    if (!payload) {
      next(new Error("Unauthorized"));
      return;
    }
    socket.data.userId = payload.userId;
    next();
  });

  io.on("connection", (socket) => {
    socket.join(`user:${socket.data.userId}`);
  });

  return io;
}
