import type { Session, User } from '@supabase/supabase-js'
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import type { UserRole } from '../types'

type AuthContextValue = {
  user: User | null
  roles: UserRole[]
  loading: boolean
  isDemo: boolean
  signIn: (email: string, password: string) => Promise<string | null>
  signOut: () => Promise<void>
  enterDemo: () => void
  canManageClients: boolean
}

const AuthContext = createContext<AuthContextValue | null>(null)

const demoUser = {
  id: 'demo-user',
  email: 'pilot.user@example.com',
  user_metadata: { full_name: 'Pilot User' },
} as unknown as User

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [roles, setRoles] = useState<UserRole[]>([])
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [demoActive, setDemoActive] = useState(
    !isSupabaseConfigured && sessionStorage.getItem('fieldwork-demo-session') === 'active',
  )

  useEffect(() => {
    if (!supabase) return

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setLoading(false)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    const loadRoles = async () => {
      if (!supabase || !session?.user) {
        setRoles(demoActive ? [{ id: 'demo-role', name: 'client_manager', label: 'Client manager' }] : [])
        return
      }
      const { data } = await supabase
        .from('user_roles')
        .select('roles(id, name, label)')
        .eq('user_id', session.user.id)

      const resolved = (data ?? [])
        .map((row) => row.roles)
        .flat()
        .filter(Boolean) as unknown as UserRole[]
      setRoles(resolved)
    }
    void loadRoles()
  }, [session, demoActive])

  const signIn = async (email: string, password: string) => {
    if (!supabase) return 'Supabase is not configured. Use preview mode or add your environment variables.'
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return error?.message ?? null
  }

  const signOut = async () => {
    if (supabase) await supabase.auth.signOut()
    sessionStorage.removeItem('fieldwork-demo-session')
    setDemoActive(false)
  }

  const enterDemo = () => {
    sessionStorage.setItem('fieldwork-demo-session', 'active')
    setDemoActive(true)
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      user: demoActive ? demoUser : session?.user ?? null,
      roles,
      loading,
      isDemo: demoActive,
      signIn,
      signOut,
      enterDemo,
      canManageClients: demoActive || roles.some((role) => ['admin', 'client_manager'].includes(role.name)),
    }),
    [demoActive, session, roles, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}