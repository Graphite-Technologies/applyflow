import type {
  AiAnalysis,
  Application,
  ApplicationStatus,
  Interview,
  InterviewType,
  Note,
  Notification,
  Profile,
  WorkArrangement,
} from './types'

// ---------------------------------------------------------------------------
// Timestamp helpers
//
// Dates are stored at UTC midnight so they round-trip exactly as the
// yyyy-MM-dd string the user entered, independent of the client timezone.
// ---------------------------------------------------------------------------

export function dateToTimestamp(date: string | null | undefined): string | null {
  if (!date) return null
  return `${date}T00:00:00.000Z`
}

export function dateTimeToTimestamp(date: string, time: string): string {
  return `${date}T${time}:00.000Z`
}

function toDateOnly(iso: string | null | undefined): string | null {
  if (!iso) return null
  return iso.slice(0, 10)
}

function toTimeOnly(iso: string | null | undefined): string {
  if (!iso) return '00:00'
  return iso.slice(11, 16)
}

// ---------------------------------------------------------------------------
// Row -> domain mappers
// ---------------------------------------------------------------------------

export interface ApplicationRow {
  id: string
  company: string
  job_title: string
  location: string | null
  work_type: WorkArrangement | null
  status: ApplicationStatus
  job_url: string | null
  applied_at: string | null
  follow_up_at: string | null
  salary: string | null
  description: string | null
  created_at: string
}

export function mapApplication(row: ApplicationRow): Application {
  return {
    id: row.id,
    company: row.company,
    title: row.job_title,
    location: row.location ?? '',
    workArrangement: row.work_type ?? 'remote',
    status: row.status,
    jobUrl: row.job_url ?? '',
    appliedDate: toDateOnly(row.applied_at),
    followUpDate: toDateOnly(row.follow_up_at),
    salary: row.salary ?? '',
    description: row.description ?? '',
    createdAt: row.created_at,
  }
}

export interface InterviewRow {
  id: string
  application_id: string
  interview_type: InterviewType
  scheduled_at: string | null
  duration_minutes: number | null
  interviewer: string | null
  notes: string | null
}

export function mapInterview(row: InterviewRow): Interview {
  return {
    id: row.id,
    applicationId: row.application_id,
    date: toDateOnly(row.scheduled_at) ?? '',
    time: toTimeOnly(row.scheduled_at),
    durationMinutes: row.duration_minutes ?? 60,
    type: row.interview_type ?? 'video',
    interviewer: row.interviewer ?? '',
    prepNotes: row.notes ?? '',
  }
}

export interface NoteRow {
  id: string
  content: string
  created_at: string
}

export function mapNote(row: NoteRow): Note {
  return { id: row.id, content: row.content, createdAt: row.created_at }
}

export interface ProfileRow {
  full_name: string | null
  email: string | null
  headline: string | null
  summary: string | null
  preferred_location: string | null
  work_arrangement: Profile['workArrangement'] | null
  skills: string[] | null
  timezone: string | null
}

export function mapProfile(row: ProfileRow): Profile {
  return {
    fullName: row.full_name ?? '',
    email: row.email ?? '',
    headline: row.headline ?? '',
    skills: Array.isArray(row.skills) ? row.skills : [],
    summary: row.summary ?? '',
    preferredLocation: row.preferred_location ?? '',
    workArrangement: row.work_arrangement ?? 'any',
  }
}

export interface NotificationRow {
  id: string
  title: string
  message: string | null
  href: string | null
  read_at: string | null
}

export function mapNotification(row: NotificationRow): Notification {
  return {
    id: row.id,
    title: row.title,
    description: row.message ?? '',
    href: row.href ?? '/dashboard',
    read: row.read_at !== null,
  }
}

export interface AnalysisRow {
  job_title: string | null
  analysis_result: Record<string, unknown> | null
  created_at: string | null
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((v): v is string => typeof v === 'string' && v.length > 0)
}

/**
 * Maps a stored analysis_result into the current display shape, tolerating
 * legacy records that used `matchingSkills`, `skillGaps`, and `recommendations`.
 * The database `created_at` value is used as `analysedAt`. Returns null when the
 * stored result is missing or has no usable summary.
 */
export function normalizeAnalysis(row: AnalysisRow): AiAnalysis | null {
  const raw = row.analysis_result
  if (!raw || typeof raw !== 'object') return null

  const summary = typeof raw.summary === 'string' ? raw.summary : ''
  if (!summary) return null

  return {
    summary,
    requiredSkills: asStringArray(raw.requiredSkills),
    preferredSkills: asStringArray(raw.preferredSkills),
    candidateMatches: asStringArray(raw.candidateMatches ?? raw.matchingSkills),
    potentialGaps: asStringArray(raw.potentialGaps ?? raw.skillGaps),
    interviewTopics: asStringArray(raw.interviewTopics),
    preparationTips: asStringArray(raw.preparationTips ?? raw.recommendations),
    jobTitle: row.job_title ?? '',
    analysedAt: row.created_at ?? '',
  }
}
