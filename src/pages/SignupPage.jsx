import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function SignupPage() {
  const { signUp, error, clearError } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    role:     'candidate',
    name:     '',
    email:    '',
    password: '',
  })
  const [loading, setLoading]     = useState(false)
  const [localError, setLocalError] = useState('')
  const [success, setSuccess]     = useState(false)

  const set = (field) => (e) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }))
    setLocalError('')
    clearError()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLocalError('')
    clearError()

    if (form.password.length < 6) {
      setLocalError('Password must be at least 6 characters')
      return
    }

    setLoading(true)
    try {
      const data = await signUp(form.email, form.password, form.name, form.role)

      if (data?.session) {
        // Session exists → email confirmation is OFF
        // Wait briefly for the DB trigger to create the profile row
        await new Promise(resolve => setTimeout(resolve, 800))

        navigate(
          form.role === 'recruiter' ? '/recruiter' : '/dashboard',
          { replace: true }
        )
      } else {
        // Email confirmation is ON → show check email screen
        setSuccess(true)
      }
    } catch (err) {
      setLocalError(err.message || 'Signup failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const displayError = localError || error

  // ── Success state (email confirmation ON) ─────────────────────
  if (success) {
    return (
      <div style={{
        minHeight: '100vh', background: '#0d1117',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: 'sans-serif',
      }}>
        <div style={{
          background: '#161b22', border: '1px solid #30363d',
          borderRadius: '14px', padding: '48px 40px',
          maxWidth: '400px', width: '100%', textAlign: 'center',
        }}>
          <div style={{ fontSize: '42px', marginBottom: '16px' }}>📧</div>
          <h2 style={{ color: '#e6edf3', fontSize: '20px', marginBottom: '10px' }}>
            Check your email
          </h2>
          <p style={{ color: '#8b949e', fontSize: '14px', lineHeight: 1.6 }}>
            We sent a confirmation link to{' '}
            <strong style={{ color: '#e6edf3' }}>{form.email}</strong>.
            Click it to activate your account.
          </p>
          <Link to="/login" style={{
            display: 'inline-block', marginTop: '24px',
            color: '#58a6ff', fontSize: '13px', textDecoration: 'none',
          }}>
            ← Back to login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div style={{
      minHeight: '100vh', background: '#0d1117',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '20px', fontFamily: 'sans-serif',
    }}>
      <div style={{
        background: '#161b22', border: '1px solid #30363d',
        borderRadius: '14px', padding: '40px 36px',
        width: '100%', maxWidth: '420px',
      }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{
            width: 48, height: 48, background: '#1f6feb', borderRadius: '12px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '22px', margin: '0 auto 14px',
          }}>🧠</div>
          <h1 style={{ color: '#e6edf3', fontSize: '20px', fontWeight: 700, margin: 0 }}>
            Create your account
          </h1>
          <p style={{ color: '#8b949e', fontSize: '13px', marginTop: '6px' }}>
            Join InterviewAI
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

        <form onSubmit={handleSubmit}>

          {/* Role selector */}
          <div style={{ marginBottom: '16px' }}>
            <label style={labelStyle}>Role</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              {['candidate', 'recruiter'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setForm(prev => ({ ...prev, role: r }))}
                  style={{
                    flex: 1, padding: '10px', borderRadius: '8px', cursor: 'pointer',
                    border: form.role === r ? '1.5px solid #58a6ff' : '1px solid #30363d',
                    background: form.role === r ? '#1a3a5c' : '#0d1117',
                    color: form.role === r ? '#58a6ff' : '#8b949e',
                    fontSize: '13px', fontWeight: form.role === r ? 600 : 400,
                    textTransform: 'capitalize', transition: 'all .15s',
                  }}
                >
                  {r === 'candidate' ? '🎓 Candidate' : '💼 Recruiter'}
                </button>
              ))}
            </div>
          </div>

          {/* Name */}
          <div style={{ marginBottom: '14px' }}>
            <label style={labelStyle}>Full name</label>
            <input
              type="text"
              value={form.name}
              onChange={set('name')}
              placeholder="Subhankar"
              required
              style={inputStyle}
            />
          </div>

          {/* Email */}
          <div style={{ marginBottom: '14px' }}>
            <label style={labelStyle}>Email</label>
            <input
              type="email"
              value={form.email}
              onChange={set('email')}
              placeholder="you@example.com"
              required
              style={inputStyle}
            />
          </div>

          {/* Password */}
          <div style={{ marginBottom: '22px' }}>
            <label style={labelStyle}>Password</label>
            <input
              type="password"
              value={form.password}
              onChange={set('password')}
              placeholder="Min. 6 characters"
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
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p style={{ color: '#8b949e', fontSize: '13px', textAlign: 'center', marginTop: '20px' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#58a6ff', textDecoration: 'none' }}>
            Sign in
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
  boxSizing: 'border-box', transition: 'border-color .15s',
}
