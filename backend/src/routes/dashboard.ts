import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { Activity } from '../models/Activity.js';
import { Task } from '../models/Task.js';

export const dashboardRouter = Router();
dashboardRouter.use(requireAuth);

dashboardRouter.get('/', async (req, res, next) => {
  try {
    const scope = req.user?.role === 'admin' ? {} : { $or: [{ assignee: req.user?._id }, { createdBy: req.user?._id }] };
    const now = new Date();
    const [tasks, activities] = await Promise.all([
      Task.find(scope).lean(),
      Activity.find().populate('actor', 'name avatar').populate('task', 'title').sort({ createdAt: -1 }).limit(12)
    ]);

    const completed = tasks.filter((task) => task.status === 'Completed').length;
    const overdue = tasks.filter((task) => task.dueDate && task.dueDate < now && task.status !== 'Completed').length;
    const byStatus = ['Todo', 'In Progress', 'Review', 'Completed'].map((name) => ({
      name,
      value: tasks.filter((task) => task.status === name).length
    }));
    const byPriority = ['Low', 'Medium', 'High', 'Urgent'].map((name) => ({
      name,
      value: tasks.filter((task) => task.priority === name).length
    }));
    const weekly = Array.from({ length: 7 }, (_, index) => {
      const day = new Date();
      day.setDate(day.getDate() - (6 - index));
      const label = day.toLocaleDateString('en', { weekday: 'short' });
      return {
        label,
        completed: tasks.filter((task) => task.status === 'Completed' && new Date(task.updatedAt).toDateString() === day.toDateString()).length,
        created: tasks.filter((task) => new Date(task.createdAt).toDateString() === day.toDateString()).length
      };
    });

    res.json({
      metrics: {
        total: tasks.length,
        completed,
        pending: tasks.length - completed,
        overdue,
        productivity: tasks.length ? Math.round((completed / tasks.length) * 100) : 0
      },
      byStatus,
      byPriority,
      weekly,
      activities
    });
  } catch (error) {
    next(error);
  }
});
