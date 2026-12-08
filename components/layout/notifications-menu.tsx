'use client'

import { useRouter } from 'next/navigation'
import { Bell, CheckCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAppStore } from '@/lib/store'
import { cn } from '@/lib/utils'

export function NotificationsMenu() {
  const router = useRouter()
  const { notifications, markNotificationRead, markAllNotificationsRead } = useAppStore()
  const unread = notifications.filter((n) => !n.read).length

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="relative size-9"
            aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
          />
        }
      >
        <Bell className="size-[18px]" />
        {unread > 0 && (
          <span className="absolute top-1.5 right-1.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
            {unread}
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center justify-between py-2">
            <span className="text-sm font-medium text-foreground">Notifications</span>
            {unread > 0 && <span className="text-xs text-muted-foreground">{unread} unread</span>}
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          {notifications.map((n) => (
            <DropdownMenuItem
              key={n.id}
              className="items-start gap-3 py-2"
              onClick={() => {
                markNotificationRead(n.id)
                router.push(n.href)
              }}
            >
              <span
                aria-hidden="true"
                className={cn('mt-1.5 size-2 shrink-0 rounded-full', n.read ? 'bg-transparent' : 'bg-primary')}
              />
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className={cn('text-sm', n.read ? 'text-muted-foreground' : 'font-medium text-foreground')}>
                  {n.title}
                </span>
                <span className="text-xs whitespace-normal text-muted-foreground">{n.description}</span>
              </span>
              {!n.read && <span className="sr-only">(unread)</span>}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled={unread === 0} onClick={markAllNotificationsRead}>
          <CheckCheck />
          Mark all as read
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
