import { Suspense } from 'react'
import type { Metadata } from 'next'
import { ApplicationsView } from '@/components/applications/applications-view'

export const metadata: Metadata = { title: 'Applications' }

export default function ApplicationsPage() {
  return (
    <Suspense>
      <ApplicationsView />
    </Suspense>
  )
}
