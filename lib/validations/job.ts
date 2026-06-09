import { z } from 'zod'

export const jobApplicationSchema = z.object({
  company: z.string().min(1, 'Company is required').max(200),
  position: z.string().min(1, 'Position is required').max(200),
  location: z.string().max(200).optional(),
  applyDate: z.string().min(1, 'Apply date is required'),
  source: z.string().max(100).optional(),
  resumeVersion: z.string().max(100).optional(),
  status: z.enum([
    'draft', 'applied', 'interview_scheduled', 'technical_assessment',
    'final_interview', 'offer_received', 'rejected', 'withdrawn'
  ]).default('applied'),
  salary: z.string().max(100).optional(),
  notes: z.string().max(5000).optional(),
  jobUrl: z.string().url().optional().or(z.literal('')),
  contactPerson: z.string().max(200).optional(),
})

export type JobApplicationInput = z.input<typeof jobApplicationSchema>
