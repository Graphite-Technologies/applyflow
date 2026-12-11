'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ChevronLeft, ChevronRight, Loader2, Plus, Search, SearchX, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { PageContainer, PageHeader } from '@/components/layout/page-header'
import { STATUSES, WORK_ARRANGEMENTS, WORK_ARRANGEMENT_LABEL } from '@/lib/constants'
import { daysUntil, formatDate } from '@/lib/dates'
import { useToday } from '@/lib/hooks/use-today'
import { useApplications } from '@/lib/queries/applications'
import type { Application } from '@/lib/types'
import { cn } from '@/lib/utils'
import { ApplicationActionsMenu } from './application-actions-menu'
import { AddApplicationDialog } from './application-dialogs'
import { StatusSelect } from './status-select'

const PAGE_SIZE = 8

const STATUS_FILTERS = [{ value: 'all', label: 'All statuses' }, ...STATUSES]
const ARRANGEMENT_FILTERS = [{ value: 'all', label: 'All arrangements' }, ...WORK_ARRANGEMENTS]
const SORTS = [
  { value: 'applied-desc', label: 'Applied: newest' },
  { value: 'applied-asc', label: 'Applied: oldest' },
  { value: 'company-asc', label: 'Company: A–Z' },
  { value: 'followup-asc', label: 'Follow-up: soonest' },
]

function sortApps(apps: Application[], sort: string) {
  const list = [...apps]
  const nullLast = (v: string | null, dir: 1 | -1) => (v ? v : dir === 1 ? '9999' : '0000')
  switch (sort) {
    case 'applied-asc':
      return list.sort((a, b) => nullLast(a.appliedDate, 1).localeCompare(nullLast(b.appliedDate, 1)))
    case 'company-asc':
      return list.sort((a, b) => a.company.localeCompare(b.company))
    case 'followup-asc':
      return list.sort((a, b) => nullLast(a.followUpDate, 1).localeCompare(nullLast(b.followUpDate, 1)))
    default:
      return list.sort((a, b) => nullLast(b.appliedDate, -1).localeCompare(nullLast(a.appliedDate, -1)))
  }
}

