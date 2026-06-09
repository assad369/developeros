import { z } from 'zod'

export const learningEntrySchema = z.object({
  date: z.string().min(1, 'Date is required'),
  topic: z.string().min(1, 'Topic is required').max(200),
  notes: z.string().max(10000).optional().default(''),
  resources: z.array(z.string()).default([]),
  category: z.enum([
    'frontend', 'backend', 'mobile', 'devops', 'database', 'algorithms', 'system_design', 'soft_skills', 'other'
  ]).default('other'),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).default('beginner'),
  durationMinutes: z.number().min(0).default(0),
  tags: z.array(z.string()).default([]),
})

export const knowledgeNoteSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  content: z.string().max(50000).default(''),
  category: z.string().min(1).max(50).default('general'),
  tags: z.array(z.string()).default([]),
})

export type LearningEntryInput = z.input<typeof learningEntrySchema>
export type KnowledgeNoteInput = z.input<typeof knowledgeNoteSchema>
