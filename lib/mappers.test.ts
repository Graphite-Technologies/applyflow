import { describe, expect, it } from 'vitest'
import {
  dateTimeToTimestamp,
  dateToTimestamp,
  mapApplication,
  mapInterview,
  mapNote,
  mapNotification,
  mapProfile,
  normalizeAnalysis,
  type AnalysisRow,
  type ApplicationRow,
  type InterviewRow,
  type NotificationRow,
  type ProfileRow,
} from './mappers'
import type { InterviewType } from './types'

describe('timestamp helpers', () => {
  it('converts a date to UTC midnight', () => {
    expect(dateToTimestamp('2026-12-10')).toBe('2026-12-10T00:00:00.000Z')
  })

  it('returns null for missing/empty dates', () => {
    expect(dateToTimestamp(null)).toBeNull()
    expect(dateToTimestamp(undefined)).toBeNull()
    expect(dateToTimestamp('')).toBeNull()
  })

  it('combines date and time', () => {
    expect(dateTimeToTimestamp('2026-12-10', '10:30')).toBe('2026-12-10T10:30:00.000Z')
  })
})

describe('mapApplication', () => {
  it('maps a full row', () => {
    const row: ApplicationRow = {
      id: 'app-1',
      company: 'Acme',
      job_title: 'Engineer',
      location: 'London',
      work_type: 'remote',
      status: 'applied',
      job_url: 'https://acme.com',
      applied_at: '2026-12-10T00:00:00.000Z',
      follow_up_at: '2026-12-20T00:00:00.000Z',
      salary: '£80k',
      description: 'desc',
      created_at: '2026-12-01T08:00:00.000Z',
    }
    expect(mapApplication(row)).toEqual({
      id: 'app-1',
      company: 'Acme',
      title: 'Engineer',
      location: 'London',
      workArrangement: 'remote',
      status: 'applied',
      jobUrl: 'https://acme.com',
      appliedDate: '2026-12-10',
      followUpDate: '2026-12-20',
      salary: '£80k',
      description: 'desc',
      createdAt: '2026-12-01T08:00:00.000Z',
    })
  })

  it('handles null/optional fields', () => {
    const row: ApplicationRow = {
      id: 'app-2',
      company: 'Acme',
      job_title: 'Engineer',
      location: null,
      work_type: null,
      status: 'saved',
      job_url: null,
      applied_at: null,
      follow_up_at: null,
      salary: null,
      description: null,
      created_at: '2026-12-01T08:00:00.000Z',
    }
    const result = mapApplication(row)
    expect(result.location).toBe('')
    expect(result.workArrangement).toBe('remote')
    expect(result.jobUrl).toBe('')
    expect(result.appliedDate).toBeNull()
    expect(result.followUpDate).toBeNull()
    expect(result.salary).toBe('')
    expect(result.description).toBe('')
  })
})

describe('mapInterview', () => {
  it('maps a full row', () => {
    const row: InterviewRow = {
      id: 'int-1',
      application_id: 'app-1',
      interview_type: 'video',
      scheduled_at: '2026-12-10T10:30:00.000Z',
      duration_minutes: 45,
      interviewer: 'Sam',
      notes: 'prep',
    }
    expect(mapInterview(row)).toEqual({
      id: 'int-1',
      applicationId: 'app-1',
      date: '2026-12-10',
      time: '10:30',
      durationMinutes: 45,
      type: 'video',
      interviewer: 'Sam',
      prepNotes: 'prep',
    })
  })

  it('handles null fields', () => {
    const row: InterviewRow = {
      id: 'int-2',
      application_id: 'app-1',
      interview_type: null as unknown as InterviewType,
      scheduled_at: null,
      duration_minutes: null,
      interviewer: null,
      notes: null,
    }
    const result = mapInterview(row)
    expect(result.date).toBe('')
    expect(result.time).toBe('00:00')
    expect(result.durationMinutes).toBe(60)
    expect(result.type).toBe('video')
    expect(result.interviewer).toBe('')
    expect(result.prepNotes).toBe('')
  })
})

describe('mapNote', () => {
  it('maps a note row', () => {
    expect(mapNote({ id: 'n1', content: 'hello', created_at: '2026-12-10T00:00:00.000Z' })).toEqual({
      id: 'n1',
      content: 'hello',
      createdAt: '2026-12-10T00:00:00.000Z',
    })
  })
})

