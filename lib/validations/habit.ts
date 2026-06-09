import { z } from 'zod'

export const habitSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(500).optional(),
  frequency: z.enum(['daily', 'weekly']).default('daily'),
  targetCount: z.number().min(1).max(100).default(1),
  color: z.string().default('#6366f1'),
  icon: z.string().optional(),
})

export type HabitInput = z.input<typeof habitSchema>
