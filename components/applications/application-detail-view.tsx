'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, CalendarPlus, ExternalLink, FileSearch, Loader2, Pencil, Sparkles, Trash2 } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AnalysisResults } from '@/components/ai-analysis/analysis-results'
import { InterviewCard } from '@/components/interviews/interview-card'
import { ScheduleInterviewDialog } from '@/components/interviews/schedule-interview-dialog'
import { PageContainer, PageHeader } from '@/components/layout/page-header'
import { WORK_ARRANGEMENT_LABEL } from '@/lib/constants'
import { formatDate } from '@/lib/dates'
import { useToday } from '@/lib/hooks/use-today'
import { useApplication } from '@/lib/queries/applications'
import { useAnalysis } from '@/lib/queries/analysis'
import { useInterviews } from '@/lib/queries/interviews'
import { useNotes } from '@/lib/queries/notes'
import { DeleteApplicationDialog, EditApplicationDialog } from './application-dialogs'
import { NotesTimeline } from './notes-timeline'
import { StatusSelect } from './status-select'

export function ApplicationDetailView({ id }: { id: string }) {
  const router = useRouter()
  const applicationQuery = useApplication(id)
  const interviewsQuery = useInterviews()
  const notesQuery = useNotes(id)
  const analysisQuery = useAnalysis(id)
  const today = useToday()
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [scheduleOpen, setScheduleOpen] = useState(false)

  if (applicationQuery.isLoading) {
    return (
      <PageContainer>
        <Skeleton className="h-40 w-full" />
      </PageContainer>
    )
  }

  if (applicationQuery.isError) {
    return (
      <PageContainer>
        <Empty className="rounded-xl border bg-card py-20">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileSearch />
            </EmptyMedia>
            <EmptyTitle>Could not load application</EmptyTitle>
            <EmptyDescription>Something went wrong. Refresh to try again.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link href="/dashboard/applications" className={buttonVariants()}>Back to applications</Link>
          </EmptyContent>
        </Empty>
      </PageContainer>
    )
  }

  const app = applicationQuery.data
  if (!app) {
    return (
      <PageContainer>
        <Empty className="rounded-xl border bg-card py-20">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileSearch />
            </EmptyMedia>
            <EmptyTitle>Application not found</EmptyTitle>
            <EmptyDescription>It may have been deleted, or the link is incorrect.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link href="/dashboard/applications" className={buttonVariants()}>Back to applications</Link>
          </EmptyContent>
        </Empty>
      </PageContainer>
    )
  }

  const appInterviews = (interviewsQuery.data ?? [])
    .filter((i) => i.applicationId === app.id)
    .sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`))
  const noteCount = notesQuery.data?.length ?? 0
  const analysis = analysisQuery.data ?? null

  const details = [
    { label: 'Location', value: app.location || '—' },
    { label: 'Work arrangement', value: WORK_ARRANGEMENT_LABEL[app.workArrangement] },
    { label: 'Applied', value: formatDate(app.appliedDate) },
    { label: 'Follow-up', value: formatDate(app.followUpDate) },
    { label: 'Salary', value: app.salary || '—' },
  ]

  return (
    <PageContainer>
      <PageHeader
        eyebrow={
          <Link href="/dashboard/applications" className={buttonVariants({ variant: 'ghost', size: 'sm', className: '-ml-2.5 w-fit text-muted-foreground' })}>
            <ArrowLeft />
            Applications
          </Link>
        }
        title={app.title}
        description={<span className="text-base text-foreground">{app.company}</span>}
        actions={
          <>
            <Button variant="outline" onClick={() => setEditOpen(true)}>
              <Pencil />
              Edit
            </Button>
            <Button variant="outline" onClick={() => setScheduleOpen(true)}>
              <CalendarPlus />
              Schedule interview
            </Button>
            <Button variant="ghost" size="icon" aria-label="Delete application" onClick={() => setDeleteOpen(true)}>
              <Trash2 />
            </Button>
          </>
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <Card className="lg:order-last">
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <span className="text-sm text-muted-foreground" id="detail-status-label">
                Status
              </span>
              <StatusSelect application={app} className="w-full" />
            </div>
            <dl className="flex flex-col divide-y text-sm">
              {details.map((d) => (
                <div key={d.label} className="flex justify-between gap-4 py-2.5 first:pt-0">
                  <dt className="text-muted-foreground">{d.label}</dt>
                  <dd className="text-right font-medium text-foreground tabular-nums">{d.value}</dd>
                </div>
              ))}
            </dl>
            {app.jobUrl ? (
              <a href={app.jobUrl} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: 'outline', className: 'w-full' })}>
                View job posting
                <ExternalLink />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            ) : (
              <p className="text-sm text-muted-foreground">No job URL saved.</p>
            )}
          </CardContent>
        </Card>

        <div className="min-w-0 lg:col-span-2">
          <Tabs defaultValue="overview" className="gap-4">
            <TabsList className="w-full overflow-x-auto sm:w-fit">
              <TabsTrigger value="overview">Description</TabsTrigger>
              <TabsTrigger value="notes">Notes ({noteCount})</TabsTrigger>
              <TabsTrigger value="analysis">AI analysis</TabsTrigger>
              <TabsTrigger value="interviews">Interviews ({appInterviews.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="overview">
              <Card>
                <CardHeader>
                  <CardTitle>Job description</CardTitle>
                </CardHeader>
                <CardContent>
                  {app.description ? (
                    <p className="text-sm leading-relaxed whitespace-pre-line text-foreground">{app.description}</p>
                  ) : (
                    <p className="text-sm text-muted-foreground">No description saved. Edit the application to paste it in.</p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notes">
              <Card>
                <CardHeader>
                  <CardTitle>Notes timeline</CardTitle>
                </CardHeader>
                <CardContent>
                  <NotesTimeline application={app} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="analysis">
              {analysisQuery.isLoading ? (
                <Card>
                  <CardContent>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Loader2 className="animate-spin" />
                      Loading analysis…
                    </div>
                  </CardContent>
                </Card>
              ) : analysis ? (
                <div className="flex flex-col gap-3">
                  <div className="flex justify-end">
                    <Link href={`/dashboard/ai-analysis?applicationId=${app.id}`} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                      <Sparkles />
                      Re-run analysis
                    </Link>
                  </div>
                  <AnalysisResults analysis={analysis} />
                </div>
              ) : (
                <Empty className="rounded-xl border bg-card py-14">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <Sparkles />
                    </EmptyMedia>
                    <EmptyTitle>No saved analysis</EmptyTitle>
                    <EmptyDescription>Analyse this job description to see skill matches and interview topics.</EmptyDescription>
                  </EmptyHeader>
                  <EmptyContent>
                    <Link href={`/dashboard/ai-analysis?applicationId=${app.id}`} className={buttonVariants()}>
                      <Sparkles />
                      Analyse with AI
                    </Link>
                  </EmptyContent>
                </Empty>
              )}
            </TabsContent>

            <TabsContent value="interviews">
              {appInterviews.length === 0 ? (
                <Empty className="rounded-xl border bg-card py-14">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <CalendarPlus />
                    </EmptyMedia>
                    <EmptyTitle>No interviews yet</EmptyTitle>
                    <EmptyDescription>Schedule an interview to keep prep notes and reminders together.</EmptyDescription>
                  </EmptyHeader>
                  <EmptyContent>
                    <Button onClick={() => setScheduleOpen(true)}>
                      <CalendarPlus />
                      Schedule interview
                    </Button>
                  </EmptyContent>
                </Empty>
              ) : (
                <div className="flex flex-col gap-3">
                  {appInterviews.map((i) => (
                    <InterviewCard key={i.id} interview={i} past={today !== null && i.date < today} />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <EditApplicationDialog application={app} open={editOpen} onOpenChange={setEditOpen} />
      <DeleteApplicationDialog
        application={app}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onDeleted={() => router.push('/dashboard/applications')}
      />
      <ScheduleInterviewDialog open={scheduleOpen} onOpenChange={setScheduleOpen} defaultApplicationId={app.id} />
    </PageContainer>
  )
}
