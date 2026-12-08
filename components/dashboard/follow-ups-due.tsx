'use client'

import Link from 'next/link'
import { Check } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { daysUntil, formatDate, relativeDayLabel } from '@/lib/dates'
import { useAppStore } from '@/lib/store'
import { cn } from '@/lib/utils'

export function FollowUpsDue() {
  const { applications, updateApplication } = useAppStore()
  const due = applications
    .filter((a) => a.followUpDate && !['offer', 'rejected'].includes(a.status) && daysUntil(a.followUpDate) <= 7)
    .sort((a, b) => (a.followUpDate ?? '').localeCompare(b.followUpDate ?? ''))
    .slice(0, 5)

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Follow-ups due</CardTitle>
        <CardDescription>Check in with recruiters over the next 7 days.</CardDescription>
      </CardHeader>
      <CardContent>
        {due.length === 0 ? (
          <Empty className="border py-8">
            <EmptyHeader>
              <EmptyTitle>All caught up</EmptyTitle>
              <EmptyDescription>No follow-ups due this week.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ul className="flex flex-col divide-y">
            {due.map((app) => {
              const overdue = daysUntil(app.followUpDate!) < 0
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
                      {relativeDayLabel(app.followUpDate!)}
                    </span>
                    <span className="text-xs text-muted-foreground tabular-nums">{formatDate(app.followUpDate, 'd MMM')}</span>
                  </div>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    aria-label={`Mark follow-up with ${app.company} as done`}
                    onClick={() => {
                      updateApplication(app.id, { followUpDate: null })
                      toast.success('Follow-up done', { description: `${app.company} · ${app.title}` })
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
