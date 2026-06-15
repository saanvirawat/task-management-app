import type { Server } from 'socket.io';

let io: Server | undefined;

export function setSocketServer(server: Server) {
  io = server;
}

export function emitToWorkspace(event: string, payload: unknown) {
  io?.to('workspace').emit(event, payload);
}

export function emitToUser(userId: string, event: string, payload: unknown) {
  io?.to(`user:${userId}`).emit(event, payload);
}
