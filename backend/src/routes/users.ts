import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { User } from '../models/User.js';
import { Task } from '../models/Task.js';

export const userRouter = Router();
userRouter.use(requireAuth);

userRouter.get('/', async (_req, res, next) => {
  try {
    const users = await User.find().sort({ name: 1 });
    res.json({ users });
  } catch (error) {
    next(error);
  }
});

userRouter.patch('/:id', requireRole('admin'), async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (error) {
    next(error);
  }
});

userRouter.delete('/:id', requireRole('admin'), async (req, res, next) => {
  try {
    await Task.deleteMany({ $or: [{ assignee: req.params.id }, { createdBy: req.params.id }] });
    await User.findByIdAndDelete(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
