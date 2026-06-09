import { z } from 'zod'

export const portfolioProjectSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200),
  description: z.string().max(2000).optional(),
  techStack: z.array(z.string()).default([]),
  githubUrl: z.string().url().optional().or(z.literal('')),
  liveUrl: z.string().url().optional().or(z.literal('')),
  imageUrl: z.string().url().optional().or(z.literal('')),
  startDate: z.string().optional(),
  completionDate: z.string().optional(),
  progressPercent: z.number().min(0).max(100).default(0),
  status: z.enum(['planning', 'in_progress', 'completed', 'published']).default('planning'),
  featured: z.boolean().default(false),
})

export type PortfolioProjectInput = z.input<typeof portfolioProjectSchema>
