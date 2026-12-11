'use server'

import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/supabase/auth'
import { analysisResultSchema } from '@/lib/validations/analysis'

type Result<T> = { data: T | null; error: string | null }

const saveAnalysisSchema = z.object({
  applicationId: z.string().uuid(),
  jobTitle: z.string().trim().max(160),
  company: z.string().trim().max(120),
  jobDescription: z.string().max(10000),
  analysis: analysisResultSchema,
})

/**
 * Persists a validated analysis result. Ownership is derived from the
 * authenticated server session (never the browser), and the composite
 * (application_id, user_id) foreign key + RLS enforce that a linked
 * application belongs to the same user.
 */
export async function saveAnalysis(input: unknown): Promise<Result<null>> {
  const user = await getCurrentUser()
  if (!user) return { data: null, error: 'You are not signed in.' }

  const parsed = saveAnalysisSchema.safeParse(input)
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
