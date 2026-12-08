'use client'

import { toast } from 'sonner'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { STATUSES, STATUS_LABEL } from '@/lib/constants'
import { useAppStore } from '@/lib/store'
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
  const { setStatus } = useAppStore()

  return (
    <Select
      items={STATUSES}
      value={application.status}
      onValueChange={(value) => {
        const next = value as ApplicationStatus | null
        if (!next || next === application.status) return
        setStatus(application.id, next)
        toast.success(`Moved to ${STATUS_LABEL[next]}`, {
          description: `${application.company} · ${application.title}`,
        })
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
