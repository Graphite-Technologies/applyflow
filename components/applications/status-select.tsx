'use client'

import { toast } from 'sonner'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { STATUSES, STATUS_LABEL } from '@/lib/constants'
import { useUpdateApplicationStatus } from '@/lib/queries/mutations'
import type { Application, ApplicationStatus } from '@/lib/types'
import { cn } from '@/lib/utils'
import { StatusDot } from './status-badge'

export function StatusSelect({
  application,
  className,
  size = 'default',
}: {
  application: Application
  className?: string
  size?: 'sm' | 'default'
}) {
  const updateStatus = useUpdateApplicationStatus()

  return (
    <Select
      items={STATUSES}
      value={application.status}
      onValueChange={(value) => {
        const next = value as ApplicationStatus | null
        if (!next || next === application.status) return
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
      <SelectTrigger
        size={size}
        aria-label={`Status for ${application.company} ${application.title}`}
        className={cn('w-36', className)}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {STATUSES.map((status) => (
          <SelectItem key={status.value} value={status.value}>
            <StatusDot status={status.value} className="size-2" />
            {status.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
