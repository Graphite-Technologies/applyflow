'use server'

import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/supabase/auth'
import { dateTimeToTimestamp, mapInterview, type InterviewRow } from '@/lib/mappers'
import { interviewInputSchema } from '@/lib/validations/interview'
import type { Interview } from '@/lib/types'

type Result<T> = { data: T | null; error: string | null }

export async function createInterview(input: unknown): Promise<Result<Interview>> {
  const user = await getCurrentUser()
  if (!user) return { data: null, error: 'You are not signed in.' }

  const parsed = interviewInputSchema.safeParse(input)
  if (!parsed.success) return { data: null, error: parsed.error.issues[0]?.message ?? 'Invalid input.' }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('interviews')
    .insert({
      user_id: user.id,
      application_id: parsed.data.applicationId,
      interview_type: parsed.data.type,
      scheduled_at: dateTimeToTimestamp(parsed.data.date, parsed.data.time),
      duration_minutes: parsed.data.durationMinutes,
      interviewer: parsed.data.interviewer || null,
      notes: parsed.data.prepNotes || null,
    })
    .select('*')
    .single()

  if (error) return { data: null, error: error.message }
  return { data: mapInterview(data as InterviewRow), error: null }
}

export async function deleteInterview(id: string): Promise<Result<null>> {
  const user = await getCurrentUser()
  if (!user) return { data: null, error: 'You are not signed in.' }

  const supabase = await createClient()
  const { data, error } = await supabase.from('interviews').delete().eq('id', id).select('id')

  if (error) return { data: null, error: error.message }
  if (!data || data.length === 0) return { data: null, error: 'Not found.' }
  return { data: null, error: null }
}
