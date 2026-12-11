'use server'

import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/supabase/auth'
import { mapNote, type NoteRow } from '@/lib/mappers'
import { noteInputSchema } from '@/lib/validations/note'
import type { Note } from '@/lib/types'

type Result<T> = { data: T | null; error: string | null }

export async function createNote(input: unknown): Promise<Result<Note>> {
  const user = await getCurrentUser()
  if (!user) return { data: null, error: 'You are not signed in.' }

  const parsed = noteInputSchema.safeParse(input)
  if (!parsed.success) return { data: null, error: parsed.error.issues[0]?.message ?? 'Invalid input.' }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('application_notes')
    .insert({
      user_id: user.id,
      application_id: parsed.data.applicationId,
      content: parsed.data.content,
    })
    .select('*')
    .single()

  if (error) return { data: null, error: error.message }
  return { data: mapNote(data as NoteRow), error: null }
}

export async function deleteNote(id: string): Promise<Result<null>> {
  const user = await getCurrentUser()
  if (!user) return { data: null, error: 'You are not signed in.' }

  const supabase = await createClient()
  const { data, error } = await supabase.from('application_notes').delete().eq('id', id).select('id')

  if (error) return { data: null, error: error.message }
  if (!data || data.length === 0) return { data: null, error: 'Not found.' }
  return { data: null, error: null }
}
