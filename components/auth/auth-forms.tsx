'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Eye, EyeOff, Loader2, MailCheck } from 'lucide-react'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { createClient } from '@/lib/supabase/client'

const signInSchema = z.object({
  email: z.email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.'),
})

const signUpSchema = z.object({
  name: z.string().trim().min(1, 'Enter your full name.'),
  email: z.email('Enter a valid email address.'),
  password: z.string().min(8, 'Use at least 8 characters.'),
})

const forgotPasswordSchema = z.object({
  email: z.email('Enter a valid email address.'),
})

const updatePasswordSchema = z
  .object({
    password: z.string().min(8, 'Use at least 8 characters.'),
    confirm: z.string().min(1, 'Confirm your new password.'),
  })
  .refine((v) => v.password === v.confirm, {
    path: ['confirm'],
    message: 'Passwords do not match.',
  })

type Errors = Record<string, string | undefined>

function toFieldErrors(error: z.ZodError): Errors {
  const errors: Errors = {}
  for (const issue of error.issues) {
    const key = issue.path[0]
    if (typeof key === 'string' && !errors[key]) errors[key] = issue.message
  }
  return errors
}

function messageFromError(error: { message?: string } | null, fallback: string): string {
  const message = error?.message ?? ''
  if (/invalid login credentials/i.test(message)) return 'Invalid email or password.'
  if (/email not confirmed/i.test(message)) return 'Please confirm your email address before signing in.'
  if (/already registered|already exists/i.test(message)) return 'An account with this email already exists.'
  if (/password should be at least/i.test(message)) return 'Password must be at least 8 characters.'
  if (/session.*(missing|expired)|refresh token not found/i.test(message))
    return 'Your reset link has expired. Request a new one below.'
  return message || fallback
}

function TextField({
  id,
  label,
  error,
  hint,
  ...props
}: React.ComponentProps<typeof Input> & { id: string; label: string; error?: string; hint?: React.ReactNode }) {
  return (
    <Field data-invalid={!!error || undefined}>
      <div className="flex items-center justify-between gap-2">
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        {hint}
      </div>
      <Input id={id} aria-invalid={!!error} {...props} />
      <FieldError>{error}</FieldError>
    </Field>
  )
}

function PasswordField({
  id,
  label,
  error,
  hint,
  description,
  autoComplete,
  value,
  onChange,
}: {
  id: string
  label: string
  error?: string
  hint?: React.ReactNode
  description?: React.ReactNode
  autoComplete?: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
}) {
  const [visible, setVisible] = useState(false)

  return (
    <Field data-invalid={!!error || undefined}>
      <div className="flex items-center justify-between gap-2">
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        {hint}
      </div>
      <div className="relative">
        <Input
          id={id}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          value={value}
          onChange={onChange}
          aria-invalid={!!error}
          className="pr-9"
        />
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          onClick={() => setVisible((v) => !v)}
          className="absolute top-1 right-1 text-muted-foreground hover:text-foreground"
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </Button>
      </div>
      {description && <FieldDescription>{description}</FieldDescription>}
      <FieldError>{error}</FieldError>
    </Field>
  )
}

export function LoginForm() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setFormError('')
    const parsed = signInSchema.safeParse({ email, password })
    if (!parsed.success) {
      setErrors(toFieldErrors(parsed.error))
      return
    }
    setErrors({})
    setSubmitting(true)

    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    })
    setSubmitting(false)

    if (error) {
      setFormError(messageFromError(error, 'Unable to sign in. Please try again.'))
      return
    }

    router.replace('/dashboard')
    router.refresh()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Welcome back</CardTitle>
        <CardDescription>Sign in to keep your job search moving.</CardDescription>
      </CardHeader>
      <CardContent>
        <form noValidate className="flex flex-col gap-6" onSubmit={handleSubmit}>
          <FieldGroup>
            <TextField
              id="login-email"
              label="Email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
            />
            <PasswordField
              id="login-password"
              label="Password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              hint={
                <Link href="/forgot-password" className="text-sm text-primary hover:underline">
                  Forgot password?
                </Link>
              }
            />
          </FieldGroup>
          {formError && <p className="text-sm text-destructive">{formError}</p>}
          <Button type="submit" disabled={submitting}>
            {submitting && <Loader2 className="animate-spin" />}
            Sign in
          </Button>
        </form>
      </CardContent>
      <CardFooter className="justify-center text-sm text-muted-foreground">
        <p>
          New to ApplyFlow?{' '}
          <Link href="/signup" className="font-medium text-primary hover:underline">
            Create an account
          </Link>
        </p>
      </CardFooter>
    </Card>
  )
}

