import { z } from 'zod'

export const subtaskSchema = z.object({
  title: z.string().min(1),
  completed: z.boolean().default(false),
})

export const taskSchema = z.object({
  projectId: z.string().optional(),
  title: z.string().min(1, 'Title is required').max(300),
  description: z.string().max(2000).optional(),
  dueDate: z.string().optional(),
  scheduledStart: z.string().optional(),
  scheduledEnd: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  status: z.enum(['todo', 'in_progress', 'completed', 'cancelled']).default('todo'),
  tags: z.array(z.string()).default([]),
  estimatedMinutes: z.number().min(1).optional(),
  subtasks: z.array(subtaskSchema).default([]),
  notes: z.string().max(5000).optional(),
})

export type TaskInput = z.input<typeof taskSchema>
