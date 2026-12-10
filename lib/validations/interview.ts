import { z } from 'zod'

export const interviewInputSchema = z.object({
  applicationId: z.string().uuid('Choose the application this interview is for.'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Pick a date.'),
  time: z.string().regex(/^\d{2}:\d{2}$/, 'Pick a time.'),
  durationMinutes: z.number().int().min(5).max(600),
  type: z.enum(['phone', 'video', 'technical', 'behavioral', 'onsite', 'panel']),
  interviewer: z.string().trim().max(120),
  prepNotes: z.string().trim().max(2000),
})

export type InterviewInputData = z.infer<typeof interviewInputSchema>
