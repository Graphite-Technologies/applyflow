'use client'

import Link from 'next/link'
import { Clock, Trash2, UserRound } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { INTERVIEW_TYPE_LABEL } from '@/lib/constants'
import { formatDate, formatTime, relativeDayLabel } from '@/lib/dates'
import { useToday } from '@/lib/hooks/use-today'
import { useApplications } from '@/lib/queries/applications'
import { useDeleteInterview } from '@/lib/queries/mutations'
import type { Interview } from '@/lib/types'
import { cn } from '@/lib/utils'

export function InterviewDateTile({ date, muted = false }: { date: string; muted?: boolean }) {
  return (
    <div
      className={cn(
        'flex size-14 shrink-0 flex-col items-center justify-center rounded-lg border',
        muted ? 'bg-muted text-muted-foreground' : 'border-primary/20 bg-secondary text-secondary-foreground',
      )}
    >
      <span className="text-[11px] font-medium uppercase tracking-wide">{formatDate(date, 'MMM')}</span>
      <span className="text-lg leading-none font-semibold tabular-nums">{formatDate(date, 'd')}</span>
    </div>
  )
}

export function InterviewCard({ interview, past = false }: { interview: Interview; past?: boolean }) {
  const applicationsQuery = useApplications()
  const deleteInterview = useDeleteInterview()
  const today = useToday()
  const app = (applicationsQuery.data ?? []).find((a) => a.id === interview.applicationId)

  return (
    <article className="flex flex-col gap-4 rounded-xl border bg-card p-4 sm:flex-row sm:p-5">
      <InterviewDateTile date={interview.date} muted={past} />
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex min-w-0 flex-col gap-0.5">
            <h3 className="font-medium text-foreground">
              {app ? (
                <Link href={`/dashboard/applications/${app.id}`} className="rounded-sm hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
                  {app.company}
                </Link>
              ) : (
                'Unknown company'
              )}
            </h3>
            <p className="truncate text-sm text-muted-foreground">{app?.title}</p>
          </div>
          <span className="inline-flex h-6 items-center rounded-full border px-2.5 text-xs font-medium text-foreground">
            {INTERVIEW_TYPE_LABEL[interview.type]}
          </span>
        </div>
        <dl className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <dt className="sr-only">Date and time</dt>
            <Clock className="size-3.5" aria-hidden="true" />
            <dd>
              {formatDate(interview.date, 'EEE d MMM')} · {formatTime(interview.time)} · {interview.durationMinutes} min
              {!past && <span className="ml-1.5 font-medium text-primary">{relativeDayLabel(interview.date, today)}</span>}
            </dd>
          </div>
          {interview.interviewer && (
            <div className="flex items-center gap-1.5">
              <dt className="sr-only">Interviewer</dt>
              <UserRound className="size-3.5" aria-hidden="true" />
              <dd>{interview.interviewer}</dd>
            </div>
          )}
        </dl>
        {interview.prepNotes && (
          <div className="rounded-lg bg-muted/60 px-3 py-2.5">
            <p className="text-xs font-medium text-muted-foreground">Preparation notes</p>
            <p className="mt-0.5 text-sm leading-relaxed text-foreground">{interview.prepNotes}</p>
          </div>
        )}
      </div>
      {!past && (
        <div className="sm:self-start">
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground"
            onClick={() => {
              deleteInterview.mutate(interview.id, {
                onSuccess: () => toast.success('Interview cancelled', { description: app ? `${app.company} · ${app.title}` : undefined }),
                onError: (error) => toast.error('Could not cancel interview', { description: error.message }),
              })
            }}
          >
            <Trash2 />
            Cancel
          </Button>
        </div>
      )}
    </article>
  )
}
