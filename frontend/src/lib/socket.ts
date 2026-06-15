import { io, type Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function getSocket(token: string) {
  if (!socket) {
    socket = io(import.meta.env.VITE_SOCKET_URL ?? 'http://localhost:5000', { auth: { token } });
  }
  return socket;
}

export function closeSocket() {
  socket?.disconnect();
  socket = null;
}
