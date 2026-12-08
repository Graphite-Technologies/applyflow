'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { PageContainer, PageHeader } from '@/components/layout/page-header'
import { useAppStore } from '@/lib/store'
import { ApplicationForm } from './application-form'

export function NewApplicationView() {
  const router = useRouter()
  const { addApplication } = useAppStore()

  return (
    <PageContainer className="max-w-4xl">
      <PageHeader
        eyebrow={
          <Button variant="ghost" size="sm" className="-ml-2.5 w-fit text-muted-foreground" render={<Link href="/dashboard/applications" />}>
            <ArrowLeft />
            Applications
          </Button>
        }
        title="New application"
        description="Capture the role details now. Paste the job description to run an AI analysis later."
      />
      <Card>
        <CardContent>
          <ApplicationForm
            idPrefix="new"
            submitLabel="Save application"
            onCancel={() => router.push('/dashboard/applications')}
            onSubmit={(values) => {
              const app = addApplication(values)
              toast.success('Application added', { description: `${app.company} · ${app.title}` })
              router.push(`/dashboard/applications/${app.id}`)
            }}
          />
        </CardContent>
      </Card>
    </PageContainer>
  )
}
