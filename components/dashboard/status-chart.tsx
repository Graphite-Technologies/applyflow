'use client'

import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { Skeleton } from '@/components/ui/skeleton'
import { STATUSES } from '@/lib/constants'
import { useApplications } from '@/lib/queries/applications'

const chartConfig = {
  saved: { label: 'Saved', color: 'var(--chart-1)' },
  applied: { label: 'Applied', color: 'var(--chart-2)' },
  interview: { label: 'Interview', color: 'var(--chart-3)' },
  offer: { label: 'Offer', color: 'var(--chart-4)' },
  rejected: { label: 'Rejected', color: 'var(--chart-5)' },
  count: { label: 'Applications' },
} satisfies ChartConfig

export function StatusChart() {
  const applicationsQuery = useApplications()
  const applications = applicationsQuery.data ?? []
  const data = STATUSES.map((s) => ({
    status: s.value,
    label: s.label,
    count: applications.filter((a) => a.status === s.value).length,
  }))

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Application status</CardTitle>
        <CardDescription>Where every application currently sits in your pipeline.</CardDescription>
      </CardHeader>
      <CardContent>
        {applicationsQuery.isLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : (
          <ChartContainer config={chartConfig} className="aspect-auto h-64 w-full">
            <BarChart data={data} margin={{ left: -20, right: 8, top: 8 }} accessibilityLayer>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={40} />
              <ChartTooltip cursor={{ fill: 'var(--muted)' }} content={<ChartTooltipContent hideIndicator />} />
              <Bar dataKey="count" radius={6} maxBarSize={56}>
                {data.map((entry) => (
                  <Cell key={entry.status} fill={`var(--color-${entry.status})`} />
                ))}
              </Bar>
            </BarChart>
          </ChartContainer>
        )}
        <ul className="sr-only">
          {data.map((d) => (
            <li key={d.status}>
              {d.label}: {d.count}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
