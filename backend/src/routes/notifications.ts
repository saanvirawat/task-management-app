import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { Notification } from '../models/Notification.js';

export const notificationRouter = Router();
notificationRouter.use(requireAuth);

notificationRouter.get('/', async (req, res, next) => {
  try {
    const notifications = await Notification.find({ user: req.user?._id }).sort({ createdAt: -1 }).limit(30);
    res.json({ notifications });
  } catch (error) {
    next(error);
  }
});

notificationRouter.patch('/:id/read', async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user?._id }, { read: true }, { new: true });
    res.json({ notification });
  } catch (error) {
    next(error);
  }
});
