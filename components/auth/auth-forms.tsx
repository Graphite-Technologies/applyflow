'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Loader2, MailCheck } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type Errors = Record<string, string | undefined>

function useMockSubmit() {
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)

  async function run(prefix: string, next: Errors, action: () => void) {
    setErrors(next)
    const first = Object.keys(next).find((k) => next[k])
    if (first) {
      document.getElementById(`${prefix}-${first}`)?.focus()
      return
    }
    setSubmitting(true)
    await new Promise((r) => setTimeout(r, 700))
    setSubmitting(false)
    action()
  }

  return { errors, setErrors, submitting, run }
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

export function LoginForm() {
  const router = useRouter()
  const [email, setEmail] = useState('maya.okafor@example.com')
  const [password, setPassword] = useState('')
  const { errors, submitting, run } = useMockSubmit()

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Welcome back</CardTitle>
        <CardDescription>Sign in to keep your job search moving.</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          noValidate
          className="flex flex-col gap-6"
          onSubmit={(e) => {
            e.preventDefault()
            void run(
              'login',
              {
                email: EMAIL_RE.test(email) ? undefined : 'Enter a valid email address.',
                password: password ? undefined : 'Enter your password.',
              },
              () => {
                toast.success('Signed in', { description: 'Demo mode — any password works.' })
                router.push('/dashboard')
              },
            )
          }}
        >
          <FieldGroup>
            <TextField id="login-email" label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
            <TextField
              id="login-password"
              label="Password"
              type="password"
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
  const { errors, submitting, run } = useMockSubmit()
  const set = (key: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setValues((v) => ({ ...v, [key]: e.target.value }))

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Create your account</CardTitle>
        <CardDescription>Track applications, prepare for interviews and analyse roles with AI.</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          noValidate
          className="flex flex-col gap-6"
          onSubmit={(e) => {
            e.preventDefault()
            void run(
              'signup',
              {
                name: values.name.trim() ? undefined : 'Enter your full name.',
                email: EMAIL_RE.test(values.email) ? undefined : 'Enter a valid email address.',
                password: values.password.length >= 8 ? undefined : 'Use at least 8 characters.',
              },
              () => {
                toast.success('Account created', { description: 'Welcome to ApplyFlow.' })
                router.push('/dashboard')
              },
            )
          }}
        >
          <FieldGroup>
            <TextField id="signup-name" label="Full name" autoComplete="name" value={values.name} onChange={set('name')} error={errors.name} />
            <TextField id="signup-email" label="Email" type="email" autoComplete="email" value={values.email} onChange={set('email')} error={errors.email} />
            <Field data-invalid={!!errors.password || undefined}>
              <FieldLabel htmlFor="signup-password">Password</FieldLabel>
              <Input id="signup-password" type="password" autoComplete="new-password" value={values.password} onChange={set('password')} aria-invalid={!!errors.password} />
              <FieldDescription>At least 8 characters.</FieldDescription>
              <FieldError>{errors.password}</FieldError>
            </Field>
          </FieldGroup>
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
  const [sentTo, setSentTo] = useState<string | null>(null)
  const { errors, submitting, run } = useMockSubmit()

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
            <Button render={<Link href="/login" />}>Back to sign in</Button>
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
            <form
              noValidate
              className="flex flex-col gap-6"
              onSubmit={(e) => {
                e.preventDefault()
                void run('forgot', { email: EMAIL_RE.test(email) ? undefined : 'Enter a valid email address.' }, () => {
                  setSentTo(email.trim())
                  toast.success('Reset link sent')
                })
              }}
            >
              <FieldGroup>
                <TextField id="forgot-email" label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
              </FieldGroup>
              <Button type="submit" disabled={submitting}>
                {submitting && <Loader2 className="animate-spin" />}
                Send reset link
              </Button>
            </form>
          </CardContent>
          <CardFooter className="justify-center">
            <Button variant="ghost" size="sm" render={<Link href="/login" />}>
              <ArrowLeft />
              Back to sign in
            </Button>
          </CardFooter>
        </>
      )}
    </Card>
  )
}