describe('mapProfile', () => {
  it('maps a full row', () => {
    const row: ProfileRow = {
      full_name: 'Maya Okafor',
      email: 'maya@x.com',
      headline: 'FE',
      summary: 'sum',
      preferred_location: 'London',
      work_arrangement: 'hybrid',
      skills: ['React', 'TypeScript'],
      timezone: 'UTC',
    }
    expect(mapProfile(row)).toEqual({
      fullName: 'Maya Okafor',
      email: 'maya@x.com',
      headline: 'FE',
      skills: ['React', 'TypeScript'],
      summary: 'sum',
      preferredLocation: 'London',
      workArrangement: 'hybrid',
    })
  })

  it('handles null fields', () => {
    const row: ProfileRow = {
      full_name: null,
      email: null,
      headline: null,
      summary: null,
      preferred_location: null,
      work_arrangement: null,
      skills: null,
      timezone: null,
    }
    expect(mapProfile(row)).toEqual({
      fullName: '',
      email: '',
      headline: '',
      skills: [],
      summary: '',
      preferredLocation: '',
      workArrangement: 'any',
    })
  })

  it('treats non-array skills as empty', () => {
    const row: ProfileRow = {
      full_name: 'Maya',
      email: null,
      headline: null,
      summary: null,
      preferred_location: null,
      work_arrangement: null,
      skills: 'nope' as unknown as string[],
      timezone: null,
    }
    expect(mapProfile(row).skills).toEqual([])
  })
})

describe('mapNotification', () => {
  it('maps unread and read notifications', () => {
    const unread: NotificationRow = {
      id: 'n1',
      title: 'T',
      message: 'M',
      href: '/x',
      read_at: null,
    }
    expect(mapNotification(unread)).toEqual({ id: 'n1', title: 'T', description: 'M', href: '/x', read: false })

    const read: NotificationRow = {
      id: 'n2',
      title: 'T',
      message: null,
      href: null,
      read_at: '2026-12-10T00:00:00.000Z',
    }
    expect(mapNotification(read)).toEqual({
      id: 'n2',
      title: 'T',
      description: '',
      href: '/dashboard',
      read: true,
    })
  })
})

describe('normalizeAnalysis', () => {
  it('maps the current result shape', () => {
    const row: AnalysisRow = {
      job_title: 'Engineer',
      created_at: '2026-12-10T00:00:00.000Z',
      analysis_result: {
        summary: 'S',
        requiredSkills: ['a'],
        preferredSkills: ['b'],
        candidateMatches: ['c'],
        potentialGaps: ['d'],
        interviewTopics: ['e'],
        preparationTips: ['f'],
      },
    }
    expect(normalizeAnalysis(row)).toEqual({
      summary: 'S',
      requiredSkills: ['a'],
      preferredSkills: ['b'],
      candidateMatches: ['c'],
      potentialGaps: ['d'],
      interviewTopics: ['e'],
      preparationTips: ['f'],
      jobTitle: 'Engineer',
      analysedAt: '2026-12-10T00:00:00.000Z',
    })
  })

  it('maps the legacy result shape', () => {
    const row: AnalysisRow = {
      job_title: 'Engineer',
      created_at: '2026-12-10T00:00:00.000Z',
      analysis_result: {
        summary: 'S',
        requiredSkills: ['a'],
        preferredSkills: ['b'],
        matchingSkills: ['c'],
        skillGaps: ['d'],
        interviewTopics: ['e'],
        recommendations: ['f'],
      },
    }
    const result = normalizeAnalysis(row)
    expect(result?.candidateMatches).toEqual(['c'])
    expect(result?.potentialGaps).toEqual(['d'])
    expect(result?.preparationTips).toEqual(['f'])
  })

  it('returns null for missing or summary-less results', () => {
    expect(normalizeAnalysis({ job_title: null, created_at: null, analysis_result: null })).toBeNull()
    expect(normalizeAnalysis({ job_title: null, created_at: null, analysis_result: {} })).toBeNull()
    expect(normalizeAnalysis({ job_title: null, created_at: null, analysis_result: { summary: '' } })).toBeNull()
    expect(normalizeAnalysis({ job_title: null, created_at: null, analysis_result: { summary: 42 } })).toBeNull()
  })

  it('coerces non-array fields to empty arrays and defaults metadata', () => {
    const row: AnalysisRow = {
      job_title: null,
      created_at: null,
      analysis_result: {
        summary: 'S',
        requiredSkills: 'not-an-array',
        preferredSkills: 42,
        candidateMatches: ['c'],
        potentialGaps: ['d'],
        interviewTopics: ['e'],
        preparationTips: ['f'],
      },
    }
    const result = normalizeAnalysis(row)
    expect(result?.requiredSkills).toEqual([])
    expect(result?.preferredSkills).toEqual([])
    expect(result?.jobTitle).toBe('')
    expect(result?.analysedAt).toBe('')
  })
})