export function SignupForm() {
  const router = useRouter()
  const [values, setValues] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [confirmationSentTo, setConfirmationSentTo] = useState<string | null>(null)
  const set = (key: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setValues((v) => ({ ...v, [key]: e.target.value }))

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setFormError('')
    const parsed = signUpSchema.safeParse(values)
    if (!parsed.success) {
      setErrors(toFieldErrors(parsed.error))
      return
    }
    setErrors({})
    setSubmitting(true)

    const supabase = createClient()
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        data: { full_name: parsed.data.name },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })
    setSubmitting(false)

    if (error) {
      setFormError(messageFromError(error, 'Unable to create your account. Please try again.'))
      return
    }

    if (data.session) {
      toast.success('Account created', { description: 'Welcome to ApplyFlow.' })
      router.replace('/dashboard')
      router.refresh()
      return
    }

    setConfirmationSentTo(parsed.data.email)
  }

  if (confirmationSentTo) {
    return (
      <Card>
        <CardHeader className="items-center text-center">
          <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-secondary text-primary">
            <MailCheck className="size-5" aria-hidden="true" />
          </div>
          <CardTitle className="text-xl">Confirm your email</CardTitle>
          <CardDescription>
            We sent a confirmation link to <span className="font-medium text-foreground">{confirmationSentTo}</span>. Open it
            to activate your account.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <Link href="/login" className={buttonVariants()}>Back to sign in</Link>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Create your account</CardTitle>
        <CardDescription>Track applications, prepare for interviews and analyse roles with AI.</CardDescription>
      </CardHeader>
      <CardContent>
        <form noValidate className="flex flex-col gap-6" onSubmit={handleSubmit}>
          <FieldGroup>
            <TextField id="signup-name" label="Full name" autoComplete="name" value={values.name} onChange={set('name')} error={errors.name} />
            <TextField id="signup-email" label="Email" type="email" autoComplete="email" value={values.email} onChange={set('email')} error={errors.email} />
            <PasswordField
              id="signup-password"
              label="Password"
              autoComplete="new-password"
              value={values.password}
              onChange={set('password')}
              error={errors.password}
              description="At least 8 characters."
            />
          </FieldGroup>
          {formError && <p className="text-sm text-destructive">{formError}</p>}
          <Button type="submit" disabled={submitting}>
            {submitting && <Loader2 className="animate-spin" />}
            Create account
          </Button>
        </form>
      </CardContent>
      <CardFooter className="justify-center text-sm text-muted-foreground">
        <p>
          Already have an account?{' '}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </CardFooter>
    </Card>
  )
}

export function ForgotPasswordForm() {
  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setFormError('')
    const parsed = forgotPasswordSchema.safeParse({ email })
    if (!parsed.success) {
      setErrors(toFieldErrors(parsed.error))
      return
    }
    setErrors({})
    setSubmitting(true)

    const supabase = createClient()
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    })
    setSubmitting(false)

    if (error) {
      setFormError(messageFromError(error, 'Unable to send a reset link. Please try again.'))
      return
    }

    setSentTo(parsed.data.email)
    toast.success('Reset link sent')
  }

  return (
    <Card>
      {sentTo ? (
        <>
          <CardHeader className="items-center text-center">
            <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-secondary text-primary">
              <MailCheck className="size-5" aria-hidden="true" />
            </div>
            <CardTitle className="text-xl">Check your inbox</CardTitle>
            <CardDescription>
              If an account exists for <span className="font-medium text-foreground">{sentTo}</span>, you&apos;ll receive a reset link shortly.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Link href="/login" className={buttonVariants()}>Back to sign in</Link>
            <Button variant="ghost" onClick={() => setSentTo(null)}>
              Use a different email
            </Button>
          </CardContent>
        </>
      ) : (
        <>
          <CardHeader>
            <CardTitle className="text-xl">Reset your password</CardTitle>
            <CardDescription>Enter your account email and we&apos;ll send you a reset link.</CardDescription>
          </CardHeader>
          <CardContent>
            <form noValidate className="flex flex-col gap-6" onSubmit={handleSubmit}>
              <FieldGroup>
                <TextField id="forgot-email" label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
              </FieldGroup>
              {formError && <p className="text-sm text-destructive">{formError}</p>}
              <Button type="submit" disabled={submitting}>
                {submitting && <Loader2 className="animate-spin" />}
                Send reset link
              </Button>
            </form>
          </CardContent>
          <CardFooter className="justify-center">
            <Link href="/login" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
              <ArrowLeft />
              Back to sign in
            </Link>
          </CardFooter>
        </>
      )}
    </Card>
  )
}

export function UpdatePasswordForm() {
  const router = useRouter()
  const [values, setValues] = useState({ password: '', confirm: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const set = (key: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setValues((v) => ({ ...v, [key]: e.target.value }))

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setFormError('')
    const parsed = updatePasswordSchema.safeParse(values)
    if (!parsed.success) {
      setErrors(toFieldErrors(parsed.error))
      return
    }
    setErrors({})
    setSubmitting(true)

    const supabase = createClient()
    const { error } = await supabase.auth.updateUser({ password: parsed.data.password })
    setSubmitting(false)

    if (error) {
      setFormError(messageFromError(error, 'Unable to update your password. Please try again.'))
      return
    }

    toast.success('Password updated', { description: 'You can now sign in with your new password.' })
    router.replace('/dashboard')
    router.refresh()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Set a new password</CardTitle>
        <CardDescription>Choose a new password for your ApplyFlow account.</CardDescription>
      </CardHeader>
      <CardContent>
        <form noValidate className="flex flex-col gap-6" onSubmit={handleSubmit}>
          <FieldGroup>
            <PasswordField
              id="reset-password"
              label="New password"
              autoComplete="new-password"
              value={values.password}
              onChange={set('password')}
              error={errors.password}
            />
            <PasswordField
              id="reset-confirm"
              label="Confirm new password"
              autoComplete="new-password"
              value={values.confirm}
              onChange={set('confirm')}
              error={errors.confirm}
            />
          </FieldGroup>
          {formError && (
            <div className="flex flex-col gap-1 text-sm text-destructive">
              <p>{formError}</p>
              {/expired/i.test(formError) && (
                <Link href="/forgot-password" className="text-primary hover:underline">
                  Request a new reset link
                </Link>
              )}
            </div>
          )}
          <Button type="submit" disabled={submitting}>
            {submitting && <Loader2 className="animate-spin" />}
            Update password
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
