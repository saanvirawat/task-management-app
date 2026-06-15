import { Router } from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { requireAuth } from '../middleware/auth.js';
import { env } from '../config/env.js';
import { Task } from '../models/Task.js';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 2_000_000 } });
export const profileRouter = Router();
profileRouter.use(requireAuth);

if (env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET
  });
}

profileRouter.patch('/', async (req, res, next) => {
  try {
    Object.assign(req.user!, req.body);
    await req.user!.save();
    res.json({ user: req.user });
  } catch (error) {
    next(error);
  }
});

profileRouter.post('/avatar', upload.single('avatar'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Avatar file required' });
    if (!env.CLOUDINARY_CLOUD_NAME) return res.status(400).json({ message: 'Cloudinary is not configured' });
    const uploaded = await new Promise<{ secure_url: string }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream({ folder: 'taskflow-avatars' }, (error, result) => {
        if (error || !result) reject(error);
        else resolve(result);
      });
      stream.end(req.file!.buffer);
    });
    req.user!.avatar = uploaded.secure_url;
    await req.user!.save();
    res.json({ user: req.user });
  } catch (error) {
    next(error);
  }
});

profileRouter.get('/stats', async (req, res, next) => {
  try {
    const tasks = await Task.find({ $or: [{ assignee: req.user?._id }, { createdBy: req.user?._id }] }).lean();
    res.json({
      stats: {
        assigned: tasks.length,
        completed: tasks.filter((task) => task.status === 'Completed').length,
        urgent: tasks.filter((task) => task.priority === 'Urgent').length
      }
    });
  } catch (error) {
    next(error);
  }
});
