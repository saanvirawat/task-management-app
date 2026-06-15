import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const taskSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    status: { type: String, enum: ['Todo', 'In Progress', 'Review', 'Completed'], default: 'Todo', index: true },
    priority: { type: String, enum: ['Low', 'Medium', 'High', 'Urgent'], default: 'Medium', index: true },
    dueDate: { type: Date, index: true },
    category: { type: String, default: 'General', trim: true },
    tags: [{ type: String, trim: true }],
    assignee: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    order: { type: Number, default: 0 }
  },
  { timestamps: true }
);

taskSchema.index({ title: 'text', description: 'text', tags: 'text', category: 'text' });

export type ITask = InferSchemaType<typeof taskSchema>;
export const Task = mongoose.model<ITask>('Task', taskSchema);
