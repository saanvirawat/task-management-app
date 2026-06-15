import type { Types } from 'mongoose';
import { Activity } from '../models/Activity.js';
import { Notification } from '../models/Notification.js';
import { emitToUser, emitToWorkspace } from '../utils/realtime.js';

type Id = string | Types.ObjectId;

export async function logActivity(actor: Id, action: string, message: string, task?: Id, metadata?: Record<string, unknown>) {
  const activity = await Activity.create({ actor, action, message, task, metadata });
  const populated = await activity.populate([{ path: 'actor', select: 'name avatar' }, { path: 'task', select: 'title status' }]);
  emitToWorkspace('activity:new', populated);
  return populated;
}

export async function notifyUser(user: Id, type: string, title: string, message: string, task?: Id) {
  const notification = await Notification.create({ user, type, title, message, task });
  emitToUser(String(user), 'notification:new', notification);
  return notification;
}
