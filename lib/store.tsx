'use client'

import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { mockApplications, mockInterviews, mockNotifications, mockProfile } from './mock-data'
import { TODAY, nowIso } from './dates'
import type {
  AiAnalysis,
  Application,
  ApplicationInput,
  ApplicationStatus,
  Interview,
  InterviewInput,
  Notification,
  Profile,
} from './types'

interface AppStore {
  applications: Application[]
  interviews: Interview[]
  profile: Profile
  notifications: Notification[]
  getApplication: (id: string) => Application | undefined
  addApplication: (input: ApplicationInput) => Application
  updateApplication: (id: string, input: Partial<ApplicationInput>) => void
  deleteApplication: (id: string) => void
  setStatus: (id: string, status: ApplicationStatus) => void
  addNote: (id: string, content: string) => void
  deleteNote: (id: string, noteId: string) => void
  saveAnalysis: (id: string, analysis: AiAnalysis) => void
  addInterview: (input: InterviewInput) => Interview
  deleteInterview: (id: string) => void
  updateProfile: (profile: Profile) => void
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
}

const AppStoreContext = createContext<AppStore | null>(null)

function createId(prefix: string) {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`
}

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [applications, setApplications] = useState<Application[]>(mockApplications)
  const [interviews, setInterviews] = useState<Interview[]>(mockInterviews)
  const [profile, setProfile] = useState<Profile>(mockProfile)
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications)

  const patch = useCallback((id: string, fn: (app: Application) => Application) => {
    setApplications((prev) => prev.map((app) => (app.id === id ? fn(app) : app)))
  }, [])

  const getApplication = useCallback(
    (id: string) => applications.find((app) => app.id === id),
    [applications],
  )

  const addApplication = useCallback((input: ApplicationInput) => {
    const app: Application = {
      ...input,
      id: createId('app'),
      notes: [],
      analysis: null,
      createdAt: nowIso(),
    }
    setApplications((prev) => [app, ...prev])
    return app
  }, [])

  const updateApplication = useCallback(
    (id: string, input: Partial<ApplicationInput>) => patch(id, (app) => ({ ...app, ...input })),
    [patch],
  )

  const deleteApplication = useCallback((id: string) => {
    setApplications((prev) => prev.filter((app) => app.id !== id))
    setInterviews((prev) => prev.filter((interview) => interview.applicationId !== id))
  }, [])

  const setStatus = useCallback(
    (id: string, status: ApplicationStatus) =>
      patch(id, (app) => ({
        ...app,
        status,
        appliedDate:
          status !== 'saved' && !app.appliedDate ? TODAY : app.appliedDate,
      })),
    [patch],
  )

  const addNote = useCallback(
    (id: string, content: string) =>
      patch(id, (app) => ({
        ...app,
        notes: [...app.notes, { id: createId('note'), content, createdAt: nowIso() }],
      })),
    [patch],
  )

  const deleteNote = useCallback(
    (id: string, noteId: string) =>
      patch(id, (app) => ({ ...app, notes: app.notes.filter((note) => note.id !== noteId) })),
    [patch],
  )

  const saveAnalysis = useCallback(
    (id: string, analysis: AiAnalysis) => patch(id, (app) => ({ ...app, analysis })),
    [patch],
  )

  const addInterview = useCallback(
    (input: InterviewInput) => {
      const interview: Interview = { ...input, id: createId('int') }
      setInterviews((prev) => [...prev, interview])
      patch(input.applicationId, (app) =>
        app.status === 'saved' || app.status === 'applied' ? { ...app, status: 'interview' } : app,
      )
      return interview
    },
    [patch],
  )

  const deleteInterview = useCallback((id: string) => {
    setInterviews((prev) => prev.filter((interview) => interview.id !== id))
  }, [])

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
  }, [])

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }, [])

  const value = useMemo<AppStore>(
    () => ({
      applications,
      interviews,
      profile,
      notifications,
      getApplication,
      addApplication,
      updateApplication,
      deleteApplication,
      setStatus,
      addNote,
      deleteNote,
      saveAnalysis,
      addInterview,
      deleteInterview,
      updateProfile: setProfile,
      markNotificationRead,
      markAllNotificationsRead,
    }),
    [
      applications,
      interviews,
      profile,
      notifications,
      getApplication,
      addApplication,
      updateApplication,
      deleteApplication,
      setStatus,
      addNote,
      deleteNote,
      saveAnalysis,
      addInterview,
      deleteInterview,
      markNotificationRead,
      markAllNotificationsRead,
    ],
  )

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>
}

export function useAppStore() {
  const ctx = useContext(AppStoreContext)
  if (!ctx) throw new Error('useAppStore must be used within AppStoreProvider')
  return ctx
}
