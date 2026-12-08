'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, LogOut } from 'lucide-react'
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
import { Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { PageContainer, PageHeader } from '@/components/layout/page-header'
import { useAppStore } from '@/lib/store'

const TIMEZONES = [
  { value: 'Europe/London', label: 'London (GMT)' },
  { value: 'Europe/Berlin', label: 'Berlin (CET)' },
  { value: 'America/New_York', label: 'New York (ET)' },
  { value: 'America/Los_Angeles', label: 'Los Angeles (PT)' },
  { value: 'Asia/Singapore', label: 'Singapore (SGT)' },
]

const NOTIFICATION_PREFS = [
  { id: 'followups', label: 'Follow-up reminders', description: 'Email me the day a follow-up is due.' },
  { id: 'interviews', label: 'Interview reminders', description: 'Remind me 24 hours before each interview.' },
  { id: 'weekly', label: 'Weekly summary', description: 'A Monday digest of your pipeline and activity.' },
  { id: 'product', label: 'Product updates', description: 'Occasional news about new ApplyFlow features.' },
] as const

type PrefId = (typeof NOTIFICATION_PREFS)[number]['id']

function AccountSection() {
  const { profile, updateProfile } = useAppStore()
  const [email, setEmail] = useState(profile.email)
  const [timezone, setTimezone] = useState('Europe/London')
  const [error, setError] = useState('')

  function save(event: React.FormEvent) {
    event.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email address.')
      return
    }
    setError('')
    updateProfile({ ...profile, email: email.trim() })
    toast.success('Account settings saved')
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Account</CardTitle>
        <CardDescription>Your sign-in email and regional preferences.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={save} noValidate className="flex flex-col gap-6">
          <FieldGroup className="grid gap-4 sm:grid-cols-2">
            <Field data-invalid={!!error || undefined}>
              <FieldLabel htmlFor="settings-email">Email address</FieldLabel>
              <Input id="settings-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!error} />
              <FieldError>{error}</FieldError>
            </Field>
            <Field>
              <FieldLabel htmlFor="settings-timezone">Time zone</FieldLabel>
              <Select items={TIMEZONES} value={timezone} onValueChange={(v) => v && setTimezone(v as string)}>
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
          <Button type="submit" className="self-end">
            Save changes
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

function SecuritySection() {
  const [values, setValues] = useState({ current: '', next: '', confirm: '' })
  const [errors, setErrors] = useState<Partial<typeof values>>({})
  const [saving, setSaving] = useState(false)
  const [twoFactor, setTwoFactor] = useState(false)

  async function save(event: React.FormEvent) {
    event.preventDefault()
    const next: Partial<typeof values> = {}
    if (!values.current) next.current = 'Enter your current password.'
    if (values.next.length < 8) next.next = 'Use at least 8 characters.'
    if (values.confirm !== values.next) next.confirm = 'Passwords do not match.'
    setErrors(next)
    const first = Object.keys(next)[0]
    if (first) {
      document.getElementById(`password-${first}`)?.focus()
      return
    }
    setSaving(true)
    await new Promise((r) => setTimeout(r, 600))
    setSaving(false)
    setValues({ current: '', next: '', confirm: '' })
    toast.success('Password updated')
  }

  const fields = [
    { key: 'current', label: 'Current password', autoComplete: 'current-password' },
    { key: 'next', label: 'New password', autoComplete: 'new-password' },
    { key: 'confirm', label: 'Confirm new password', autoComplete: 'new-password' },
  ] as const

  return (
    <Card>
      <CardHeader>
        <CardTitle>Password and security</CardTitle>
        <CardDescription>Keep your account secure.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <form onSubmit={save} noValidate className="flex flex-col gap-6">
          <FieldGroup className="grid gap-4 sm:grid-cols-3">
            {fields.map((f) => (
              <Field key={f.key} data-invalid={!!errors[f.key] || undefined}>
                <FieldLabel htmlFor={`password-${f.key}`}>{f.label}</FieldLabel>
                <Input
                  id={`password-${f.key}`}
                  type="password"
                  autoComplete={f.autoComplete}
                  value={values[f.key]}
                  onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                  aria-invalid={!!errors[f.key]}
                />
                <FieldError>{errors[f.key]}</FieldError>
              </Field>
            ))}
          </FieldGroup>
          <Button type="submit" className="self-end" disabled={saving}>
            {saving && <Loader2 className="animate-spin" />}
            Update password
          </Button>
        </form>
        <Separator />
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor="settings-2fa">Two-factor authentication</FieldLabel>
            <FieldDescription>Require a code from an authenticator app when signing in.</FieldDescription>
          </FieldContent>
          <Switch
            id="settings-2fa"
            checked={twoFactor}
            onCheckedChange={(checked) => {
              setTwoFactor(checked)
              toast.success(checked ? 'Two-factor authentication enabled' : 'Two-factor authentication disabled')
            }}
          />
        </Field>
      </CardContent>
    </Card>
  )
}

function NotificationsSection() {
  const [prefs, setPrefs] = useState<Record<PrefId, boolean>>({ followups: true, interviews: true, weekly: false, product: false })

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
              <Switch
                id={`pref-${pref.id}`}
                checked={prefs[pref.id]}
                onCheckedChange={(checked) => {
                  setPrefs((p) => ({ ...p, [pref.id]: checked }))
                  toast.success(`${pref.label} ${checked ? 'on' : 'off'}`)
                }}
              />
            </Field>
          ))}
        </FieldGroup>
      </CardContent>
    </Card>
  )
}

function SignOutSection() {
  const router = useRouter()
  const [open, setOpen] = useState(false)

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
              <AlertDialogAction
                onClick={() => {
                  toast.success('Signed out')
                  router.push('/login')
                }}
              >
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
  return (
    <PageContainer className="max-w-4xl">
      <PageHeader title="Settings" description="Manage your account, security and notifications." />
      <AccountSection />
      <SecuritySection />
      <NotificationsSection />
      <SignOutSection />
    </PageContainer>
  )
}
