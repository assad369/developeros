import { z } from 'zod'

export const skillSchema = z.object({
  name: z.string().min(1, 'Skill name is required').max(100),
  category: z.string().min(1).max(50).default('general'),
  rating: z.number().min(1).max(10).default(1),
  learningHours: z.number().min(0).default(0),
})

export const skillEvaluationSchema = z.object({
  rating: z.number().min(1).max(10),
  learningHours: z.number().min(0).default(0),
  notes: z.string().max(500).optional(),
})

export type SkillInput = z.input<typeof skillSchema>
export type SkillEvaluationInput = z.input<typeof skillEvaluationSchema>
