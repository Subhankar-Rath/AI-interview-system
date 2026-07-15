import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { sessionsAPI, resumeAPI } from '../lib/api'
import ResumeUpload from '../components/shared/ResumeUpload'

export default function CandidateDashboard() {
  const { user, profile, isLoggedIn } = useAuth()
  const navigate = useNavigate()

  const [sessions, setSessions]   = useState([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState(null)

  const [resumeId, setResumeId] = useState(null)
  const [resumeParsed, setResumeParsed] = useState(null)
  const [selectedRole, setSelectedRole] = useState('Frontend Developer')

  const ROLES = [
    'Frontend Developer', 'Backend Developer', 'Full Stack Developer',
    'Data Scientist', 'ML Engineer', 'DevOps Engineer',
    'Mobile Developer', 'Software Engineer',
  ];

  useEffect(() => {
    if (!isLoggedIn) return

    setLoading(true)
    setError(null)

    // Parallel fetch for sessions and resume
    Promise.all([
      sessionsAPI.list()
        .then((data) => {
          setSessions(data?.sessions ?? [])
        })
        .catch((err) => {
          console.error('[Dashboard] Failed to load sessions:', err.message)
          setSessions([])
          if (!err.message?.includes('fetch')) {
            setError(err.message)
          }
        }),
      resumeAPI.getMyResume()
        .then((data) => {
          if (data?.resume) {
            setResumeId(data.resume.id)
            setResumeParsed(data.resume)
          }
        })
        .catch(() => {}) // ignore 404
    ]).finally(() => setLoading(false))
  }, [isLoggedIn])

  const handleStartInterview = async () => {
    try {
      const { session } = await sessionsAPI.create(selectedRole, resumeId)
      navigate(`/interview/${session.id}`)
    } catch (err) {
      console.error("Failed to start session:", err)
    }
  }

  // Loading state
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
        Loading dashboard...
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  return (
    <div style={{
      minHeight: '100vh', background: '#0d1117',
      color: '#e6edf3', fontFamily: 'sans-serif', padding: '32px 24px',
    }}>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '22px', fontWeight: 700, margin: '0 0 4px' }}>
          Welcome back, {profile?.name || user?.email?.split('@')[0] || 'Candidate'}
        </h1>
        <p style={{ color: '#8b949e', fontSize: '14px', margin: 0 }}>
          {profile?.role === 'recruiter' ? 'Recruiter Dashboard' : 'Candidate Dashboard'}
        </p>
      </div>

      {/* Error banner */}
      {error && (
        <div style={{
          background: '#3d1c1c', border: '1px solid #f8514966',
          borderRadius: '8px', padding: '12px 16px',
          color: '#f85149', fontSize: '13px', marginBottom: '24px',
        }}>
          Could not load sessions: {error}
        </div>
      )}

      {/* ── Start Interview Card ── */}
      <div style={{
        background: '#161b22', border: '1px solid #30363d',
        borderRadius: '12px', padding: '24px', marginBottom: '32px',
        maxWidth: '600px',
      }}>
        <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '6px' }}>
          🚀 Start a New Interview
        </h2>
        <p style={{ color: '#8b949e', fontSize: '13px', marginBottom: '20px' }}>
          Select your role and optionally upload your resume for personalized questions.
        </p>

        {/* Role Selector */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontSize: '13px', color: '#8b949e', marginBottom: '6px', fontWeight: 500 }}>
            Select your role
          </label>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            style={{
              width: '100%', background: '#0d1117', border: '1px solid #30363d',
              color: '#e6edf3', padding: '10px', borderRadius: '8px', fontSize: '14px', outline: 'none',
              cursor: 'pointer',
            }}
          >
            {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>

        {/* Resume Upload Section */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', fontSize: '13px', color: '#8b949e', marginBottom: '4px', fontWeight: 500 }}>
            Upload your resume (PDF or DOCX)
          </label>
          <p style={{ fontSize: '11px', color: '#8b949e', marginBottom: '10px' }}>
            Optional — helps AI ask personalized questions from your experience
          </p>

          {resumeParsed ? (
            <div style={{
              background: '#0d1117', border: '1px solid #30363d',
              borderRadius: '8px', padding: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}>
              <div>
                <div style={{ fontSize: '14px', fontWeight: 500, color: '#3fb950' }}>✅ Loaded: {resumeParsed.file_name}</div>
                {resumeParsed.skills?.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '6px' }}>
                    {resumeParsed.skills.slice(0, 4).map((s, i) => (
                      <span key={i} style={{ fontSize: '11px', background: '#1f6feb2b', color: '#58a6ff', padding: '2px 8px', borderRadius: '12px' }}>
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <button
                onClick={() => { setResumeId(null); setResumeParsed(null); }}
                style={{ background: 'none', border: 'none', color: '#f85149', fontSize: '12px', cursor: 'pointer' }}
              >
                Change
              </button>
            </div>
          ) : (
            <ResumeUpload onUploadComplete={(id, parsed) => { setResumeId(id); setResumeParsed(parsed); }} />
          )}
        </div>

        {/* Action Button */}
        <button
          onClick={handleStartInterview}
          style={{
            background: '#238636', border: 'none', color: '#fff',
            padding: '12px 24px', borderRadius: '8px',
            fontSize: '14px', fontWeight: 600, cursor: 'pointer',
            width: '100%', transition: 'background 0.2s',
          }}
          onMouseOver={(e) => e.target.style.background = '#2ea043'}
          onMouseOut={(e) => e.target.style.background = '#238636'}
        >
          Start AI Interview
        </button>
      </div>

      <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Past Sessions</h2>

      {/* Sessions list */}
      {sessions.length === 0 ? (
        <div style={{
          background: '#161b22', border: '1px solid #30363d',
          borderRadius: '12px', padding: '40px', textAlign: 'center',
          color: '#8b949e', fontSize: '14px',
        }}>
          No interviews yet. Start your first interview above!
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {sessions.map((session) => (
            <div
              key={session.id}
              onClick={() => navigate(`/session/${session.id}`)}
              style={{
                background: '#161b22', border: '1px solid #30363d',
                borderRadius: '12px', padding: '16px 20px',
                cursor: 'pointer', display: 'flex',
                alignItems: 'center', justifyContent: 'space-between',
                transition: 'border-color 0.2s',
              }}
              onMouseOver={(e) => e.currentTarget.style.borderColor = '#58a6ff'}
              onMouseOut={(e) => e.currentTarget.style.borderColor = '#30363d'}
            >
              <div>
                <div style={{ fontWeight: 500, marginBottom: '4px' }}>
                  {session.job_role || 'Frontend Developer'}
                </div>
                <div style={{ fontSize: '12px', color: '#8b949e' }}>
                  {session.started_at ? new Date(session.started_at).toLocaleDateString() : 'N/A'} ·{' '}
                  <span style={{
                    color: session.status === 'completed' ? '#3fb950'
                         : session.status === 'active'    ? '#58a6ff'
                         : '#8b949e'
                  }}>
                    {session.status}
                  </span>
                </div>
              </div>
              {session.reports && (
                <div style={{
                  fontSize: '20px', fontWeight: 700,
                  color: '#3fb950',
                }}>
                  {session.reports?.overall_score?.toFixed(1) ?? '—'}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
