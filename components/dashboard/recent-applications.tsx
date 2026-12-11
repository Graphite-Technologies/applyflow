'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { StatusBadge } from '@/components/applications/status-badge'
import { formatDate } from '@/lib/dates'
import { useApplications } from '@/lib/queries/applications'

export function RecentApplications() {
  const applicationsQuery = useApplications()
  const applications = applicationsQuery.data ?? []
  const recent = [...applications].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent applications</CardTitle>
        <CardDescription>The latest roles you added.</CardDescription>
        <CardAction>
          <Link href="/dashboard/applications" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
            View all
            <ArrowRight />
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent className="px-0">
        {applicationsQuery.isLoading ? (
          <p className="px-6 py-8 text-sm text-muted-foreground">Loading…</p>
        ) : recent.length === 0 ? (
          <p className="px-6 py-8 text-sm text-muted-foreground">No applications yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Company</TableHead>
                <TableHead className="hidden sm:table-cell">Role</TableHead>
                <TableHead className="hidden md:table-cell">Applied</TableHead>
                <TableHead className="pr-6 text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recent.map((app) => (
                <TableRow key={app.id}>
                  <TableCell className="pl-6">
                    <Link href={`/dashboard/applications/${app.id}`} className="font-medium text-foreground hover:underline">
                      {app.company}
                    </Link>
                    <p className="truncate text-xs text-muted-foreground sm:hidden">{app.title}</p>
                  </TableCell>
                  <TableCell className="hidden max-w-56 truncate text-muted-foreground sm:table-cell">{app.title}</TableCell>
                  <TableCell className="hidden text-muted-foreground tabular-nums md:table-cell">{formatDate(app.appliedDate)}</TableCell>
                  <TableCell className="pr-6 text-right">
                    <StatusBadge status={app.status} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}
