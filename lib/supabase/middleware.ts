import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

const PROTECTED_PREFIX = '/dashboard'
const AUTH_PATHS = new Set(['/login', '/signup'])

/**
 * Refreshes the Supabase auth session on every matched request, forwards the
 * refreshed token to both the server and the browser via cookies, and performs
 * route gating:
 *
 * - `/dashboard*` requires an authenticated user, otherwise redirect to `/login`.
 * - `/login` and `/signup` redirect to `/dashboard` when already authenticated.
 *
 * This is invoked from the root `proxy.ts` (Next.js 16 renamed `middleware.ts`
 * to `proxy.ts`). It is not the sole authorization check — the dashboard layout
 * re-verifies the user with getUser() on the server.
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !key) {
    // Without credentials there is nothing to refresh. Continue the request so a
    // missing-env build/run still reaches the app (the clients throw clearly).
    return supabaseResponse
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        supabaseResponse = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        )
        Object.entries(headers).forEach(([key, value]) =>
          supabaseResponse.headers.set(key, value),
        )
      },
    },
  })

  const pathname = request.nextUrl.pathname

  // Authoritative server-side check. getUser() validates the session against the
  // Auth server rather than only verifying the JWT signature locally. A
  // transient network/auth failure must fail closed: an unverifiable user is
  // treated as unauthenticated so protected routes are never exposed.
  let authenticated = false
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    authenticated = Boolean(user)
  } catch {
    authenticated = false
  }

  let redirectPath: string | null = null
  if (pathname.startsWith(PROTECTED_PREFIX) && !authenticated) {
    redirectPath = '/login'
  } else if (AUTH_PATHS.has(pathname) && authenticated) {
    redirectPath = '/dashboard'
  }

  if (redirectPath) {
    const redirectUrl = new URL(redirectPath, request.url)
    const response = NextResponse.redirect(redirectUrl)
    // Carry forward any cookies refreshed during getUser (and the anti-cache
    // headers set by the auth library) onto the redirect response.
    supabaseResponse.cookies.getAll().forEach((cookie) => response.cookies.set(cookie))
    supabaseResponse.headers.forEach((value, name) => {
      if (name.toLowerCase() !== 'content-length') response.headers.set(name, value)
    })
    return response
  }

  return supabaseResponse
}
