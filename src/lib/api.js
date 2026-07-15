import { supabase } from './supabase'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

async function apiFetch(path, options = {}) {
  const { data: { session } } = await supabase.auth.getSession()
  const token = session?.access_token
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.detail || data.error || 'Request failed')
  return data
}

// AUTH — directly via Supabase SDK (NOT via FastAPI)
export const authAPI = {
  signInWithGoogle: async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` }
    })
    if (error) throw new Error(error.message)
  },
  signOut: () => supabase.auth.signOut(),
  getUser: async () => (await supabase.auth.getUser()).data.user,
  getSession: async () => (await supabase.auth.getSession()).data.session,
  onAuthStateChange: (cb) => supabase.auth.onAuthStateChange(cb).data.subscription,
}

// PROFILE — direct Supabase query (no FastAPI hop needed)
export const profileAPI = {
  get: async () => {
    const user = (await supabase.auth.getUser()).data.user
    if (!user) throw new Error('Not authenticated')
    const { data, error } = await supabase
      .from('profiles').select('*').eq('id', user.id).single()
    if (error) throw new Error(error.message)
    return data
  },
  update: async (updates) => {
    const user = (await supabase.auth.getUser()).data.user
    const { data, error } = await supabase
      .from('profiles').update(updates).eq('id', user.id).select().single()
    if (error) throw new Error(error.message)
    return data
  }
}

// SESSIONS — via FastAPI
export const sessionsAPI = {
  create: (jobRole = 'Frontend Developer', resumeId = null) =>
    apiFetch('/sessions', {
      method: 'POST',
      body: JSON.stringify({ job_role: jobRole, resume_id: resumeId }),
    }),
  list: () => apiFetch('/sessions'),
  get:  (id) => apiFetch(`/sessions/${id}`),
  end:  (id) => apiFetch(`/sessions/${id}/end`, { method: 'PATCH' }),
}

// INTERVIEW — via FastAPI (calls Groq)
export const interviewAPI = {
  submitAnswer: (params) =>
    apiFetch('/interview/evaluate', { method: 'POST', body: JSON.stringify(params) }),
}

// REPORTS — via FastAPI (calls Gemini)
export const reportsAPI = {
  generate: (sessionId) =>
    apiFetch(`/reports/${sessionId}/generate`, { method: 'POST' }),
  get:    (sessionId) => apiFetch(`/reports/${sessionId}`),
  getAll: ()          => apiFetch('/reports/recruiter/all'),
}

// QUESTIONS — via FastAPI
export const questionsAPI = {
  list:       ()  => apiFetch('/questions'),
  getByOrder: (n) => apiFetch(`/questions/${n}`),
}

export const resumeAPI = {
  upload: async (file) => {
    const { data: { session } } = await supabase.auth.getSession()
    const token = session?.access_token
    const formData = new FormData()
    formData.append('file', file)
    
    // NOTE: fetch will set the correct boundary for FormData if header isn't specified
    const res = await fetch(`${API_BASE}/resume/upload`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.detail || 'Upload failed')
    return data
  },
  getMyResume: () => apiFetch('/resume/me'),
  get: (resumeId) => apiFetch(`/resume/${resumeId}`),
}

// REALTIME — direct Supabase subscription
export const realtimeAPI = {
  subscribeAnswers: (sessionId, onInsert) => {
    const channel = supabase
      .channel(`answers-${sessionId}`)
      .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'answers',
          filter: `session_id=eq.${sessionId}` },
        (payload) => onInsert(payload.new)
      )
      .subscribe()
    return channel;
  },
  unsubscribe: (channel) => supabase.removeChannel(channel),
}
