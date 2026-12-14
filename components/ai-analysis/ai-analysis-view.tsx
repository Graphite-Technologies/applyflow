'use client'

import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { AlertCircle, Loader2, RotateCcw, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { PageContainer, PageHeader } from '@/components/layout/page-header'
import { nowIso } from '@/lib/dates'
import { useApplications } from '@/lib/queries/applications'
import { useAnalyzeJob, useSaveAnalysis } from '@/lib/queries/mutations'
import { useProfile } from '@/lib/queries/profile'
import type { AiAnalysis, AnalysisResult } from '@/lib/types'
import { parseSkills } from '@/lib/utils'
import { AnalysisResults } from './analysis-results'

type Status = 'idle' | 'loading' | 'success' | 'error'
const MIN_DESCRIPTION = 80

export function AiAnalysisView() {
  const searchParams = useSearchParams()
  const applicationId = searchParams.get('applicationId') ?? ''
  const applicationsQuery = useApplications()
  const profileQuery = useProfile()
  const analyzeJob = useAnalyzeJob()
  const saveAnalysis = useSaveAnalysis()
  const applications = applicationsQuery.data ?? []
  const linked = applications.find((a) => a.id === applicationId)

  const [jobTitle, setJobTitle] = useState('')
  const [description, setDescription] = useState('')
  const [skills, setSkills] = useState('')
  const [errors, setErrors] = useState<{ jobTitle?: string; description?: string }>({})
  const [status, setStatus] = useState<Status>('idle')
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [analysedAt, setAnalysedAt] = useState('')
  const [targetAppId, setTargetAppId] = useState<string>('')

  useEffect(() => {
    if (!linked) return
    setJobTitle((v) => v || linked.title)
    setDescription((v) => v || linked.description)
    setTargetAppId((v) => v || linked.id)
  }, [linked])

  useEffect(() => {
    if (skills) return
    const profile = profileQuery.data?.profile
    if (profile) setSkills(profile.skills.join(', '))
  }, [profileQuery.data, skills])

  const appItems = applications.map((a) => ({ value: a.id, label: `${a.company} · ${a.title}` }))

  const analysis: AiAnalysis | null = useMemo(
    () => (result ? { ...result, jobTitle: jobTitle.trim(), analysedAt } : null),
    [result, jobTitle, analysedAt],
  )

  async function analyse(event?: React.FormEvent) {
    event?.preventDefault()
    const next: typeof errors = {}
    if (!jobTitle.trim()) next.jobTitle = 'Enter the job title.'
    if (description.trim().length < MIN_DESCRIPTION)
      next.description = `Paste the full job description (at least ${MIN_DESCRIPTION} characters).`
    setErrors(next)
    const first = Object.keys(next)[0]
    if (first) {
      document.getElementById(`analysis-${first}`)?.focus()
      return
    }

    setStatus('loading')
    setResult(null)
    try {
      const data = await analyzeJob.mutateAsync({
        jobTitle: jobTitle.trim(),
        description,
        candidateSkills: parseSkills(skills),
      })
      setResult(data)
      setAnalysedAt(nowIso())
      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  function handleSave() {
    if (!result || !targetAppId) return
    const app = applications.find((a) => a.id === targetAppId)
    saveAnalysis.mutate(
      {
        applicationId: targetAppId,
        jobTitle: jobTitle.trim(),
        company: app?.company ?? '',
        jobDescription: description,
        analysis: result,
      },
      {
        onSuccess: () =>
          toast.success('Analysis saved to application', {
            description: app ? `${app.company} · ${app.title}` : undefined,
          }),
        onError: (error) => toast.error('Could not save analysis', { description: error.message }),
      },
    )
  }

  return (
    <PageContainer>
      <PageHeader
        title="AI Job Analyser"
        description="Paste a job description to see the skills it asks for, how you match, and what to prepare."
      />

      <div className="grid items-start gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Job details</CardTitle>
            <CardDescription>Your skills are pre-filled from your profile.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={analyse} noValidate className="flex flex-col gap-6">
              <FieldGroup>
                <Field data-invalid={!!errors.jobTitle || undefined}>
                  <FieldLabel htmlFor="analysis-jobTitle">Job title</FieldLabel>
                  <Input
                    id="analysis-jobTitle"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="e.g. Senior Frontend Engineer"
                    aria-invalid={!!errors.jobTitle}
                    maxLength={120}
                  />
                  <FieldError>{errors.jobTitle}</FieldError>
                </Field>
                <Field data-invalid={!!errors.description || undefined}>
                  <FieldLabel htmlFor="analysis-description">Job description</FieldLabel>
                  <Textarea
                    id="analysis-description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Paste the full job description…"
                    className="min-h-48"
                    aria-invalid={!!errors.description}
                    maxLength={10000}
                  />
                  <FieldDescription>{description.trim().length} characters</FieldDescription>
                  <FieldError>{errors.description}</FieldError>
                </Field>
                <Field>
                  <FieldLabel htmlFor="analysis-skills">Your skills</FieldLabel>
                  <Textarea
                    id="analysis-skills"
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    placeholder="React, TypeScript, Testing…"
                    className="min-h-20"
                  />
                  <FieldDescription>Optional. Separate skills with commas.</FieldDescription>
                </Field>
              </FieldGroup>
              <Button type="submit" disabled={status === 'loading'}>
                {status === 'loading' ? <Loader2 className="animate-spin" /> : <Sparkles />}
                {status === 'loading' ? 'Analysing…' : 'Analyse job'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <section aria-label="Analysis results" aria-live="polite" aria-busy={status === 'loading'} className="flex flex-col gap-4 lg:col-span-3">
          {status === 'idle' && (
            <Empty className="rounded-xl border bg-card py-20">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Sparkles />
                </EmptyMedia>
                <EmptyTitle>No analysis yet</EmptyTitle>
                <EmptyDescription>Fill in the job details and select Analyse job.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}

          {status === 'loading' && (
            <div className="flex flex-col gap-4">
              <span className="sr-only">Analysing job description</span>
              <Skeleton className="h-32 rounded-xl" />
              <div className="grid gap-4 md:grid-cols-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-36 rounded-xl" />
                ))}
              </div>
            </div>
          )}

          {status === 'error' && (
            <Alert variant="destructive" className="bg-card">
              <AlertCircle />
              <AlertTitle>Analysis failed</AlertTitle>
              <AlertDescription>
                <p>We couldn&apos;t analyse this job description. Your inputs are still here — try again.</p>
                <Button variant="outline" size="sm" className="mt-3" onClick={() => void analyse()}>
                  <RotateCcw />
                  Retry
                </Button>
              </AlertDescription>
            </Alert>
          )}

          {status === 'success' && analysis && (
            <>
              <div className="flex flex-col gap-2 rounded-xl border bg-card p-3 sm:flex-row sm:flex-wrap sm:items-center">
                <label htmlFor="analysis-target" className="text-sm text-muted-foreground sm:shrink-0">
                  Save to
                </label>
                <Select items={appItems} value={targetAppId || null} onValueChange={(v) => setTargetAppId((v as string) ?? '')}>
                  <SelectTrigger id="analysis-target" className="w-full sm:min-w-40 sm:flex-1">
                    <SelectValue placeholder="Choose an application" />
                  </SelectTrigger>
                  <SelectContent>
                    {appItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button onClick={handleSave} disabled={!targetAppId || saveAnalysis.isPending}>
                  {saveAnalysis.isPending && <Loader2 className="animate-spin" />}
                  Save analysis
                </Button>
              </div>
              <AnalysisResults analysis={analysis} />
            </>
          )}
        </section>
      </div>
    </PageContainer>
  )
}
