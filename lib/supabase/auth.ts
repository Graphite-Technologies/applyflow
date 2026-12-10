import { createClient } from './server'

export interface AuthUser {
  id: string
  email: string | null
  fullName: string | null
}

/**
 * Authoritative server-side check of the current Supabase user.
 *
 * Uses getUser() (not getSession()) so the session is validated against the
 * Auth server rather than trusting locally-stored token state. Call this from
 * Server Components, Route Handlers or Server Actions whenever a user identity
 * is required for authorization.
 */
export async function getCurrentUser(): Promise<AuthUser | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const meta = user.user_metadata
  const fullName =
    typeof meta?.full_name === 'string' && meta.full_name
      ? meta.full_name
      : typeof meta?.name === 'string' && meta.name
        ? meta.name
        : null

  return {
    id: user.id,
    email: user.email ?? null,
    fullName,
  }
}
