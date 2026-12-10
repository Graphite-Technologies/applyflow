'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { AlertCircle, Loader2, RotateCcw, Save, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { PageContainer, PageHeader } from '@/components/layout/page-header'
import { parseSkills, runMockAnalysis } from '@/lib/mock-analysis'
import { useApplications } from '@/lib/queries/applications'
import { useSaveAnalysis } from '@/lib/queries/mutations'
import { useProfile } from '@/lib/queries/profile'
import type { AiAnalysis } from '@/lib/types'
import { AnalysisResults } from './analysis-results'

type Status = 'idle' | 'loading' | 'success' | 'error'
const MIN_DESCRIPTION = 80

export function AiAnalysisView() {
  const searchParams = useSearchParams()
  const applicationId = searchParams.get('applicationId') ?? ''
  const applicationsQuery = useApplications()
  const profileQuery = useProfile()
  const saveAnalysis = useSaveAnalysis()
  const applications = applicationsQuery.data ?? []
  const linked = applications.find((a) => a.id === applicationId)

  const [jobTitle, setJobTitle] = useState('')
  const [description, setDescription] = useState('')
  const [skills, setSkills] = useState('')
  const [simulateFailure, setSimulateFailure] = useState(false)
  const [errors, setErrors] = useState<{ jobTitle?: string; description?: string; skills?: string }>({})
  const [status, setStatus] = useState<Status>('idle')
  const [result, setResult] = useState<AiAnalysis | null>(null)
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

  async function analyse(event?: React.FormEvent) {
    event?.preventDefault()
    const next: typeof errors = {}
    if (!jobTitle.trim()) next.jobTitle = 'Enter the job title.'
    if (description.trim().length < MIN_DESCRIPTION)
      next.description = `Paste the full job description (at least ${MIN_DESCRIPTION} characters).`
    if (parseSkills(skills).length === 0) next.skills = 'Add at least one skill, separated by commas.'
    setErrors(next)
    const first = Object.keys(next)[0]
    if (first) {
      document.getElementById(`analysis-${first}`)?.focus()
      return
    }

    setStatus('loading')
    setResult(null)
    await new Promise((r) => setTimeout(r, 1400))
    if (simulateFailure) {
      setStatus('error')
      return
    }
    setResult(runMockAnalysis(jobTitle, description, parseSkills(skills)))
    setStatus('success')
  }

  function handleSave() {
    if (!result || !targetAppId) return
    const app = applications.find((a) => a.id === targetAppId)
    saveAnalysis.mutate(
      {
        applicationId: targetAppId,
        jobTitle: result.jobTitle,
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
                <Field data-invalid={!!errors.skills || undefined}>
                  <FieldLabel htmlFor="analysis-skills">Your skills</FieldLabel>
                  <Textarea
                    id="analysis-skills"
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    placeholder="React, TypeScript, Testing…"
                    className="min-h-20"
                    aria-invalid={!!errors.skills}
                  />
                  <FieldDescription>Separate skills with commas.</FieldDescription>
                  <FieldError>{errors.skills}</FieldError>
                </Field>
                <Field orientation="horizontal" className="rounded-lg border border-dashed p-3">
                  <Switch id="analysis-fail" checked={simulateFailure} onCheckedChange={setSimulateFailure} />
                  <FieldLabel htmlFor="analysis-fail" className="font-normal text-muted-foreground">
                    Demo: simulate a failed request
                  </FieldLabel>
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
                <EmptyDescription>
                  Fill in the job details and select Analyse job. Results use illustrative sample data.
                </EmptyDescription>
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
                <p>We couldn&apos;t reach the analysis service. Your inputs are still here — try again.</p>
                <Button variant="outline" size="sm" className="mt-3" onClick={() => { setSimulateFailure(false); void analyse() }}>
                  <RotateCcw />
                  Retry
                </Button>
              </AlertDescription>
            </Alert>
          )}

          {status === 'success' && result && (
            <>
              <div className="flex flex-col gap-2 rounded-xl border bg-card p-3 sm:flex-row sm:items-center">
                <label htmlFor="analysis-target" className="text-sm text-muted-foreground sm:shrink-0">
                  Save to
                </label>
                <Select items={appItems} value={targetAppId || null} onValueChange={(v) => setTargetAppId((v as string) ?? '')}>
                  <SelectTrigger id="analysis-target" className="w-full sm:flex-1">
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
              <AnalysisResults analysis={result} />
            </>
          )}
        </section>
      </div>
    </PageContainer>
  )
}
