'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRightLeft, Loader2, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { AddApplicationDialog } from '@/components/applications/application-dialogs'
import { StatusDot } from '@/components/applications/status-badge'
import { PageContainer, PageHeader } from '@/components/layout/page-header'
import { STATUSES, STATUS_LABEL, WORK_ARRANGEMENT_LABEL } from '@/lib/constants'
import { formatDate } from '@/lib/dates'
import { useApplications } from '@/lib/queries/applications'
import { useUpdateApplicationStatus } from '@/lib/queries/mutations'
import type { Application, ApplicationStatus } from '@/lib/types'
import { cn } from '@/lib/utils'

function BoardCard({ app, onMove }: { app: Application; onMove: (app: Application, status: ApplicationStatus) => void }) {
  return (
    <li
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', app.id)
        e.dataTransfer.effectAllowed = 'move'
      }}
      className="group flex cursor-grab flex-col gap-2 rounded-lg border bg-card p-3 shadow-xs transition-shadow hover:shadow-sm active:cursor-grabbing"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-0.5">
          <Link href={`/dashboard/applications/${app.id}`} className="truncate text-sm font-medium text-foreground hover:underline">
            {app.company}
          </Link>
          <p className="line-clamp-2 text-sm text-muted-foreground">{app.title}</p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant="ghost" size="icon-xs" aria-label={`Move ${app.company} ${app.title} to another column`} />}
          >
            <ArrowRightLeft />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Move to</DropdownMenuLabel>
              {STATUSES.filter((s) => s.value !== app.status).map((s) => (
                <DropdownMenuItem key={s.value} onClick={() => onMove(app, s.value)}>
                  <StatusDot status={s.value} />
                  {s.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>{WORK_ARRANGEMENT_LABEL[app.workArrangement]}</span>
        <span className="tabular-nums">{app.appliedDate ? formatDate(app.appliedDate, 'd MMM') : 'Not applied'}</span>
      </div>
    </li>
  )
}

export function KanbanBoard() {
  const applicationsQuery = useApplications()
  const applications = applicationsQuery.data ?? []
  const updateStatus = useUpdateApplicationStatus()
  const [dragOver, setDragOver] = useState<ApplicationStatus | null>(null)
  const [addOpen, setAddOpen] = useState(false)

  function move(app: Application, status: ApplicationStatus) {
    if (app.status === status) return
    updateStatus.mutate(
      { id: app.id, status },
      {
        onSuccess: () => toast.success(`Moved to ${STATUS_LABEL[status]}`, { description: `${app.company} · ${app.title}` }),
        onError: (error) => toast.error('Could not update status', { description: error.message }),
      },
    )
  }

  if (applicationsQuery.isLoading) {
    return (
      <PageContainer className="max-w-none">
        <PageHeader title="Board" description="See your pipeline at a glance." />
        <div className="flex items-center justify-center gap-2 rounded-xl border bg-card py-16 text-sm text-muted-foreground">
          <Loader2 className="animate-spin" />
          Loading board…
        </div>
      </PageContainer>
    )
  }

  if (applicationsQuery.isError) {
    return (
      <PageContainer className="max-w-none">
        <PageHeader title="Board" description="See your pipeline at a glance." />
        <Empty className="rounded-xl border bg-card py-16">
          <EmptyHeader>
            <EmptyTitle>Could not load board</EmptyTitle>
            <EmptyDescription>Something went wrong while fetching your applications.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={() => applicationsQuery.refetch()}>
              Retry
            </Button>
          </EmptyContent>
        </Empty>
      </PageContainer>
    )
  }

  return (
    <PageContainer className="max-w-none">
      <PageHeader
        title="Board"
        description="See your pipeline at a glance. Drag cards between columns, or use the move button on each card."
        actions={
          <Button onClick={() => setAddOpen(true)}>
            <Plus />
            Add application
          </Button>
        }
      />
      <div className="-mx-4 overflow-x-auto px-4 pb-2 md:-mx-6 md:px-6">
        <div className="grid min-w-[1100px] grid-cols-5 gap-4">
          {STATUSES.map((column) => {
            const items = applications.filter((a) => a.status === column.value)
            return (
              <section
                key={column.value}
                aria-labelledby={`column-${column.value}`}
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragOver(column.value)
                }}
                onDragLeave={() => setDragOver((c) => (c === column.value ? null : c))}
                onDrop={(e) => {
                  e.preventDefault()
                  setDragOver(null)
                  const app = applications.find((a) => a.id === e.dataTransfer.getData('text/plain'))
                  if (app) move(app, column.value)
                }}
                className={cn(
                  'flex min-h-96 flex-col gap-3 rounded-xl border bg-muted/50 p-3 transition-colors',
                  dragOver === column.value && 'border-primary bg-secondary',
                )}
              >
                <header className="flex items-center justify-between px-1">
                  <h2 id={`column-${column.value}`} className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <StatusDot status={column.value} />
                    {column.label}
                  </h2>
                  <span className="rounded-full bg-card px-2 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">
                    {items.length}
                  </span>
                </header>
                {items.length === 0 ? (
                  <p className="rounded-lg border border-dashed px-3 py-8 text-center text-xs text-muted-foreground">
                    No applications
                  </p>
                ) : (
                  <ul className="flex flex-col gap-2">
                    {items.map((app) => (
                      <BoardCard key={app.id} app={app} onMove={move} />
                    ))}
                  </ul>
                )}
              </section>
            )
          })}
        </div>
      </div>
      <AddApplicationDialog open={addOpen} onOpenChange={setAddOpen} />
    </PageContainer>
  )
}
