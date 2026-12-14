'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, LogOut } from 'lucide-react'
import { useTheme } from 'next-themes'
import { toast } from 'sonner'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { Field, FieldContent, FieldDescription, FieldLabel, FieldGroup } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { PageContainer, PageHeader } from '@/components/layout/page-header'
import { useAuthUser } from '@/components/auth/auth-provider'
import { createClient } from '@/lib/supabase/client'
import { useProfile } from '@/lib/queries/profile'
import { useUpdateNotificationPreferences, useUpdateTimezone } from '@/lib/queries/mutations'

const TIMEZONES = [
  { value: 'UTC', label: 'UTC' },
  { value: 'Africa/Lagos', label: 'West Africa Time (WAT) — UTC+01:00' },
  { value: 'Europe/London', label: 'London (GMT)' },
  { value: 'Europe/Berlin', label: 'Berlin (CET)' },
  { value: 'America/New_York', label: 'New York (ET)' },
  { value: 'America/Los_Angeles', label: 'Los Angeles (PT)' },
  { value: 'Asia/Singapore', label: 'Singapore (SGT)' },
]

const THEME_OPTIONS = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
]

const NOTIFICATION_PREFS = [
  { id: 'followups', label: 'Follow-up reminders', description: 'Email me the day a follow-up is due.' },
  { id: 'interviews', label: 'Interview reminders', description: 'Remind me 24 hours before each interview.' },
  { id: 'weekly', label: 'Weekly summary', description: 'A Monday digest of your pipeline and activity.' },
  { id: 'product', label: 'Product updates', description: 'Occasional news about new ApplyFlow features.' },
] as const

type PrefId = (typeof NOTIFICATION_PREFS)[number]['id']

const DEFAULT_PREFS: Record<PrefId, boolean> = { followups: true, interviews: true, weekly: false, product: false }

function AccountSection({ timezone, email }: { timezone: string | null; email: string }) {
  const updateTimezone = useUpdateTimezone()
  const [value, setValue] = useState(timezone ?? 'UTC')

  return (
    <Card>
      <CardHeader>
        <CardTitle>Account</CardTitle>
        <CardDescription>Your sign-in email and regional preferences.</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            updateTimezone.mutate(value, {
              onSuccess: () => toast.success('Account settings saved'),
              onError: (error) => toast.error('Could not save settings', { description: error.message }),
            })
          }}
          noValidate
          className="flex flex-col gap-6"
        >
          <FieldGroup className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="settings-email">Email address</FieldLabel>
              <Input id="settings-email" type="email" value={email} disabled />
              <FieldDescription>Email is managed by your sign-in account.</FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="settings-timezone">Time zone</FieldLabel>
              <Select items={TIMEZONES} value={value} onValueChange={(v) => v && setValue(v as string)}>
                <SelectTrigger id="settings-timezone" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TIMEZONES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </FieldGroup>
          <Button type="submit" className="self-end" disabled={updateTimezone.isPending}>
            {updateTimezone.isPending && <Loader2 className="animate-spin" />}
            Save changes
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

function NotificationsSection({ prefs }: { prefs: Record<string, unknown> }) {
  const updatePrefs = useUpdateNotificationPreferences()
  const [values, setValues] = useState<Record<PrefId, boolean>>(() => {
    const next = { ...DEFAULT_PREFS }
    for (const id of Object.keys(DEFAULT_PREFS) as PrefId[]) {
      if (typeof prefs[id] === 'boolean') next[id] = prefs[id] as boolean
    }
    return next
  })

  function toggle(id: PrefId, checked: boolean) {
    const next = { ...values, [id]: checked }
    setValues(next)
    updatePrefs.mutate(next, {
      onSuccess: () => toast.success(`${NOTIFICATION_PREFS.find((p) => p.id === id)?.label ?? 'Preference'} ${checked ? 'on' : 'off'}`),
      onError: (error) => {
        setValues(values)
        toast.error('Could not save preferences', { description: error.message })
      },
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notification preferences</CardTitle>
        <CardDescription>Choose which emails ApplyFlow sends you.</CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup className="gap-0 divide-y">
          {NOTIFICATION_PREFS.map((pref) => (
            <Field key={pref.id} orientation="horizontal" className="py-4 first:pt-0 last:pb-0">
              <FieldContent>
                <FieldLabel htmlFor={`pref-${pref.id}`}>{pref.label}</FieldLabel>
                <FieldDescription>{pref.description}</FieldDescription>
              </FieldContent>
              <Switch id={`pref-${pref.id}`} checked={values[pref.id]} onCheckedChange={(checked) => toggle(pref.id, checked)} />
            </Field>
          ))}
        </FieldGroup>
      </CardContent>
    </Card>
  )
}

function AppearanceSection() {
  const { theme, setTheme } = useTheme()

  return (
    <Card>
      <CardHeader>
        <CardTitle>Appearance</CardTitle>
        <CardDescription>Choose how ApplyFlow looks to you.</CardDescription>
      </CardHeader>
      <CardContent>
        <Field>
          <FieldLabel htmlFor="settings-theme">Theme</FieldLabel>
          <Select items={THEME_OPTIONS} value={theme ?? 'system'} onValueChange={(v) => v && setTheme(v as string)}>
            <SelectTrigger id="settings-theme" className="w-full sm:max-w-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {THEME_OPTIONS.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </CardContent>
    </Card>
  )
}

function SignOutSection() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  async function signOut() {
    setSigningOut(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    toast.success('Signed out')
    router.replace('/login')
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sign out</CardTitle>
        <CardDescription>End your session on this device.</CardDescription>
      </CardHeader>
      <CardContent>
        <Button variant="outline" onClick={() => setOpen(true)}>
          <LogOut />
          Sign out
        </Button>
        <AlertDialog open={open} onOpenChange={setOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Sign out of ApplyFlow?</AlertDialogTitle>
              <AlertDialogDescription>You&apos;ll need to sign in again to see your applications.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction disabled={signingOut} onClick={signOut}>
                Sign out
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  )
}

export function SettingsView() {
  const profileQuery = useProfile()
  const user = useAuthUser()

  if (profileQuery.isLoading) {
    return (
      <PageContainer className="max-w-4xl">
        <PageHeader title="Settings" description="Manage your account, security and notifications." />
        <Skeleton className="h-96 w-full" />
      </PageContainer>
    )
  }

  if (profileQuery.isError) {
    return (
      <PageContainer className="max-w-4xl">
        <PageHeader title="Settings" description="Manage your account, security and notifications." />
        <Empty className="rounded-xl border bg-card py-16">
          <EmptyHeader>
            <EmptyTitle>Could not load settings</EmptyTitle>
            <EmptyDescription>Something went wrong while fetching your account.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={() => profileQuery.refetch()}>
              Retry
            </Button>
          </EmptyContent>
        </Empty>
      </PageContainer>
    )
  }

  const data = profileQuery.data
  return (
    <PageContainer className="max-w-4xl">
      <PageHeader title="Settings" description="Manage your account, security and notifications." />
      <AccountSection timezone={data?.timezone ?? null} email={user?.email ?? ''} />
      <AppearanceSection />
      <NotificationsSection prefs={data?.notificationPreferences ?? {}} />
      <SignOutSection />
    </PageContainer>
  )
}
