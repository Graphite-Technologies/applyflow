'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

function useIsDark() {
  const { resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return mounted && resolvedTheme === 'dark'
}

/**
 * The ApplyFlow brand symbol — the recoloured reference artwork.
 * Switches between the deep-teal symbol (light theme) and the light symbol
 * (dark theme) so the mark stays visible on both backgrounds.
 */
export function LogoMark({ className }: { className?: string }) {
  const isDark = useIsDark()

  return (
    <Image
      src={isDark ? '/brand/applyflow-symbol-light.svg' : '/brand/applyflow-symbol.svg'}
      alt=""
      width={32}
      height={32}
      className={cn('size-8 shrink-0', className)}
    />
  )
}

export function Logo({ href = '/dashboard', className }: { href?: string; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        'flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
        className,
      )}
    >
      <LogoMark />
      <span className="text-base font-semibold tracking-tight text-foreground">ApplyFlow</span>
    </Link>
  )
}
