import { z } from 'zod'

export const noteSchema = z.object({
  title: z.string().max(200).optional(),
  content: z.string().optional(),
  isPinned: z.boolean().optional(),
  color: z.enum(['default', 'yellow', 'green', 'blue', 'pink']).optional(),
})

export type NoteInput = z.input<typeof noteSchema>
