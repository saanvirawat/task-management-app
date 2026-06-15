import type { NextFunction, Request, Response } from 'express';
import { User } from '../models/User.js';
import { verifyToken } from '../utils/jwt.js';

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) return res.status(401).json({ message: 'Authentication required' });
    const payload = verifyToken(header.slice(7));
    const user = await User.findById(payload.sub);
    if (!user) return res.status(401).json({ message: 'Invalid session' });
    user.lastSeenAt = new Date();
    await user.save();
    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
}

export function requireRole(...roles: Array<'admin' | 'user'>) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role as 'admin' | 'user')) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }
    next();
  };
}
