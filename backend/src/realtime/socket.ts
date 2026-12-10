import { Server as HttpServer } from "http";
import { Server } from "socket.io";

const FAKE_VALID_TOKENS: Record<string, string> = {
  "bearer-fake-token": "user-1",
  "fake-token-1": "user-1",
  "fake-token-2": "user-2",
};

export function setupSocket(httpServer: HttpServer): Server {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CORS_ORIGIN ?? "http://localhost:5173",
      methods: ["GET", "POST"],
    },
  });

  io.use((socket, next) => {
    const token =
      (socket.handshake.auth?.token as string) ||
      (socket.handshake.headers?.authorization as string)?.replace(/^Bearer\s+/i, "")?.trim();
    const userId = token ? FAKE_VALID_TOKENS[token] : null;
    if (!userId) {
      return next(new Error("Unauthorized"));
    }
    (socket as unknown as { userId: string }).userId = userId;
    next();
  });

  io.on("connection", (socket) => {
    const userId = (socket as unknown as { userId: string }).userId;
    socket.join(`user:${userId}`);
    socket.emit("test-event", { message: "Connected to room", userId });
  });

  return io;
}
