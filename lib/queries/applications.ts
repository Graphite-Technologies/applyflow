'use client'

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { mapApplication, type ApplicationRow } from '@/lib/mappers'

export const applicationKeys = {
  all: ['applications'] as const,
  detail: (id: string) => ['applications', id] as const,
}

export function useApplications() {
  return useQuery({
    queryKey: applicationKeys.all,
    queryFn: async () => {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('applications')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      return (data as ApplicationRow[] | null ?? []).map(mapApplication)
    },
  })
}

export function useApplication(id: string) {
  return useQuery({
    queryKey: applicationKeys.detail(id),
    queryFn: async () => {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('applications')
        .select('*')
        .eq('id', id)
        .maybeSingle()

      if (error) throw error
      return data ? mapApplication(data as ApplicationRow) : null
    },
  })
}
