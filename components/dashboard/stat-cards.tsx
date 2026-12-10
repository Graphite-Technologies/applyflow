'use client'

import { Award, Briefcase, CalendarClock, Send } from 'lucide-react'
import { useApplications } from '@/lib/queries/applications'
import { useInterviews } from '@/lib/queries/interviews'

export function StatCards() {
  const applicationsQuery = useApplications()
  const interviewsQuery = useInterviews()
  const applications = applicationsQuery.data ?? []
  const interviews = interviewsQuery.data ?? []
  const loading = applicationsQuery.isLoading || interviewsQuery.isLoading

  const submitted = applications.filter((a) => a.status !== 'saved').length
  const offers = applications.filter((a) => a.status === 'offer').length
  const responseRate = submitted
    ? Math.round((applications.filter((a) => ['interview', 'offer'].includes(a.status)).length / submitted) * 100)
    : 0

  const stats = [
    { label: 'Total applications', value: applications.length, hint: `${applications.length - submitted} saved for later`, icon: Briefcase },
    { label: 'Applications submitted', value: submitted, hint: `${responseRate}% reached interview`, icon: Send },
    { label: 'Interviews', value: interviews.length, hint: `${applications.filter((a) => a.status === 'interview').length} roles in progress`, icon: CalendarClock },
    { label: 'Offers', value: offers, hint: offers ? 'Review and compare' : 'Keep going', icon: Award },
  ]

  return (
    <section aria-label="Key metrics" className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      {stats.map((stat) => (
        <div key={stat.label} className="flex flex-col gap-3 rounded-xl border bg-card p-4 md:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">{stat.label}</p>
            <stat.icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          </div>
          <p className="text-3xl font-semibold tracking-tight tabular-nums text-foreground">
            {loading ? '—' : stat.value}
          </p>
          <p className="text-xs text-muted-foreground">{loading ? 'Loading…' : stat.hint}</p>
        </div>
      ))}
    </section>
  )
}
