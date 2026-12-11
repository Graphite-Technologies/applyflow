'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { InterviewDateTile } from '@/components/interviews/interview-card'
import { INTERVIEW_TYPE_LABEL } from '@/lib/constants'
import { formatTime, relativeDayLabel } from '@/lib/dates'
import { useToday } from '@/lib/hooks/use-today'
import { useApplications } from '@/lib/queries/applications'
import { useInterviews } from '@/lib/queries/interviews'

export function UpcomingInterviews() {
  const interviewsQuery = useInterviews()
  const applicationsQuery = useApplications()
  const today = useToday()
  const interviews = interviewsQuery.data ?? []
  const applications = applicationsQuery.data ?? []
  const loading = interviewsQuery.isLoading || applicationsQuery.isLoading
  const upcoming = interviews
    .filter((i) => today !== null && i.date >= today)
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
    .slice(0, 4)

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Upcoming interviews</CardTitle>
        <CardDescription>Your next conversations.</CardDescription>
        <CardAction>
          <Link href="/dashboard/interviews" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
            All
            <ArrowRight />
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="py-6 text-center text-sm text-muted-foreground">Loading…</p>
        ) : upcoming.length === 0 ? (
          <Empty className="border py-8">
            <EmptyHeader>
              <EmptyTitle>No interviews scheduled</EmptyTitle>
              <EmptyDescription>Scheduled interviews will appear here.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ul className="flex flex-col gap-3">
            {upcoming.map((interview) => {
              const app = applications.find((a) => a.id === interview.applicationId)
              return (
                <li key={interview.id} className="flex items-center gap-3">
                  <InterviewDateTile date={interview.date} />
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <Link href={`/dashboard/applications/${interview.applicationId}`} className="truncate text-sm font-medium text-foreground hover:underline">
                      {app?.company ?? 'Unknown company'}
                    </Link>
                    <p className="truncate text-xs text-muted-foreground">
                      {INTERVIEW_TYPE_LABEL[interview.type]} · {formatTime(interview.time)}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-medium text-primary">{relativeDayLabel(interview.date, today)}</span>
                </li>
              )
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
