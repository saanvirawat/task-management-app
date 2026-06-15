import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const notificationSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
      type: String,
      enum: ['Task assigned', 'Task completed', 'Due date approaching', 'Task updated', 'New comment'],
      required: true
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    task: { type: Schema.Types.ObjectId, ref: 'Task' },
    read: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export type INotification = InferSchemaType<typeof notificationSchema>;
export const Notification = mongoose.model<INotification>('Notification', notificationSchema);
