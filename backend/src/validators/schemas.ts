import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(8)
  })
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(1)
  })
});

export const taskSchema = z.object({
  body: z.object({
    title: z.string().min(2),
    description: z.string().optional().default(''),
    status: z.enum(['Todo', 'In Progress', 'Review', 'Completed']).optional(),
    priority: z.enum(['Low', 'Medium', 'High', 'Urgent']).optional(),
    dueDate: z.string().datetime().optional().nullable(),
    category: z.string().optional(),
    tags: z.array(z.string()).optional(),
    assignee: z.string().optional(),
    order: z.number().optional()
  })
});

export const updateTaskSchema = taskSchema.deepPartial();
