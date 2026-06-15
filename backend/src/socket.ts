import type { Server } from 'socket.io';
import { User } from './models/User.js';
import { verifyToken } from './utils/jwt.js';

const onlineUsers = new Map<string, string>();

export function configureSockets(io: Server) {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token as string | undefined;
      if (!token) return next(new Error('Authentication required'));
      const payload = verifyToken(token);
      const user = await User.findById(payload.sub);
      if (!user) return next(new Error('Invalid user'));
      socket.data.user = user;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const user = socket.data.user;
    const id = String(user._id);
    onlineUsers.set(id, user.name);
    socket.join('workspace');
    socket.join(`user:${id}`);
    io.to('workspace').emit('presence:update', Array.from(onlineUsers, ([userId, name]) => ({ userId, name })));

    socket.on('disconnect', () => {
      onlineUsers.delete(id);
      io.to('workspace').emit('presence:update', Array.from(onlineUsers, ([userId, name]) => ({ userId, name })));
    });
  });
}
