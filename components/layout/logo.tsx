import Link from 'next/link'
import { cn } from '@/lib/utils'

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground',
        className,
      )}
    >
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 17 L10 11 L14 15 L20 7" />
        <path d="M15 7 H20 V12" />
      </svg>
    </span>
  )
}

export function Logo({ href = '/dashboard', className }: { href?: string; className?: string }) {
  return (
    <Link href={href} className={cn('flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50', className)}>
      <LogoMark />
      <span className="text-base font-semibold tracking-tight text-foreground">ApplyFlow</span>
    </Link>
  )
}
