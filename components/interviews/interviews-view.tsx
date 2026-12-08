'use client'

import { useState } from 'react'
import { CalendarPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageContainer, PageHeader } from '@/components/layout/page-header'
import { TODAY } from '@/lib/dates'
import { useAppStore } from '@/lib/store'
import { InterviewCard } from './interview-card'
import { ScheduleInterviewDialog } from './schedule-interview-dialog'

export function InterviewsView() {
  const { interviews } = useAppStore()
  const [scheduleOpen, setScheduleOpen] = useState(false)
  const key = (i: { date: string; time: string }) => `${i.date}${i.time}`
  const upcoming = interviews.filter((i) => i.date >= TODAY).sort((a, b) => key(a).localeCompare(key(b)))
  const past = interviews.filter((i) => i.date < TODAY).sort((a, b) => key(b).localeCompare(key(a)))

  const emptyState = (title: string, description: string, action = false) => (
    <Empty className="rounded-xl border bg-card py-16">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <CalendarPlus />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      {action && (
        <EmptyContent>
          <Button onClick={() => setScheduleOpen(true)}>Schedule interview</Button>
        </EmptyContent>
      )}
    </Empty>
  )

  return (
    <PageContainer className="max-w-5xl">
      <PageHeader
        title="Interviews"
        description="Upcoming conversations and the ones you've completed, with your preparation notes."
        actions={
          <Button onClick={() => setScheduleOpen(true)}>
            <CalendarPlus />
            Schedule interview
          </Button>
        }
      />
      <Tabs defaultValue="upcoming" className="gap-4">
        <TabsList>
          <TabsTrigger value="upcoming">Upcoming ({upcoming.length})</TabsTrigger>
          <TabsTrigger value="past">Past ({past.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="upcoming" className="flex flex-col gap-3">
          {upcoming.length === 0
            ? emptyState('No upcoming interviews', 'Schedule your next interview to keep prep notes in one place.', true)
            : upcoming.map((i) => <InterviewCard key={i.id} interview={i} />)}
        </TabsContent>
        <TabsContent value="past" className="flex flex-col gap-3">
          {past.length === 0
            ? emptyState('No past interviews', 'Completed interviews will appear here.')
            : past.map((i) => <InterviewCard key={i.id} interview={i} past />)}
        </TabsContent>
      </Tabs>
      <ScheduleInterviewDialog open={scheduleOpen} onOpenChange={setScheduleOpen} />
    </PageContainer>
  )
}
