import { addDays, differenceInCalendarDays, format, parseISO } from 'date-fns'

/**
 * Actual local date (yyyy-MM-dd) for the current day. Replaces the fixed
 * mock "TODAY" anchor so follow-ups and interview ordering always reflect the
 * real calendar.
 */
export function todayIso(): string {
  return format(new Date(), 'yyyy-MM-dd')
}

export function daysFromToday(offset: number): string {
  return format(addDays(new Date(), offset), 'yyyy-MM-dd')
}

export function formatDate(date: string | null | undefined, pattern = 'd MMM yyyy'): string {
  if (!date) return '—'
  return format(parseISO(date), pattern)
}

export function formatTime(time: string): string {
  const [h, m] = time.split(':').map(Number)
  const d = new Date(2000, 0, 1, h, m)
  return format(d, 'h:mm a')
}

export function daysUntil(date: string, today: string | null): number {
  if (!today) return 0
  return differenceInCalendarDays(parseISO(date), parseISO(today))
}

export function relativeDayLabel(date: string, today: string | null): string {
  if (!today) return ''
  const diff = daysUntil(date, today)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  if (diff === -1) return 'Yesterday'
  if (diff < 0) return `${Math.abs(diff)} days overdue`
  return `In ${diff} days`
}

export function nowIso(): string {
  return new Date().toISOString()
}

/**
 * Returns the time-of-day greeting for a given local hour (0-23).
 * - Good morning: 05:00–11:59
 * - Good afternoon: 12:00–16:59
 * - Good evening: 17:00–04:59
 */
export function greetingForHour(hour: number): string {
  if (hour >= 5 && hour < 12) return 'Good morning'
  if (hour >= 12 && hour < 17) return 'Good afternoon'
  return 'Good evening'
}
