'use server'

import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/supabase/auth'
import { mapProfile, type ProfileRow } from '@/lib/mappers'
import { profileUpdateSchema } from '@/lib/validations/profile'
import type { Profile } from '@/lib/types'

type Result<T> = { data: T | null; error: string | null }

export async function updateProfile(input: unknown): Promise<Result<Profile>> {
  const user = await getCurrentUser()
  if (!user) return { data: null, error: 'You are not signed in.' }

  const parsed = profileUpdateSchema.safeParse(input)
  if (!parsed.success) return { data: null, error: parsed.error.issues[0]?.message ?? 'Invalid input.' }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('profiles')
    .update({
      full_name: parsed.data.fullName,
      headline: parsed.data.headline || null,
      skills: parsed.data.skills,
      summary: parsed.data.summary || null,
      preferred_location: parsed.data.preferredLocation || null,
      work_arrangement: parsed.data.workArrangement,
    })
    .eq('id', user.id)
    .select('*')
    .single()

  if (error) return { data: null, error: error.message }
  return { data: mapProfile(data as ProfileRow), error: null }
}

const timezoneSchema = z.string().trim().max(64).nullable()

export async function updateTimezone(input: unknown): Promise<Result<null>> {
  const user = await getCurrentUser()
  if (!user) return { data: null, error: 'You are not signed in.' }

  const parsed = timezoneSchema.safeParse(input)
  if (!parsed.success) return { data: null, error: parsed.error.issues[0]?.message ?? 'Invalid input.' }

  const supabase = await createClient()
  const { error } = await supabase
    .from('profiles')
    .update({ timezone: parsed.data })
    .eq('id', user.id)

  if (error) return { data: null, error: error.message }
  return { data: null, error: null }
}

const notificationPreferencesSchema = z.record(z.string(), z.boolean())

export async function updateNotificationPreferences(input: unknown): Promise<Result<null>> {
  const user = await getCurrentUser()
  if (!user) return { data: null, error: 'You are not signed in.' }

  const parsed = notificationPreferencesSchema.safeParse(input)
  if (!parsed.success) return { data: null, error: parsed.error.issues[0]?.message ?? 'Invalid input.' }

  const supabase = await createClient()
  const { error } = await supabase
    .from('profiles')
    .update({ notification_preferences: parsed.data })
    .eq('id', user.id)

  if (error) return { data: null, error: error.message }
  return { data: null, error: null }
}
