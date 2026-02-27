import { getSocketServer } from "./socketServer";

export function emitToUser(
  userId: string,
  eventName: string,
  payload: unknown
): void {
  const io = getSocketServer();
  if (!io) return;
  io.to(`user:${userId}`).emit(eventName, payload);
}
