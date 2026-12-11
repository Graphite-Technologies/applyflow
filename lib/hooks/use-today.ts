'use client'

import { useEffect, useState } from 'react'
import { todayIso } from '@/lib/dates'

/**
 * Returns the current local date (yyyy-MM-dd) in the browser's timezone, in a
 * hydration-safe way: `null` during server rendering and the initial client
 * render, then the real local date after mount. Date-dependent content that
 * uses this value is stable between server and client, avoiding hydration
 * mismatches across timezone/midnight boundaries.
 */
export function useToday(): string | null {
  const [today, setToday] = useState<string | null>(null)

  useEffect(() => {
    setToday(todayIso())
  }, [])

  return today
}
