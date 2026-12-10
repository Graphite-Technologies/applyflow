'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { NotificationsMenu } from './notifications-menu'
import { UserMenu } from './user-menu'
import { ThemeToggle } from '@/components/theme-toggle'

export function TopBar() {
  const router = useRouter()
  const [query, setQuery] = useState('')

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 border-b bg-card/90 px-4 backdrop-blur md:px-6">
      <SidebarTrigger className="-ml-1 size-9" />
      <Separator orientation="vertical" className="h-5" />
      <form
        role="search"
        className="relative flex max-w-md flex-1 items-center"
        onSubmit={(event) => {
          event.preventDefault()
          const q = query.trim()
          router.push(q ? `/dashboard/applications?q=${encodeURIComponent(q)}` : '/dashboard/applications')
        }}
      >
        <label htmlFor="global-search" className="sr-only">
          Search applications
        </label>
        <Search className="pointer-events-none absolute left-2.5 size-4 text-muted-foreground" aria-hidden="true" />
        <Input
          id="global-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search companies or roles…"
          className="h-9 bg-background pl-8"
        />
      </form>
      <div className="ml-auto flex items-center gap-1">
        <ThemeToggle />
        <NotificationsMenu />
        <UserMenu />
      </div>
    </header>
  )
}
