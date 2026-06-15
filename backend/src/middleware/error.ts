import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

export function notFound(_req: Request, res: Response) {
  res.status(404).json({ message: 'Route not found' });
}

export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  console.error(error);
  if (error instanceof ZodError) return res.status(400).json({ message: 'Validation failed', issues: error.flatten() });
  if (typeof error === 'object' && error && 'code' in error && error.code === 11000) {
    return res.status(409).json({ message: 'Duplicate value already exists' });
  }
  res.status(500).json({ message: 'Something went wrong' });
}
