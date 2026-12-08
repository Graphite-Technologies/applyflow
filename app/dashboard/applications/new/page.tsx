import type { Metadata } from 'next'
import { NewApplicationView } from '@/components/applications/new-application-view'

export const metadata: Metadata = { title: 'New application' }

export default function NewApplicationPage() {
  return <NewApplicationView />
}
