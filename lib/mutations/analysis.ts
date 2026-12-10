'use server'

import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/supabase/auth'
import type { AiAnalysis } from '@/lib/types'

type Result<T> = { data: T | null; error: string | null }

const analysisSchema = z.object({
  applicationId: z.string().uuid(),
  jobTitle: z.string().trim().max(160),
  company: z.string().trim().max(120),
  jobDescription: z.string().max(10000),
  analysis: z.object({
    jobTitle: z.string(),
    summary: z.string(),
    requiredSkills: z.array(z.string()),
    preferredSkills: z.array(z.string()),
    matchingSkills: z.array(z.string()),
    skillGaps: z.array(z.string()),
    interviewTopics: z.array(z.string()),
    recommendations: z.array(z.string()),
    matchScore: z.number(),
    analysedAt: z.string(),
  }),
})

export async function saveAnalysis(input: unknown): Promise<Result<null>> {
  const user = await getCurrentUser()
  if (!user) return { data: null, error: 'You are not signed in.' }

  const parsed = analysisSchema.safeParse(input)
  if (!parsed.success) return { data: null, error: parsed.error.issues[0]?.message ?? 'Invalid input.' }

  const supabase = await createClient()
  const { error } = await supabase
    .from('job_analyses')
    .insert({
      user_id: user.id,
      application_id: parsed.data.applicationId,
      job_title: parsed.data.jobTitle,
      company: parsed.data.company,
      job_description: parsed.data.jobDescription,
      analysis_result: parsed.data.analysis as unknown as Record<string, unknown>,
    })

  if (error) return { data: null, error: error.message }
  return { data: null, error: null }
}
