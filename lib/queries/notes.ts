'use client'

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { mapNote, type NoteRow } from '@/lib/mappers'

export const noteKeys = {
  byApplication: (applicationId: string) => ['notes', applicationId] as const,
}

export function useNotes(applicationId: string) {
  return useQuery({
    queryKey: noteKeys.byApplication(applicationId),
    queryFn: async () => {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('application_notes')
        .select('*')
        .eq('application_id', applicationId)
        .order('created_at', { ascending: false })

      if (error) throw error
      return (data as NoteRow[] | null ?? []).map(mapNote)
    },
  })
}
