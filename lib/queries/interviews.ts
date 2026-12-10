'use client'

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { mapInterview, type InterviewRow } from '@/lib/mappers'

export const interviewKeys = {
  all: ['interviews'] as const,
}

export function useInterviews() {
  return useQuery({
    queryKey: interviewKeys.all,
    queryFn: async () => {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('interviews')
        .select('*')
        .order('scheduled_at', { ascending: true })

      if (error) throw error
      return (data as InterviewRow[] | null ?? []).map(mapInterview)
    },
  })
}
