import { z } from 'zod'

export const goalSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(2000).optional(),
  targetDate: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high', 'critical']).default('medium'),
  status: z.enum(['not_started', 'in_progress', 'completed', 'paused']).default('not_started'),
  progressPercent: z.number().min(0).max(100).default(0),
})

export const milestoneSchema = z.object({
  goalId: z.string().min(1),
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(1000).optional(),
  status: z.enum(['not_started', 'in_progress', 'completed']).default('not_started'),
  order: z.number().default(0),
  targetDate: z.string().optional(),
})

export const projectSchema = z.object({
  milestoneId: z.string().min(1),
  goalId: z.string().min(1),
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(2000).optional(),
  status: z.enum(['planning', 'in_progress', 'completed', 'paused']).default('planning'),
  progressPercent: z.number().min(0).max(100).default(0),
  githubUrl: z.string().url().optional().or(z.literal('')),
  liveUrl: z.string().url().optional().or(z.literal('')),
})

export type GoalInput = z.input<typeof goalSchema>
export type MilestoneInput = z.input<typeof milestoneSchema>
export type ProjectInput = z.input<typeof projectSchema>
