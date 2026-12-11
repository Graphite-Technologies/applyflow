'use server'

import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/supabase/auth'
import { dateToTimestamp, mapApplication, type ApplicationRow } from '@/lib/mappers'
import { applicationInputSchema, applicationStatusSchema, type ApplicationInputData } from '@/lib/validations/application'
import type { Application, ApplicationStatus } from '@/lib/types'

type Result<T> = { data: T | null; error: string | null }

function toRow(input: ApplicationInputData, userId: string) {
  return {
    user_id: userId,
    company: input.company,
    job_title: input.title,
    location: input.location || null,
    work_type: input.workArrangement,
    status: input.status,
    job_url: input.jobUrl || null,
    applied_at: dateToTimestamp(input.appliedDate),
    follow_up_at: dateToTimestamp(input.followUpDate),
    salary: input.salary || null,
    description: input.description || null,
  }
}

export async function createApplication(input: unknown): Promise<Result<Application>> {
  const user = await getCurrentUser()
  if (!user) return { data: null, error: 'You are not signed in.' }

  const parsed = applicationInputSchema.safeParse(input)
  if (!parsed.success) return { data: null, error: parsed.error.issues[0]?.message ?? 'Invalid input.' }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('applications')
    .insert(toRow(parsed.data, user.id))
    .select('*')
    .single()

  if (error) return { data: null, error: error.message }
  return { data: mapApplication(data as ApplicationRow), error: null }
}

export async function updateApplication(id: string, input: unknown): Promise<Result<Application>> {
  const user = await getCurrentUser()
  if (!user) return { data: null, error: 'You are not signed in.' }

  const parsed = applicationInputSchema.safeParse(input)
  if (!parsed.success) return { data: null, error: parsed.error.issues[0]?.message ?? 'Invalid input.' }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('applications')
    .update(toRow(parsed.data, user.id))
    .eq('id', id)
    .select('*')
    .single()

  if (error) return { data: null, error: error.message }
  return { data: mapApplication(data as ApplicationRow), error: null }
}

export async function deleteApplication(id: string): Promise<Result<null>> {
  const user = await getCurrentUser()
  if (!user) return { data: null, error: 'You are not signed in.' }

  const supabase = await createClient()
  const { data, error } = await supabase.from('applications').delete().eq('id', id).select('id')

  if (error) return { data: null, error: error.message }
  if (!data || data.length === 0) return { data: null, error: 'Not found.' }
  return { data: null, error: null }
}

export async function updateApplicationStatus(id: string, status: unknown): Promise<Result<Application>> {
  const user = await getCurrentUser()
  if (!user) return { data: null, error: 'You are not signed in.' }

  const parsed = applicationStatusSchema.safeParse(status)
  if (!parsed.success) return { data: null, error: 'Invalid status.' }

  const next: ApplicationStatus = parsed.data

  const supabase = await createClient()
  const { data: current, error: fetchError } = await supabase
    .from('applications')
    .select('applied_at')
    .eq('id', id)
    .maybeSingle()

  if (fetchError) return { data: null, error: fetchError.message }

  const updates: { status: ApplicationStatus; applied_at?: string } = { status: next }
  if (next !== 'saved' && !current?.applied_at) {
    updates.applied_at = dateToTimestamp(new Date().toISOString().slice(0, 10)) ?? undefined
  }

  const { data, error } = await supabase
    .from('applications')
    .update(updates)
    .eq('id', id)
    .select('*')
    .single()

  if (error) return { data: null, error: error.message }
  return { data: mapApplication(data as ApplicationRow), error: null }
}
