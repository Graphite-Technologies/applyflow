'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import { buttonVariants } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { PageContainer, PageHeader } from '@/components/layout/page-header'
import { useCreateApplication } from '@/lib/queries/mutations'
import { ApplicationForm } from './application-form'

export function NewApplicationView() {
  const router = useRouter()
  const createApplication = useCreateApplication()

  return (
    <PageContainer className="max-w-4xl">
      <PageHeader
        eyebrow={
          <Link href="/dashboard/applications" className={buttonVariants({ variant: 'ghost', size: 'sm', className: '-ml-2.5 w-fit text-muted-foreground' })}>
            <ArrowLeft />
            Applications
          </Link>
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
            onSubmit={async (values) => {
              try {
                const app = await createApplication.mutateAsync(values)
                toast.success('Application added', { description: `${app.company} · ${app.title}` })
                router.push(`/dashboard/applications/${app.id}`)
              } catch (error) {
                toast.error('Could not add application', { description: (error as Error).message })
              }
            }}
          />
        </CardContent>
      </Card>
    </PageContainer>
  )
}
