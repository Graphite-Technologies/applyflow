'use client'

import { useState } from 'react'
import Link from 'next/link'
import { CalendarPlus, Eye, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { STATUSES, STATUS_LABEL } from '@/lib/constants'
import { useUpdateApplicationStatus } from '@/lib/queries/mutations'
import type { Application, ApplicationStatus } from '@/lib/types'
import { ScheduleInterviewDialog } from '@/components/interviews/schedule-interview-dialog'
import { DeleteApplicationDialog, EditApplicationDialog } from './application-dialogs'

export function ApplicationActionsMenu({ application }: { application: Application }) {
  const updateStatus = useUpdateApplicationStatus()
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [scheduleOpen, setScheduleOpen] = useState(false)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Actions for ${application.company} ${application.title}`}
            />
          }
        >
          <MoreHorizontal />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuGroup>
            <DropdownMenuItem render={<Link href={`/dashboard/applications/${application.id}`} />}>
              <Eye />
              View details
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setEditOpen(true)}>
              <Pencil />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setScheduleOpen(true)}>
              <CalendarPlus />
              Schedule interview
            </DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Change status</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Status</DropdownMenuLabel>
                  <DropdownMenuRadioGroup
                    value={application.status}
                    onValueChange={(value) => {
                      const next = value as ApplicationStatus
                      if (next === application.status) return
                      updateStatus.mutate(
                        { id: application.id, status: next },
                        {
                          onSuccess: () =>
                            toast.success(`Moved to ${STATUS_LABEL[next]}`, {
                              description: `${application.company} · ${application.title}`,
                            }),
                          onError: (error) => toast.error('Could not update status', { description: error.message }),
                        },
                      )
                    }}
                  >
                    {STATUSES.map((s) => (
                      <DropdownMenuRadioItem key={s.value} value={s.value}>
                        {s.label}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuGroup>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={() => setDeleteOpen(true)}>
            <Trash2 />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <EditApplicationDialog application={application} open={editOpen} onOpenChange={setEditOpen} />
      <DeleteApplicationDialog application={application} open={deleteOpen} onOpenChange={setDeleteOpen} />
      <ScheduleInterviewDialog open={scheduleOpen} onOpenChange={setScheduleOpen} defaultApplicationId={application.id} />
    </>
  )
}
