import { useState, useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export function ProtectedRoute({ children }) {
  const { isLoggedIn, loading } = useAuth()

  // Safety: if loading for more than 5 seconds, treat as not logged in
  const [timedOut, setTimedOut] = useState(false)
  useEffect(() => {
    if (!loading) return
    const t = setTimeout(() => setTimedOut(true), 5000)
    return () => clearTimeout(t)
  }, [loading])

  if (loading && !timedOut) return null
  if (!isLoggedIn || timedOut) return <Navigate to="/login" replace />
  return children
}

export function RecruiterRoute({ children }) {
  const { isLoggedIn, isRecruiter, loading } = useAuth()
  if (loading) return null
  if (!isLoggedIn)  return <Navigate to="/login"     replace />
  if (!isRecruiter) return <Navigate to="/dashboard" replace />
  return children
}

export function PublicRoute({ children }) {
  const { isLoggedIn, isRecruiter, loading } = useAuth()
  if (loading) return null
  if (isLoggedIn) {
    return <Navigate to={isRecruiter ? '/recruiter' : '/dashboard'} replace />
  }
  return children
}
