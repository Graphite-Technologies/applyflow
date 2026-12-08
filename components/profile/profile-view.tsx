'use client'

import { useState } from 'react'
import { Loader2, X } from 'lucide-react'
import { toast } from 'sonner'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { PageContainer, PageHeader } from '@/components/layout/page-header'
import { initials } from '@/components/layout/user-menu'
import { WORK_ARRANGEMENTS } from '@/lib/constants'
import { useAppStore } from '@/lib/store'
import type { Profile } from '@/lib/types'

const ARRANGEMENT_OPTIONS = [{ value: 'any', label: 'No preference' }, ...WORK_ARRANGEMENTS]

export function ProfileView() {
  const { profile, updateProfile } = useAppStore()
  const [values, setValues] = useState<Profile>(profile)
  const [skillDraft, setSkillDraft] = useState('')
  const [errors, setErrors] = useState<{ fullName?: string; email?: string }>({})
  const [saving, setSaving] = useState(false)

  function set<K extends keyof Profile>(key: K, value: Profile[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  function addSkill() {
    const skill = skillDraft.trim().replace(/,$/, '')
    if (!skill) return
    if (!values.skills.some((s) => s.toLowerCase() === skill.toLowerCase())) set('skills', [...values.skills, skill])
    setSkillDraft('')
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const next: typeof errors = {}
    if (!values.fullName.trim()) next.fullName = 'Enter your full name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) next.email = 'Enter a valid email address.'
    setErrors(next)
    const first = Object.keys(next)[0]
    if (first) {
      document.getElementById(`profile-${first}`)?.focus()
      return
    }
    setSaving(true)
    await new Promise((r) => setTimeout(r, 500))
    updateProfile({ ...values, fullName: values.fullName.trim(), email: values.email.trim() })
    setSaving(false)
    toast.success('Profile saved', { description: 'Your skills will be used in new AI analyses.' })
  }

  return (
    <PageContainer className="max-w-4xl">
      <PageHeader title="Profile" description="Your candidate profile powers skill matching in the AI Job Analyser." />
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Personal details</CardTitle>
            <CardDescription>How you appear across ApplyFlow.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <div className="flex items-center gap-4">
              <Avatar className="size-14">
                <AvatarFallback className="bg-secondary text-base font-medium text-secondary-foreground">
                  {initials(values.fullName || profile.fullName)}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <p className="font-medium text-foreground">{values.fullName || 'Your name'}</p>
                <p className="text-sm text-muted-foreground">{values.headline || 'Add a headline'}</p>
              </div>
            </div>
            <FieldGroup className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={!!errors.fullName || undefined}>
                <FieldLabel htmlFor="profile-fullName">Full name</FieldLabel>
                <Input id="profile-fullName" autoComplete="name" value={values.fullName} onChange={(e) => set('fullName', e.target.value)} aria-invalid={!!errors.fullName} maxLength={120} />
                <FieldError>{errors.fullName}</FieldError>
              </Field>
              <Field data-invalid={!!errors.email || undefined}>
                <FieldLabel htmlFor="profile-email">Email</FieldLabel>
                <Input id="profile-email" type="email" autoComplete="email" value={values.email} onChange={(e) => set('email', e.target.value)} aria-invalid={!!errors.email} />
                <FieldError>{errors.email}</FieldError>
              </Field>
              <Field className="sm:col-span-2">
                <FieldLabel htmlFor="profile-headline">Headline</FieldLabel>
                <Input id="profile-headline" value={values.headline} onChange={(e) => set('headline', e.target.value)} placeholder="e.g. Frontend Engineer" maxLength={120} />
              </Field>
              <Field className="sm:col-span-2">
                <FieldLabel htmlFor="profile-summary">Professional summary</FieldLabel>
                <Textarea id="profile-summary" value={values.summary} onChange={(e) => set('summary', e.target.value)} className="min-h-28" maxLength={2000} />
              </Field>
            </FieldGroup>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Candidate skills</CardTitle>
            <CardDescription>Used to find matches and gaps in job descriptions.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Field>
              <FieldLabel htmlFor="profile-skill">Add a skill</FieldLabel>
              <div className="flex gap-2">
                <Input
                  id="profile-skill"
                  value={skillDraft}
                  onChange={(e) => setSkillDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.key === 'Enter' || e.key === ',') && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                      e.preventDefault()
                      addSkill()
                    }
                  }}
                  placeholder="e.g. Playwright"
                  maxLength={40}
                />
                <Button type="button" variant="outline" onClick={addSkill}>
                  Add
                </Button>
              </div>
              <FieldDescription>Press Enter or comma to add.</FieldDescription>
            </Field>
            {values.skills.length === 0 ? (
              <p className="text-sm text-muted-foreground">No skills added yet.</p>
            ) : (
              <ul className="flex flex-wrap gap-2" aria-label="Your skills">
                {values.skills.map((skill) => (
                  <li key={skill} className="inline-flex h-8 items-center gap-1 rounded-md border bg-secondary pr-1 pl-2.5 text-sm text-secondary-foreground">
                    {skill}
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      aria-label={`Remove ${skill}`}
                      onClick={() => set('skills', values.skills.filter((s) => s !== skill))}
                    >
                      <X />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Job preferences</CardTitle>
            <CardDescription>Where and how you want to work.</CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="profile-location">Preferred location</FieldLabel>
                <Input id="profile-location" value={values.preferredLocation} onChange={(e) => set('preferredLocation', e.target.value)} placeholder="e.g. London, UK" maxLength={120} />
              </Field>
              <Field>
                <FieldLabel htmlFor="profile-arrangement">Work arrangement preference</FieldLabel>
                <Select items={ARRANGEMENT_OPTIONS} value={values.workArrangement} onValueChange={(v) => v && set('workArrangement', v as Profile['workArrangement'])}>
                  <SelectTrigger id="profile-arrangement" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ARRANGEMENT_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </FieldGroup>
          </CardContent>
        </Card>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" disabled={saving} onClick={() => { setValues(profile); setErrors({}) }}>
            Reset
          </Button>
          <Button type="submit" disabled={saving}>
            {saving && <Loader2 className="animate-spin" />}
            Save profile
          </Button>
        </div>
      </form>
    </PageContainer>
  )
}
