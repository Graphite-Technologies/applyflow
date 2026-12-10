'use client'

import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { INTERVIEW_TYPES } from '@/lib/constants'
import { daysFromToday, formatDate, formatTime } from '@/lib/dates'
import { useApplications } from '@/lib/queries/applications'
import { useCreateInterview } from '@/lib/queries/mutations'
import type { InterviewType } from '@/lib/types'

const DURATIONS = [15, 30, 45, 60, 90, 120].map((m) => ({ value: String(m), label: `${m} minutes` }))

interface FormState {
  applicationId: string
  date: string
  time: string
  durationMinutes: string
  type: InterviewType
  interviewer: string
  prepNotes: string
}

type Errors = Partial<Record<keyof FormState, string>>

export function ScheduleInterviewDialog({
  open,
  onOpenChange,
  defaultApplicationId,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultApplicationId?: string
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Schedule interview</DialogTitle>
          <DialogDescription>Add an upcoming interview so you can prepare and get reminders.</DialogDescription>
        </DialogHeader>
        {open && (
          <ScheduleInterviewForm defaultApplicationId={defaultApplicationId} onDone={() => onOpenChange(false)} />
        )}
      </DialogContent>
    </Dialog>
  )
}

function ScheduleInterviewForm({
  defaultApplicationId,
  onDone,
}: {
  defaultApplicationId?: string
  onDone: () => void
}) {
  const applicationsQuery = useApplications()
  const createInterview = useCreateInterview()
  const applications = applicationsQuery.data ?? []
  const activeApps = applications.filter((a) => a.status !== 'rejected' || a.id === defaultApplicationId)
  const appItems = activeApps.map((a) => ({ value: a.id, label: `${a.company} · ${a.title}` }))

  const [values, setValues] = useState<FormState>({
    applicationId: defaultApplicationId ?? '',
    date: daysFromToday(3),
    time: '10:00',
    durationMinutes: '60',
    type: 'video',
    interviewer: '',
    prepNotes: '',
  })
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const next: Errors = {}
    if (!values.applicationId) next.applicationId = 'Choose the application this interview is for.'
    if (!values.date) next.date = 'Pick a date.'
    if (!/^\d{2}:\d{2}$/.test(values.time)) next.time = 'Pick a time.'
    setErrors(next)
    const first = Object.keys(next)[0]
    if (first) {
      document.getElementById(`interview-${first}`)?.focus()
      return
    }
    setSubmitting(true)
    try {
      await createInterview.mutateAsync({
        applicationId: values.applicationId,
        date: values.date,
        time: values.time,
        durationMinutes: Number(values.durationMinutes),
        type: values.type,
        interviewer: values.interviewer.trim(),
        prepNotes: values.prepNotes.trim(),
      })
      const app = applications.find((a) => a.id === values.applicationId)
      toast.success('Interview scheduled', {
        description: `${app?.company ?? 'Interview'} · ${formatDate(values.date, 'EEE d MMM')} at ${formatTime(values.time)}`,
      })
      onDone()
    } catch (error) {
      toast.error('Could not schedule interview', { description: (error as Error).message })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <FieldGroup className="grid gap-4 sm:grid-cols-2">
        <Field data-invalid={!!errors.applicationId || undefined} className="sm:col-span-2">
          <FieldLabel htmlFor="interview-applicationId">Application</FieldLabel>
          <Select items={appItems} value={values.applicationId || null} onValueChange={(v) => v && set('applicationId', v as string)}>
            <SelectTrigger id="interview-applicationId" className="w-full" aria-invalid={!!errors.applicationId}>
              <SelectValue placeholder="Select an application" />
            </SelectTrigger>
            <SelectContent>
              {appItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError>{errors.applicationId}</FieldError>
        </Field>
        <Field data-invalid={!!errors.date || undefined}>
          <FieldLabel htmlFor="interview-date">Date</FieldLabel>
          <Input id="interview-date" type="date" value={values.date} onChange={(e) => set('date', e.target.value)} aria-invalid={!!errors.date} />
          <FieldError>{errors.date}</FieldError>
        </Field>
        <Field data-invalid={!!errors.time || undefined}>
          <FieldLabel htmlFor="interview-time">Time</FieldLabel>
          <Input id="interview-time" type="time" value={values.time} onChange={(e) => set('time', e.target.value)} aria-invalid={!!errors.time} />
          <FieldError>{errors.time}</FieldError>
        </Field>
        <Field>
          <FieldLabel htmlFor="interview-type">Interview type</FieldLabel>
          <Select items={INTERVIEW_TYPES} value={values.type} onValueChange={(v) => v && set('type', v as InterviewType)}>
            <SelectTrigger id="interview-type" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {INTERVIEW_TYPES.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel htmlFor="interview-durationMinutes">Duration</FieldLabel>
          <Select items={DURATIONS} value={values.durationMinutes} onValueChange={(v) => v && set('durationMinutes', v as string)}>
            <SelectTrigger id="interview-durationMinutes" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DURATIONS.map((d) => (
                <SelectItem key={d.value} value={d.value}>
                  {d.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field className="sm:col-span-2">
          <FieldLabel htmlFor="interview-interviewer">Interviewer</FieldLabel>
          <Input
            id="interview-interviewer"
            value={values.interviewer}
            onChange={(e) => set('interviewer', e.target.value)}
            placeholder="e.g. Sam Patel, Staff Engineer"
            maxLength={120}
          />
        </Field>
        <Field className="sm:col-span-2">
          <FieldLabel htmlFor="interview-prepNotes">Preparation notes</FieldLabel>
          <Textarea
            id="interview-prepNotes"
            value={values.prepNotes}
            onChange={(e) => set('prepNotes', e.target.value)}
            placeholder="Topics to revise, questions to ask, links…"
            className="min-h-24"
            maxLength={2000}
          />
        </Field>
      </FieldGroup>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onDone} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting && <Loader2 className="animate-spin" />}
          Schedule interview
        </Button>
      </div>
    </form>
  )
}
