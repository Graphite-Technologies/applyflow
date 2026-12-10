import { z } from 'zod'

const dateField = z.union([z.string().regex(/^\d{4}-\d{2}-\d{2}$/), z.null()])

export const applicationInputSchema = z.object({
  company: z.string().trim().min(1, 'Company is required.').max(120),
  title: z.string().trim().min(1, 'Job title is required.').max(160),
  location: z.string().trim().max(120),
  workArrangement: z.enum(['remote', 'hybrid', 'onsite']),
  status: z.enum(['saved', 'applied', 'interview', 'offer', 'rejected']),
  jobUrl: z
    .string()
    .trim()
    .max(500)
    .refine((v) => !v || /^https?:\/\//i.test(v), 'Enter a valid URL starting with http:// or https://'),
  appliedDate: dateField,
  followUpDate: dateField,
  salary: z.string().trim().max(60),
  description: z.string().max(10000),
})

export const applicationStatusSchema = z.enum(['saved', 'applied', 'interview', 'offer', 'rejected'])

export type ApplicationInputData = z.infer<typeof applicationInputSchema>
