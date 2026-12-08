import type { ApplicationStatus, InterviewType, WorkArrangement } from './types'

export const STATUSES: { value: ApplicationStatus; label: string }[] = [
  { value: 'saved', label: 'Saved' },
  { value: 'applied', label: 'Applied' },
  { value: 'interview', label: 'Interview' },
  { value: 'offer', label: 'Offer' },
  { value: 'rejected', label: 'Rejected' },
]

export const STATUS_LABEL: Record<ApplicationStatus, string> = {
  saved: 'Saved',
  applied: 'Applied',
  interview: 'Interview',
  offer: 'Offer',
  rejected: 'Rejected',
}

export const WORK_ARRANGEMENTS: { value: WorkArrangement; label: string }[] = [
  { value: 'remote', label: 'Remote' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'onsite', label: 'On-site' },
]

export const WORK_ARRANGEMENT_LABEL: Record<WorkArrangement, string> = {
  remote: 'Remote',
  hybrid: 'Hybrid',
  onsite: 'On-site',
}

export const INTERVIEW_TYPES: { value: InterviewType; label: string }[] = [
  { value: 'phone', label: 'Phone screen' },
  { value: 'video', label: 'Video call' },
  { value: 'technical', label: 'Technical' },
  { value: 'behavioral', label: 'Behavioural' },
  { value: 'panel', label: 'Panel' },
  { value: 'onsite', label: 'On-site' },
]

export const INTERVIEW_TYPE_LABEL: Record<InterviewType, string> = {
  phone: 'Phone screen',
  video: 'Video call',
  technical: 'Technical',
  behavioral: 'Behavioural',
  panel: 'Panel',
  onsite: 'On-site',
}
