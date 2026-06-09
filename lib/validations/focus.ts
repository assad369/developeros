import { z } from 'zod'

export const focusSessionSchema = z.object({
  taskId: z.string().optional(),
  category: z.enum([
    'deep_work', 'learning', 'project_development', 'meetings', 'research', 'entertainment', 'personal'
  ]).default('deep_work'),
  durationMinutes: z.number().min(1).max(480),
  notes: z.string().max(1000).optional(),
})

export type FocusSessionInput = z.input<typeof focusSessionSchema>
