'use server'

import { getCurrentUser } from '@/lib/supabase/auth'
import { DeepSeekError, generateAnalysis } from '@/lib/ai/deepseek'
import { analyzeInputSchema, type AnalysisResult } from '@/lib/validations/analysis'

type Result<T> = { data: T | null; error: string | null }

/**
 * Generates an AI analysis for a pasted job description. Authenticated and
 * server-only; the result is returned to the client for review but is never
 * persisted here (see saveAnalysis).
 */
export async function analyzeJob(input: unknown): Promise<Result<AnalysisResult>> {
  const user = await getCurrentUser()
  if (!user) return { data: null, error: 'You are not signed in.' }

  const parsed = analyzeInputSchema.safeParse(input)
  if (!parsed.success) return { data: null, error: parsed.error.issues[0]?.message ?? 'Invalid input.' }

  try {
    const result = await generateAnalysis(parsed.data)
    return { data: result, error: null }
  } catch (error) {
    const message = error instanceof DeepSeekError ? error.message : 'Analysis failed. Please try again.'
    return { data: null, error: message }
  }
}
