import { describe, expect, it } from 'vitest'
import { daysUntil, formatDate, formatTime, greetingForHour, relativeDayLabel } from './dates'

describe('greetingForHour', () => {
  it('returns Good morning for 05:00–11:59', () => {
    expect(greetingForHour(5)).toBe('Good morning')
    expect(greetingForHour(11)).toBe('Good morning')
  })

  it('returns Good afternoon for 12:00–16:59', () => {
    expect(greetingForHour(12)).toBe('Good afternoon')
    expect(greetingForHour(16)).toBe('Good afternoon')
  })

  it('returns Good evening for 17:00–04:59', () => {
    expect(greetingForHour(17)).toBe('Good evening')
    expect(greetingForHour(23)).toBe('Good evening')
    expect(greetingForHour(0)).toBe('Good evening')
    expect(greetingForHour(4)).toBe('Good evening')
  })
})

describe('daysUntil', () => {
  const today = '2026-12-10'

  it('returns 0 for today', () => {
    expect(daysUntil('2026-12-10', today)).toBe(0)
  })

  it('returns positive for future dates', () => {
    expect(daysUntil('2026-12-11', today)).toBe(1)
    expect(daysUntil('2027-01-10', today)).toBe(31)
  })

  it('returns negative for past dates', () => {
    expect(daysUntil('2026-12-09', today)).toBe(-1)
  })

  it('returns 0 when today is null (hydration placeholder)', () => {
    expect(daysUntil('2026-12-10', null)).toBe(0)
  })
})

describe('relativeDayLabel', () => {
  const today = '2026-12-10'

  it('labels Today / Tomorrow / Yesterday', () => {
    expect(relativeDayLabel('2026-12-10', today)).toBe('Today')
    expect(relativeDayLabel('2026-12-11', today)).toBe('Tomorrow')
    expect(relativeDayLabel('2026-12-09', today)).toBe('Yesterday')
  })

  it('labels overdue and future days', () => {
    expect(relativeDayLabel('2026-12-05', today)).toBe('5 days overdue')
    expect(relativeDayLabel('2026-12-15', today)).toBe('In 5 days')
  })

  it('returns empty string when today is null', () => {
    expect(relativeDayLabel('2026-12-10', null)).toBe('')
  })
})

describe('formatDate', () => {
  it('formats a date', () => {
    expect(formatDate('2026-12-10')).toBe('10 Dec 2026')
    expect(formatDate('2026-12-10', 'yyyy-MM-dd')).toBe('2026-12-10')
  })

  it('returns an em dash for null/undefined', () => {
    expect(formatDate(null)).toBe('—')
    expect(formatDate(undefined)).toBe('—')
  })
})

describe('formatTime', () => {
  it('formats 24-hour time to 12-hour', () => {
    expect(formatTime('13:00')).toBe('1:00 PM')
    expect(formatTime('00:00')).toBe('12:00 AM')
    expect(formatTime('09:05')).toBe('9:05 AM')
  })
})
