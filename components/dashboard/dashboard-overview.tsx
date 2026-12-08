'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AddApplicationDialog } from '@/components/applications/application-dialogs'
import { PageContainer, PageHeader } from '@/components/layout/page-header'
import { formatDate, TODAY } from '@/lib/dates'
import { useAppStore } from '@/lib/store'
import { FollowUpsDue } from './follow-ups-due'
import { RecentApplications } from './recent-applications'
import { StatCards } from './stat-cards'
import { StatusChart } from './status-chart'
import { UpcomingInterviews } from './upcoming-interviews'

export function DashboardOverview() {
  const { profile } = useAppStore()
  const [addOpen, setAddOpen] = useState(false)

  return (
    <PageContainer>
      <PageHeader
        eyebrow={<p className="text-sm text-muted-foreground">{formatDate(TODAY, 'EEEE, d MMMM')}</p>}
        title={`Good morning, ${profile.fullName.split(' ')[0]}`}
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
