export type ApplicationStatus = 'saved' | 'applied' | 'interview' | 'offer' | 'rejected'

export type WorkArrangement = 'remote' | 'hybrid' | 'onsite'

export type InterviewType = 'phone' | 'video' | 'technical' | 'behavioral' | 'onsite' | 'panel'

export interface Note {
  id: string
  content: string
  createdAt: string
}

export interface AiAnalysis {
  jobTitle: string
  summary: string
  requiredSkills: string[]
  preferredSkills: string[]
  matchingSkills: string[]
  skillGaps: string[]
  interviewTopics: string[]
  recommendations: string[]
  matchScore: number
  analysedAt: string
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
  notes: Note[]
  analysis: AiAnalysis | null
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
