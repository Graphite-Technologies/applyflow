import { STATUS_LABEL } from '@/lib/constants'
import type { ApplicationStatus } from '@/lib/types'
import { cn } from '@/lib/utils'

export const STATUS_DOT: Record<ApplicationStatus, string> = {
  saved: 'bg-muted-foreground/60',
  applied: 'bg-primary',
  interview: 'bg-warning',
  offer: 'bg-success',
  rejected: 'bg-destructive',
}

const STATUS_SURFACE: Record<ApplicationStatus, string> = {
  saved: 'bg-muted text-muted-foreground',
  applied: 'bg-secondary text-secondary-foreground',
  interview: 'bg-warning/12 text-foreground',
  offer: 'bg-success/12 text-foreground',
  rejected: 'bg-destructive/10 text-foreground',
}

export function StatusDot({ status, className }: { status: ApplicationStatus; className?: string }) {
  return <span aria-hidden="true" className={cn('size-1.5 shrink-0 rounded-full', STATUS_DOT[status], className)} />
}

export function StatusBadge({ status, className }: { status: ApplicationStatus; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium whitespace-nowrap',
        STATUS_SURFACE[status],
        className,
      )}
    >
      <StatusDot status={status} />
      {STATUS_LABEL[status]}
    </span>
  )
}
