'use client'

import { createContext, useContext } from 'react'

export interface AuthUser {
  id: string
  email: string | null
  fullName: string | null
}

const AuthContext = createContext<AuthUser | null>(null)

/**
 * Minimal, read-only source of the authenticated user for client components.
 * The value is resolved server-side (see lib/supabase/auth.ts) and injected here
 * from the dashboard layout — no client-side session trust, no global store.
 */
export function AuthProvider({ user, children }: { user: AuthUser; children: React.ReactNode }) {
  return <AuthContext.Provider value={user}>{children}</AuthContext.Provider>
}

export function useAuthUser(): AuthUser | null {
  return useContext(AuthContext)
}
