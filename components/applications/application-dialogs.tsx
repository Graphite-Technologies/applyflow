'use client'

import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useCreateApplication, useDeleteApplication, useUpdateApplication } from '@/lib/queries/mutations'
import type { Application } from '@/lib/types'
import { ApplicationForm } from './application-form'

export function AddApplicationDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const router = useRouter()
  const createApplication = useCreateApplication()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add application</DialogTitle>
          <DialogDescription>Track a new role. You can add notes, interviews and AI analysis later.</DialogDescription>
        </DialogHeader>
        {open && (
          <ApplicationForm
            compact
            idPrefix="add"
            submitLabel="Add application"
            onCancel={() => onOpenChange(false)}
            onSubmit={async (values) => {
              try {
                const app = await createApplication.mutateAsync(values)
                onOpenChange(false)
                toast.success('Application added', {
                  description: `${app.company} · ${app.title}`,
                  action: { label: 'View', onClick: () => router.push(`/dashboard/applications/${app.id}`) },
                })
              } catch (error) {
                toast.error('Could not add application', { description: (error as Error).message })
              }
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

export function EditApplicationDialog({
  application,
  open,
  onOpenChange,
}: {
  application: Application
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const updateApplication = useUpdateApplication()
  const { company, title, location, workArrangement, status, jobUrl, appliedDate, followUpDate, salary, description } =
    application

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit application</DialogTitle>
          <DialogDescription>
            Update the details for {application.company} · {application.title}.
          </DialogDescription>
        </DialogHeader>
        {open && (
          <ApplicationForm
            compact
            idPrefix={`edit-${application.id}`}
            submitLabel="Save changes"
            initialValues={{ company, title, location, workArrangement, status, jobUrl, appliedDate, followUpDate, salary, description }}
            onCancel={() => onOpenChange(false)}
            onSubmit={async (values) => {
              try {
                await updateApplication.mutateAsync({ id: application.id, input: values })
                onOpenChange(false)
                toast.success('Application updated', { description: `${values.company} · ${values.title}` })
              } catch (error) {
                toast.error('Could not update application', { description: (error as Error).message })
              }
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

export function DeleteApplicationDialog({
  application,
  open,
  onOpenChange,
  onDeleted,
}: {
  application: Application
  open: boolean
  onOpenChange: (open: boolean) => void
  onDeleted?: () => void
}) {
  const deleteApplication = useDeleteApplication()

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this application?</AlertDialogTitle>
          <AlertDialogDescription>
            {application.company} · {application.title} will be permanently removed, including its notes, saved AI
            analysis and scheduled interviews.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={deleteApplication.isPending}
            onClick={() => {
              deleteApplication.mutate(application.id, {
                onSuccess: () => {
                  onOpenChange(false)
                  onDeleted?.()
                  toast.success('Application deleted', { description: `${application.company} · ${application.title}` })
                },
                onError: (error) => toast.error('Could not delete application', { description: error.message }),
              })
            }}
          >
            Delete application
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
