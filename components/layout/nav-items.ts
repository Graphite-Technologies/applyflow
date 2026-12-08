import {
  Briefcase,
  CalendarClock,
  KanbanSquare,
  LayoutDashboard,
  Settings,
  Sparkles,
  UserRound,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  title: string
  href: string
  icon: LucideIcon
  exact?: boolean
}

export const workspaceNav: NavItem[] = [
  { title: 'Overview', href: '/dashboard', icon: LayoutDashboard, exact: true },
  { title: 'Applications', href: '/dashboard/applications', icon: Briefcase },
  { title: 'Board', href: '/dashboard/board', icon: KanbanSquare },
  { title: 'AI Job Analyser', href: '/dashboard/ai-analysis', icon: Sparkles },
  { title: 'Interviews', href: '/dashboard/interviews', icon: CalendarClock },
]

export const accountNav: NavItem[] = [
  { title: 'Profile', href: '/dashboard/profile', icon: UserRound },
  { title: 'Settings', href: '/dashboard/settings', icon: Settings },
]

export function isNavActive(pathname: string, item: NavItem) {
  return item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`)
}
