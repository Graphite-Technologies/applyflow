import { z } from 'zod'

export const noteInputSchema = z.object({
  applicationId: z.string().uuid(),
  content: z.string().trim().min(1, 'Write a note before adding it.').max(2000),
})

export type NoteInputData = z.infer<typeof noteInputSchema>
