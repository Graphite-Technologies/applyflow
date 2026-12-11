'use client'

import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuthUser } from '@/components/auth/auth-provider'
import { AddApplicationDialog } from '@/components/applications/application-dialogs'
import { PageContainer, PageHeader } from '@/components/layout/page-header'
import { formatDate, greetingForHour } from '@/lib/dates'
import { useToday } from '@/lib/hooks/use-today'
import { FollowUpsDue } from './follow-ups-due'
import { RecentApplications } from './recent-applications'
import { StatCards } from './stat-cards'
import { StatusChart } from './status-chart'
import { UpcomingInterviews } from './upcoming-interviews'

export function DashboardOverview() {
  const user = useAuthUser()
  const [addOpen, setAddOpen] = useState(false)
  const [greeting, setGreeting] = useState('Good morning')
  const today = useToday()
  const firstName = (user?.fullName || 'there').trim().split(' ')[0]

  useEffect(() => {
    setGreeting(greetingForHour(new Date().getHours()))
  }, [])

  return (
    <PageContainer>
      <PageHeader
        eyebrow={<p className="text-sm text-muted-foreground">{today ? formatDate(today, 'EEEE, d MMMM') : '\u00A0'}</p>}
        title={`${greeting}, ${firstName}`}
        description="Here's how your job search is going. Keep follow-ups moving and prepare for what's next."
        actions={
          <Button onClick={() => setAddOpen(true)}>
            <Plus />
            Quick add application
          </Button>
        }
      />
      <StatCards />
      <div className="grid gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <StatusChart />
        </div>
        <div className="lg:col-span-2">
          <UpcomingInterviews />
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-5">
        <div className="min-w-0 lg:col-span-3">
          <RecentApplications />
        </div>
        <div className="lg:col-span-2">
          <FollowUpsDue />
        </div>
      </div>
      <AddApplicationDialog open={addOpen} onOpenChange={setAddOpen} />
    </PageContainer>
  )
}
