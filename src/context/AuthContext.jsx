import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  useEffect(() => {
    let mounted = true

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return
      const u = session?.user ?? null
      setUser(u)

      if (u?.id) {
        supabase
          .from('profiles')
          .select('*')
          .eq('id', u.id)
          .single()
          .then(({ data, error }) => {
            if (!mounted) return
            if (error) {
              console.warn('[Auth] Profile not found, using defaults:', error.message)
              // Create a fallback profile from auth user data
              setProfile({
                id:   u.id,
                name: u.user_metadata?.name || u.email?.split('@')[0] || 'User',
                email: u.email,
                role:  u.user_metadata?.role || 'candidate',
              })
            } else {
              setProfile(data)
            }
          })
          .catch((err) => {
            console.error('[Auth] Profile fetch error:', err)
            setProfile({
              id:    u.id,
              name:  u.user_metadata?.name || u.email?.split('@')[0] || 'User',
              email: u.email,
              role:  u.user_metadata?.role || 'candidate',
            })
          })
          .finally(() => {
            if (mounted) setLoading(false)
          })
      } else {
        setLoading(false)
      }
    }).catch(() => {
      if (mounted) setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!mounted) return
        const u = session?.user ?? null
        setUser(u)

        if (u?.id) {
          const { data } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', u.id)
            .single()
            .catch(() => ({ data: null }))

          if (mounted) {
            setProfile(data || {
              id:    u.id,
              name:  u.user_metadata?.name || u.email?.split('@')[0] || 'User',
              email: u.email,
              role:  u.user_metadata?.role || 'candidate',
            })
          }
        } else {
          if (mounted) setProfile(null)
        }
        if (event === 'SIGNED_IN') setError(null)
      }
    )

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  // ── Sign Up (email + password + name + role) ─────────────────
  const signUp = async (email, password, name, role = 'candidate') => {
    setError(null)
    const { data, error: err } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name, role },   // stored in raw_user_meta_data → trigger picks it up
      },
    })
    if (err) { setError(err.message); throw new Error(err.message) }
    return data
  }

  // ── Sign In (email + password) ────────────────────────────────
  const signIn = async (email, password) => {
    setError(null)
    const { data, error: err } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (err) { setError(err.message); throw new Error(err.message) }
    return data
  }

  // ── Sign Out ──────────────────────────────────────────────────
  const signOut = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setProfile(null)
  }

  const isLoggedIn  = !!user
  const isRecruiter = profile?.role === 'recruiter'
  const isCandidate = profile?.role === 'candidate'
  const displayName = profile?.name || user?.email?.split('@')[0] || 'User'

  const value = {
    user, profile, loading, error,
    isLoggedIn, isRecruiter, isCandidate, displayName,
    signUp, signIn, signOut,
    clearError: () => setError(null),
  }

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh', background: '#0d1117',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: '#8b949e', fontFamily: 'sans-serif', fontSize: '14px', gap: '10px',
      }}>
        <div style={{
          width: 20, height: 20, borderRadius: '50%',
          border: '2px solid #21262d', borderTopColor: '#58a6ff',
          animation: 'spin 0.8s linear infinite',
        }} />
        Loading…
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}

export default AuthContext
