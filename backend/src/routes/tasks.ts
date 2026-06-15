import { Router } from 'express';
import { Types } from 'mongoose';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { Task } from '../models/Task.js';
import { taskSchema, updateTaskSchema } from '../validators/schemas.js';
import { emitToWorkspace } from '../utils/realtime.js';
import { logActivity, notifyUser } from '../services/audit.js';

export const taskRouter = Router();
taskRouter.use(requireAuth);

function userScope(req: Express.Request) {
  if (req.user?.role === 'admin') return {};
  return { $or: [{ assignee: req.user?._id }, { createdBy: req.user?._id }] };
}

taskRouter.get('/', async (req, res, next) => {
  try {
    const query: Record<string, unknown> = { ...userScope(req) };
    if (req.query.status) query.status = req.query.status;
    if (req.query.priority) query.priority = req.query.priority;
    if (req.query.category) query.category = req.query.category;
    if (req.query.tag) query.tags = req.query.tag;
    if (req.query.search) query.$text = { $search: String(req.query.search) };
    if (req.query.due === 'overdue') query.dueDate = { $lt: new Date() };

    const sort = String(req.query.sort ?? 'order');
    const tasks = await Task.find(query)
      .populate('assignee', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .sort(sort === 'dueDate' ? { dueDate: 1 } : sort === 'priority' ? { priority: -1 } : { order: 1, updatedAt: -1 });
    res.json({ tasks });
  } catch (error) {
    next(error);
  }
});

taskRouter.post('/', validate(taskSchema), async (req, res, next) => {
  try {
    const assignee = req.body.assignee && Types.ObjectId.isValid(req.body.assignee) ? req.body.assignee : req.user?._id;
    const task = await Task.create({ ...req.body, assignee, createdBy: req.user?._id, dueDate: req.body.dueDate || undefined });
    const populated = await task.populate('assignee', 'name email avatar');
    emitToWorkspace('task:created', populated);
    await logActivity(req.user!._id, 'Task Created', `Created "${task.title}"`, task._id);
    if (String(assignee) !== String(req.user!._id)) {
      await notifyUser(assignee, 'Task assigned', 'New task assigned', `${req.user!.name} assigned "${task.title}" to you.`, task._id);
    }
    res.status(201).json({ task: populated });
  } catch (error) {
    next(error);
  }
});

taskRouter.patch('/:id', validate(updateTaskSchema), async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, ...userScope(req) });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    const previousStatus = task.status;
    Object.assign(task, { ...req.body, dueDate: req.body.dueDate || task.dueDate });
    await task.save();
    const populated = await task.populate('assignee', 'name email avatar');
    emitToWorkspace('task:updated', populated);
    await logActivity(req.user!._id, previousStatus !== task.status ? 'Status Changed' : 'Task Updated', `Updated "${task.title}"`, task._id, {
      previousStatus,
      status: task.status
    });
    await notifyUser(task.assignee, task.status === 'Completed' ? 'Task completed' : 'Task updated', task.title, `Task was updated by ${req.user!.name}.`, task._id);
    res.json({ task: populated });
  } catch (error) {
    next(error);
  }
});

taskRouter.delete('/:id', async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, ...userScope(req) });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    emitToWorkspace('task:deleted', { id: req.params.id });
    await logActivity(req.user!._id, 'Task Deleted', `Deleted "${task.title}"`, undefined, { taskId: req.params.id });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
