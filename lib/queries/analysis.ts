'use client'

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { normalizeAnalysis, type AnalysisRow } from '@/lib/mappers'

export const analysisKeys = {
  byApplication: (applicationId: string) => ['analysis', applicationId] as const,
}

export function useAnalysis(applicationId: string) {
  return useQuery({
    queryKey: analysisKeys.byApplication(applicationId),
    queryFn: async () => {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('job_analyses')
        .select('job_title, analysis_result, created_at')
        .eq('application_id', applicationId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle()

      if (error) throw error
      if (!data) return null
      return normalizeAnalysis(data as AnalysisRow)
    },
  })
}
