'use client'

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { mapProfile, type ProfileRow } from '@/lib/mappers'
import type { Profile } from '@/lib/types'

export const profileKeys = {
  all: ['profile'] as const,
}

export interface ProfileRecord {
  profile: Profile
  timezone: string | null
  notificationPreferences: Record<string, unknown>
}

export function useProfile() {
  return useQuery({
    queryKey: profileKeys.all,
    queryFn: async () => {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return null

      const { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle()
      if (error) throw error
      if (!data) return null

      const row = data as ProfileRow & {
        timezone: string | null
        notification_preferences: Record<string, unknown>
      }

      return {
        profile: mapProfile(row),
        timezone: row.timezone ?? null,
        notificationPreferences: row.notification_preferences ?? {},
      }
    },
  })
}