export function ApplicationsView() {
  const searchParams = useSearchParams()
  const applicationsQuery = useApplications()
  const applications = useMemo(() => applicationsQuery.data ?? [], [applicationsQuery.data])
  const today = useToday()
  const [query, setQuery] = useState(searchParams.get('q') ?? '')
  const [status, setStatus] = useState('all')
  const [arrangement, setArrangement] = useState('all')
  const [sort, setSort] = useState('applied-desc')
  const [page, setPage] = useState(1)
  const [addOpen, setAddOpen] = useState(false)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = applications.filter((a) => {
      if (status !== 'all' && a.status !== status) return false
      if (arrangement !== 'all' && a.workArrangement !== arrangement) return false
      if (q && !`${a.company} ${a.title} ${a.location}`.toLowerCase().includes(q)) return false
      return true
    })
    return sortApps(list, sort)
  }, [applications, query, status, arrangement, sort])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
  const hasFilters = query.trim() !== '' || status !== 'all' || arrangement !== 'all'

  function resetFilters() {
    setQuery('')
    setStatus('all')
    setArrangement('all')
    setPage(1)
  }

  return (
    <PageContainer>
      <PageHeader
        title="Applications"
        description="Every role you're tracking, with status, dates and follow-ups in one place."
        actions={
          <Button onClick={() => setAddOpen(true)}>
            <Plus />
            Add application
          </Button>
        }
      />

      <div className="flex flex-col gap-3 rounded-xl border bg-card p-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <label htmlFor="applications-search" className="sr-only">
            Search applications
          </label>
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            id="applications-search"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(1)
            }}
            placeholder="Search company, role or location"
            className="pl-8"
          />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:flex">
          <Select items={STATUS_FILTERS} value={status} onValueChange={(v) => { setStatus((v as string) ?? 'all'); setPage(1) }}>
            <SelectTrigger aria-label="Filter by status" className="w-full md:w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS_FILTERS.map((s) => (
                <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select items={ARRANGEMENT_FILTERS} value={arrangement} onValueChange={(v) => { setArrangement((v as string) ?? 'all'); setPage(1) }}>
            <SelectTrigger aria-label="Filter by work arrangement" className="w-full md:w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ARRANGEMENT_FILTERS.map((s) => (
                <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select items={SORTS} value={sort} onValueChange={(v) => setSort((v as string) ?? 'applied-desc')}>
            <SelectTrigger aria-label="Sort applications" className="col-span-2 w-full sm:col-span-1 md:w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORTS.map((s) => (
                <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {applicationsQuery.isLoading ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border bg-card py-16 text-sm text-muted-foreground">
          <Loader2 className="animate-spin" />
          Loading applications…
        </div>
      ) : applicationsQuery.isError ? (
        <Empty className="rounded-xl border bg-card py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchX />
            </EmptyMedia>
            <EmptyTitle>Could not load applications</EmptyTitle>
            <EmptyDescription>Something went wrong while fetching your data.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={() => applicationsQuery.refetch()}>
              Retry
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <>
          <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground" aria-live="polite">
            <p>
              {filtered.length} {filtered.length === 1 ? 'application' : 'applications'}
              {hasFilters && ` matching filters`}
            </p>
            {hasFilters && (
              <Button variant="ghost" size="sm" onClick={resetFilters}>
                <X />
                Clear filters
              </Button>
            )}
          </div>

          {filtered.length === 0 ? (
            <Empty className="rounded-xl border bg-card py-16">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <SearchX />
                </EmptyMedia>
                <EmptyTitle>{applications.length === 0 ? 'No applications yet' : 'No applications match'}</EmptyTitle>
                <EmptyDescription>
                  {applications.length === 0
                    ? 'Add the first role you are interested in to start tracking your search.'
                    : 'Try a different search term or clear the filters to see everything.'}
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent className="flex-row justify-center gap-2">
                {hasFilters && (
                  <Button variant="outline" onClick={resetFilters}>
                    Clear filters
                  </Button>
                )}
                <Button onClick={() => setAddOpen(true)}>
                  <Plus />
                  Add application
                </Button>
              </EmptyContent>
            </Empty>
          ) : (
            <div className="overflow-hidden rounded-xl border bg-card">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40 hover:bg-muted/40">
                    <TableHead className="pl-4">Company</TableHead>
                    <TableHead className="hidden md:table-cell">Job title</TableHead>
                    <TableHead className="hidden lg:table-cell">Location</TableHead>
                    <TableHead className="hidden sm:table-cell">Date applied</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="hidden lg:table-cell">Follow-up</TableHead>
                    <TableHead className="w-12 pr-4">
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visible.map((app) => {
                    const followUpSoon = app.followUpDate && daysUntil(app.followUpDate, today) <= 0
                    return (
                      <TableRow key={app.id}>
                        <TableCell className="max-w-48 pl-4">
                          <Link href={`/dashboard/applications/${app.id}`} className="block truncate font-medium text-foreground hover:underline">
                            {app.company}
                          </Link>
                          <p className="truncate text-xs text-muted-foreground md:hidden">{app.title}</p>
                        </TableCell>
                        <TableCell className="hidden max-w-64 truncate text-foreground md:table-cell">{app.title}</TableCell>
                        <TableCell className="hidden text-muted-foreground lg:table-cell">
                          <span className="block max-w-48 truncate">{app.location || '—'}</span>
                          <span className="text-xs">{WORK_ARRANGEMENT_LABEL[app.workArrangement]}</span>
                        </TableCell>
                        <TableCell className="hidden text-muted-foreground tabular-nums sm:table-cell">{formatDate(app.appliedDate)}</TableCell>
                        <TableCell>
                          <StatusSelect application={app} size="sm" className="w-32" />
                        </TableCell>
                        <TableCell className={cn('hidden tabular-nums lg:table-cell', followUpSoon ? 'font-medium text-destructive' : 'text-muted-foreground')}>
                          {formatDate(app.followUpDate)}
                        </TableCell>
                        <TableCell className="pr-4 text-right">
                          <ApplicationActionsMenu application={app} />
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
              {pageCount > 1 && (
                <nav aria-label="Pagination" className="flex items-center justify-between gap-2 border-t px-4 py-3">
                  <p className="text-sm text-muted-foreground">
                    Page {currentPage} of {pageCount}
                  </p>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>
                      <ChevronLeft />
                      Previous
                    </Button>
                    <Button variant="outline" size="sm" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}>
                      Next
                      <ChevronRight />
                    </Button>
                  </div>
                </nav>
              )}
            </div>
          )}
        </>
      )}
      <AddApplicationDialog open={addOpen} onOpenChange={setAddOpen} />
    </PageContainer>
  )
}
