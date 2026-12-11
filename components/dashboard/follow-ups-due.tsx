'use client'

import Link from 'next/link'
import { Check } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { daysUntil, formatDate, relativeDayLabel } from '@/lib/dates'
import { useToday } from '@/lib/hooks/use-today'
import { useApplications } from '@/lib/queries/applications'
import { useUpdateApplication } from '@/lib/queries/mutations'
import { cn } from '@/lib/utils'

export function FollowUpsDue() {
  const applicationsQuery = useApplications()
  const updateApplication = useUpdateApplication()
  const today = useToday()
  const applications = applicationsQuery.data ?? []
  const due = applications
    .filter((a) => a.followUpDate && !['offer', 'rejected'].includes(a.status) && daysUntil(a.followUpDate, today) <= 7)
    .sort((a, b) => (a.followUpDate ?? '').localeCompare(b.followUpDate ?? ''))
    .slice(0, 5)

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Follow-ups due</CardTitle>
        <CardDescription>Check in with recruiters over the next 7 days.</CardDescription>
      </CardHeader>
      <CardContent>
        {applicationsQuery.isLoading ? (
          <p className="py-6 text-center text-sm text-muted-foreground">Loading…</p>
        ) : due.length === 0 ? (
          <Empty className="border py-8">
            <EmptyHeader>
              <EmptyTitle>All caught up</EmptyTitle>
              <EmptyDescription>No follow-ups due this week.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ul className="flex flex-col divide-y">
            {due.map((app) => {
              const overdue = daysUntil(app.followUpDate!, today) < 0
              return (
                <li key={app.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <Link href={`/dashboard/applications/${app.id}`} className="truncate text-sm font-medium text-foreground hover:underline">
                      {app.company}
                    </Link>
                    <p className="truncate text-xs text-muted-foreground">{app.title}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-0.5">
                    <span className={cn('text-xs font-medium', overdue ? 'text-destructive' : 'text-foreground')}>
                      {relativeDayLabel(app.followUpDate!, today)}
                    </span>
                    <span className="text-xs text-muted-foreground tabular-nums">{formatDate(app.followUpDate, 'd MMM')}</span>
                  </div>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    aria-label={`Mark follow-up with ${app.company} as done`}
                    onClick={() => {
                      updateApplication.mutate(
                        {
                          id: app.id,
                          input: {
                            company: app.company,
                            title: app.title,
                            location: app.location,
                            workArrangement: app.workArrangement,
                            status: app.status,
                            jobUrl: app.jobUrl,
                            appliedDate: app.appliedDate,
                            followUpDate: null,
                            salary: app.salary,
                            description: app.description,
                          },
                        },
                        {
                          onSuccess: () => toast.success('Follow-up done', { description: `${app.company} · ${app.title}` }),
                          onError: (error) => toast.error('Could not update follow-up', { description: error.message }),
                        },
                      )
                    }}
                  >
                    <Check />
                  </Button>
                </li>
              )
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
