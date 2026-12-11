'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  createApplication,
  deleteApplication,
  updateApplication,
  updateApplicationStatus,
} from '@/lib/mutations/applications'
import { createInterview, deleteInterview } from '@/lib/mutations/interviews'
import { createNote, deleteNote } from '@/lib/mutations/notes'
import { updateProfile, updateTimezone, updateNotificationPreferences } from '@/lib/mutations/profile'
import { markAllNotificationsRead, markNotificationRead } from '@/lib/mutations/notifications'
import { saveAnalysis } from '@/lib/mutations/analysis'
import { analyzeJob } from '@/lib/mutations/analyze'
import type { Application } from '@/lib/types'
import { applicationKeys } from './applications'
import { interviewKeys } from './interviews'
import { noteKeys } from './notes'
import { profileKeys } from './profile'
import { notificationKeys } from './notifications'
import { analysisKeys } from './analysis'

type ServerResult<T> = { data: T | null; error: string | null }

function unwrap<T>(result: ServerResult<T>): T {
  if (result.error) throw new Error(result.error)
  if (result.data === null) throw new Error('Operation returned no data')
  return result.data
}

function unwrapVoid(result: ServerResult<null>): null {
  if (result.error) throw new Error(result.error)
  return null
}

// Applications --------------------------------------------------------------

export function useCreateApplication() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: unknown) => createApplication(input).then(unwrap),
    onSuccess: () => qc.invalidateQueries({ queryKey: applicationKeys.all }),
  })
}

export function useUpdateApplication() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: unknown }) => updateApplication(id, input).then(unwrap),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: applicationKeys.all })
      qc.invalidateQueries({ queryKey: applicationKeys.detail(id) })
    },
  })
}

export function useDeleteApplication() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteApplication(id).then(unwrapVoid),
    onSuccess: () => qc.invalidateQueries({ queryKey: applicationKeys.all }),
  })
}

export function useUpdateApplicationStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: unknown }) => updateApplicationStatus(id, status).then(unwrap),
    onMutate: async ({ id, status }) => {
      await qc.cancelQueries({ queryKey: applicationKeys.all })
      const previous = qc.getQueryData<Application[]>(applicationKeys.all)
      qc.setQueryData<Application[]>(applicationKeys.all, (old) =>
        old ? old.map((a) => (a.id === id ? { ...a, status: status as Application['status'] } : a)) : old,
      )
      return { previous }
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) qc.setQueryData(applicationKeys.all, context.previous)
    },
    onSettled: (_data, _error, { id }) => {
      qc.invalidateQueries({ queryKey: applicationKeys.all })
      qc.invalidateQueries({ queryKey: applicationKeys.detail(id) })
    },
  })
}

// Interviews ----------------------------------------------------------------

export function useCreateInterview() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: unknown) => createInterview(input).then(unwrap),
    onSuccess: () => qc.invalidateQueries({ queryKey: interviewKeys.all }),
  })
}

export function useDeleteInterview() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteInterview(id).then(unwrapVoid),
    onSuccess: () => qc.invalidateQueries({ queryKey: interviewKeys.all }),
  })
}

// Notes ---------------------------------------------------------------------

export function useCreateNote() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ applicationId, content }: { applicationId: string; content: string }) =>
      createNote({ applicationId, content }).then(unwrap),
    onSuccess: (_, { applicationId }) => qc.invalidateQueries({ queryKey: noteKeys.byApplication(applicationId) }),
  })
}

export function useDeleteNote(applicationId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteNote(id).then(unwrapVoid),
    onSuccess: () => qc.invalidateQueries({ queryKey: noteKeys.byApplication(applicationId) }),
  })
}

// Profile -------------------------------------------------------------------

export function useUpdateProfile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: unknown) => updateProfile(input).then(unwrap),
    onSuccess: () => qc.invalidateQueries({ queryKey: profileKeys.all }),
  })
}

export function useUpdateTimezone() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: unknown) => updateTimezone(input).then(unwrapVoid),
    onSuccess: () => qc.invalidateQueries({ queryKey: profileKeys.all }),
  })
}

export function useUpdateNotificationPreferences() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: unknown) => updateNotificationPreferences(input).then(unwrapVoid),
    onSuccess: () => qc.invalidateQueries({ queryKey: profileKeys.all }),
  })
}

// Notifications -------------------------------------------------------------

export function useMarkNotificationRead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => markNotificationRead(id).then(unwrapVoid),
    onSuccess: () => qc.invalidateQueries({ queryKey: notificationKeys.all }),
  })
}

export function useMarkAllNotificationsRead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => markAllNotificationsRead().then(unwrapVoid),
    onSuccess: () => qc.invalidateQueries({ queryKey: notificationKeys.all }),
  })
}

// Analysis ------------------------------------------------------------------

export function useAnalyzeJob() {
  return useMutation({
    mutationFn: (input: unknown) => analyzeJob(input).then(unwrap),
  })
}

export function useSaveAnalysis() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: { applicationId: string } & Record<string, unknown>) => saveAnalysis(input).then(unwrapVoid),
    onSuccess: (_, { applicationId }) => qc.invalidateQueries({ queryKey: analysisKeys.byApplication(applicationId) }),
  })
}
