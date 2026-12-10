'use client'

import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { STATUSES, WORK_ARRANGEMENTS } from '@/lib/constants'
import { todayIso } from '@/lib/dates'
import type { ApplicationInput, ApplicationStatus, WorkArrangement } from '@/lib/types'
import { cn } from '@/lib/utils'

export const emptyApplication: ApplicationInput = {
  company: '',
  title: '',
  location: '',
  workArrangement: 'hybrid',
  status: 'applied',
  jobUrl: '',
  appliedDate: todayIso(),
  followUpDate: null,
  salary: '',
  description: '',
}

type Errors = Partial<Record<keyof ApplicationInput, string>>

function validate(values: ApplicationInput): Errors {
  const errors: Errors = {}
  if (!values.company.trim()) errors.company = 'Company is required.'
  if (!values.title.trim()) errors.title = 'Job title is required.'
  if (values.jobUrl.trim()) {
    try {
      const url = new URL(values.jobUrl.trim())
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error()
    } catch {
      errors.jobUrl = 'Enter a valid URL starting with http:// or https://'
    }
  }
  if (values.appliedDate && values.followUpDate && values.followUpDate < values.appliedDate) {
    errors.followUpDate = 'Follow-up date must be on or after the applied date.'
  }
  if (values.description.length > 10000) errors.description = 'Keep the description under 10,000 characters.'
  return errors
}

export function ApplicationForm({
  initialValues = emptyApplication,
  submitLabel,
  onSubmit,
  onCancel,
  idPrefix = 'app',
  compact = false,
}: {
  initialValues?: ApplicationInput
  submitLabel: string
  onSubmit: (values: ApplicationInput) => void | Promise<void>
  onCancel?: () => void
  idPrefix?: string
  compact?: boolean
}) {
  const [values, setValues] = useState<ApplicationInput>(initialValues)
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)

  function set<K extends keyof ApplicationInput>(key: K, value: ApplicationInput[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)
    const firstInvalid = Object.keys(nextErrors)[0]
    if (firstInvalid) {
      document.getElementById(`${idPrefix}-${firstInvalid}`)?.focus()
      return
    }
    setSubmitting(true)
    try {
      await onSubmit({
        ...values,
        company: values.company.trim(),
        title: values.title.trim(),
        location: values.location.trim(),
        jobUrl: values.jobUrl.trim(),
        salary: values.salary.trim(),
        appliedDate: values.status === 'saved' ? values.appliedDate || null : values.appliedDate || todayIso(),
        followUpDate: values.followUpDate || null,
      })
    } finally {
      setSubmitting(false)
    }
  }

  const id = (key: string) => `${idPrefix}-${key}`

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <FieldGroup className={cn('grid gap-4', compact ? 'sm:grid-cols-2' : 'md:grid-cols-2')}>
        <Field data-invalid={!!errors.company || undefined}>
          <FieldLabel htmlFor={id('company')}>Company</FieldLabel>
          <Input
            id={id('company')}
            value={values.company}
            onChange={(e) => set('company', e.target.value)}
            placeholder="e.g. Linear"
            aria-invalid={!!errors.company}
            autoComplete="organization"
            maxLength={120}
          />
          <FieldError>{errors.company}</FieldError>
        </Field>
        <Field data-invalid={!!errors.title || undefined}>
          <FieldLabel htmlFor={id('title')}>Job title</FieldLabel>
          <Input
            id={id('title')}
            value={values.title}
            onChange={(e) => set('title', e.target.value)}
            placeholder="e.g. Senior Frontend Engineer"
            aria-invalid={!!errors.title}
            maxLength={160}
          />
          <FieldError>{errors.title}</FieldError>
        </Field>
        <Field>
          <FieldLabel htmlFor={id('location')}>Location</FieldLabel>
          <Input
            id={id('location')}
            value={values.location}
            onChange={(e) => set('location', e.target.value)}
            placeholder="e.g. London, UK"
            maxLength={120}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={id('workArrangement')}>Work arrangement</FieldLabel>
          <Select
            items={WORK_ARRANGEMENTS}
            value={values.workArrangement}
            onValueChange={(v) => v && set('workArrangement', v as WorkArrangement)}
          >
            <SelectTrigger id={id('workArrangement')} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {WORK_ARRANGEMENTS.map((w) => (
                <SelectItem key={w.value} value={w.value}>
                  {w.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel htmlFor={id('status')}>Status</FieldLabel>
          <Select
            items={STATUSES}
            value={values.status}
            onValueChange={(v) => v && set('status', v as ApplicationStatus)}
          >
            <SelectTrigger id={id('status')} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUSES.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel htmlFor={id('salary')}>Salary range</FieldLabel>
          <Input
            id={id('salary')}
            value={values.salary}
            onChange={(e) => set('salary', e.target.value)}
            placeholder="e.g. £80k – £95k"
            maxLength={60}
          />
        </Field>
        <Field data-invalid={!!errors.jobUrl || undefined} className={compact ? 'sm:col-span-2' : 'md:col-span-2'}>
          <FieldLabel htmlFor={id('jobUrl')}>Job posting URL</FieldLabel>
          <Input
            id={id('jobUrl')}
            type="url"
            inputMode="url"
            value={values.jobUrl}
            onChange={(e) => set('jobUrl', e.target.value)}
            placeholder="https://"
            aria-invalid={!!errors.jobUrl}
            maxLength={500}
          />
          <FieldError>{errors.jobUrl}</FieldError>
        </Field>
        <Field>
          <FieldLabel htmlFor={id('appliedDate')}>Date applied</FieldLabel>
          <Input
            id={id('appliedDate')}
            type="date"
            value={values.appliedDate ?? ''}
            onChange={(e) => set('appliedDate', e.target.value || null)}
          />
        </Field>
        <Field data-invalid={!!errors.followUpDate || undefined}>
          <FieldLabel htmlFor={id('followUpDate')}>Follow-up date</FieldLabel>
          <Input
            id={id('followUpDate')}
            type="date"
            value={values.followUpDate ?? ''}
            onChange={(e) => set('followUpDate', e.target.value || null)}
            aria-invalid={!!errors.followUpDate}
          />
          <FieldError>{errors.followUpDate}</FieldError>
        </Field>
        <Field data-invalid={!!errors.description || undefined} className={compact ? 'sm:col-span-2' : 'md:col-span-2'}>
          <FieldLabel htmlFor={id('description')}>Job description</FieldLabel>
          <Textarea
            id={id('description')}
            value={values.description}
            onChange={(e) => set('description', e.target.value)}
            placeholder="Paste the job description so you can analyse it later."
            className={compact ? 'min-h-24' : 'min-h-48'}
            aria-invalid={!!errors.description}
          />
          <FieldError>{errors.description}</FieldError>
        </Field>
      </FieldGroup>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={submitting}>
          {submitting && <Loader2 className="animate-spin" />}
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
