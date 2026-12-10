import { z } from 'zod'

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(1, 'Enter your full name.').max(120),
  headline: z.string().trim().max(120),
  skills: z.array(z.string().trim().min(1).max(40)).max(50),
  summary: z.string().trim().max(2000),
  preferredLocation: z.string().trim().max(120),
  workArrangement: z.enum(['remote', 'hybrid', 'onsite', 'any']),
})

export type ProfileUpdateData = z.infer<typeof profileUpdateSchema>
