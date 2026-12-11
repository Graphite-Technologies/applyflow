export type ApplicationStatus = 'saved' | 'applied' | 'interview' | 'offer' | 'rejected'

export type WorkArrangement = 'remote' | 'hybrid' | 'onsite'

export type InterviewType = 'phone' | 'video' | 'technical' | 'behavioral' | 'onsite' | 'panel'

export interface Note {
  id: string
  content: string
  createdAt: string
}

export interface Application {
  id: string
  company: string
  title: string
  location: string
  workArrangement: WorkArrangement
  status: ApplicationStatus
  jobUrl: string
  appliedDate: string | null
  followUpDate: string | null
  salary: string
  description: string
  createdAt: string
}

export type ApplicationInput = Pick<
  Application,
  | 'company'
  | 'title'
  | 'location'
  | 'workArrangement'
  | 'status'
  | 'jobUrl'
  | 'appliedDate'
  | 'followUpDate'
  | 'salary'
  | 'description'
>

export interface Interview {
  id: string
  applicationId: string
  date: string
  time: string
  durationMinutes: number
  type: InterviewType
  interviewer: string
  prepNotes: string
}

export type InterviewInput = Omit<Interview, 'id'>

export interface Profile {
  fullName: string
  email: string
  headline: string
  skills: string[]
  summary: string
  preferredLocation: string
  workArrangement: WorkArrangement | 'any'
}

export interface Notification {
  id: string
  title: string
  description: string
  href: string
  read: boolean
}

/**
 * The authenticated user's identity, resolved server-side and injected into
 * client components via the AuthProvider. Never trust a browser-supplied id.
 */
export interface AuthUser {
  id: string
  email: string | null
  fullName: string | null
}

import type { AnalysisResult } from './validations/analysis'

export type { AnalysisResult }

/**
 * A saved analysis: the seven-field validated result plus the metadata the UI
 * needs to display it (job title and when it was produced).
 */
export interface AiAnalysis extends AnalysisResult {
  jobTitle: string
  analysedAt: string
}
