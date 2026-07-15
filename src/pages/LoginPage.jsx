import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

export default function LoginPage() {
  const { signIn, error, clearError } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail]         = useState('')
  const [password, setPassword]   = useState('')
  const [loading, setLoading]     = useState(false)
  const [localError, setLocalError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLocalError('')
    clearError()
    setLoading(true)

    try {
      const data = await signIn(email, password)

      if (!data?.user) {
        setLocalError('Login failed. Please try again.')
        return
      }

      // Read role from profiles table (source of truth)
      const { data: profileData } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .single()
        .catch(() => ({ data: null }))

      const role = profileData?.role
               || data.user.user_metadata?.role
               || 'candidate'

      navigate(role === 'recruiter' ? '/recruiter' : '/dashboard', {
        replace: true,
      })
    } catch (err) {
      setLocalError(err.message || 'Invalid email or password')
    } finally {
      setLoading(false)
    }
  }

  const displayError = localError || error

  return (
    <div style={{
      minHeight: '100vh', background: '#0d1117',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '20px', fontFamily: 'sans-serif',
    }}>
      <div style={{
        background: '#161b22', border: '1px solid #30363d',
        borderRadius: '14px', padding: '40px 36px',
        width: '100%', maxWidth: '400px',
      }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{
            width: 48, height: 48, background: '#1f6feb', borderRadius: '12px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '22px', margin: '0 auto 14px',
          }}>🧠</div>
          <h1 style={{ color: '#e6edf3', fontSize: '20px', fontWeight: 700, margin: 0 }}>
            Sign in to InterviewAI
          </h1>
          <p style={{ color: '#8b949e', fontSize: '13px', marginTop: '6px' }}>
            Welcome back
          </p>
        </div>

        {/* Error */}
        {displayError && (
          <div style={{
            background: '#3d1c1c', border: '1px solid #f8514966',
            borderRadius: '8px', padding: '10px 14px',
            color: '#f85149', fontSize: '13px', marginBottom: '18px',
          }}>
            {displayError}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>

          {/* Email */}
          <div style={{ marginBottom: '14px' }}>
            <label style={labelStyle}>Email</label>
            <input
              type="email"
              value={email}
              onChange={e => { setEmail(e.target.value); setLocalError(''); clearError() }}
              placeholder="you@example.com"
              required
              autoFocus
              style={inputStyle}
            />
          </div>

          {/* Password */}
          <div style={{ marginBottom: '22px' }}>
            <label style={labelStyle}>Password</label>
            <input
              type="password"
              value={password}
              onChange={e => { setPassword(e.target.value); setLocalError(''); clearError() }}
              placeholder="••••••••"
              required
              style={inputStyle}
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%', padding: '12px', borderRadius: '8px',
              background: loading ? '#1a3a5c' : '#1f6feb',
              border: 'none', color: '#fff', fontSize: '14px',
              fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'background .15s',
            }}
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p style={{
          color: '#8b949e', fontSize: '13px',
          textAlign: 'center', marginTop: '20px',
        }}>
          Don't have an account?{' '}
          <Link to="/signup" style={{ color: '#58a6ff', textDecoration: 'none' }}>
            Sign up
          </Link>
        </p>
      </div>
    </div>
  )
}

const labelStyle = {
  color: '#8b949e', fontSize: '12px', fontWeight: 500,
  display: 'block', marginBottom: '6px', letterSpacing: '0.03em',
}

const inputStyle = {
  width: '100%', padding: '10px 12px', borderRadius: '8px',
  background: '#0d1117', border: '1px solid #30363d',
  color: '#e6edf3', fontSize: '14px', outline: 'none',
  boxSizing: 'border-box',
}
