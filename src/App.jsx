import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider }    from './context/AuthContext'
import { AppProvider }     from './context/AppContext'
import { ProtectedRoute, RecruiterRoute, PublicRoute } from './components/shared/ProtectedRoute'

// Pages
import LandingPage         from './pages/LandingPage'
import LoginPage           from './pages/LoginPage'
import SignupPage           from './pages/SignupPage'
import CandidateDashboard  from './pages/CandidateDashboard'
import InterviewPage       from './pages/InterviewPage'
import CandidateDetailPage from './pages/CandidateDetailPage'
import FeedbackPage        from './pages/FeedbackPage'
import RecruiterDashboard  from './pages/RecruiterDashboard'

export default function App() {
  return (
    // AuthProvider must be outermost — all auth state lives here
    <AuthProvider>
      <AppProvider>
        <BrowserRouter>
          <Routes>

            {/* ── Public (no login required) ─────────── */}
            <Route path="/"   element={<LandingPage />} />

            {/* Logged-in users are redirected away from /login */}
            <Route path="/login" element={
              <PublicRoute><LoginPage /></PublicRoute>
            } />

            <Route path="/signup" element={
              <PublicRoute><SignupPage /></PublicRoute>
            } />

            {/* ── Candidate routes ───────────────────── */}
            <Route path="/dashboard" element={
              <ProtectedRoute><CandidateDashboard /></ProtectedRoute>
            } />
            <Route path="/interview" element={
              <ProtectedRoute><InterviewPage /></ProtectedRoute>
            } />
            <Route path="/interview/:sessionId" element={
              <ProtectedRoute><InterviewPage /></ProtectedRoute>
            } />
            <Route path="/session/:sessionId" element={
              <ProtectedRoute><CandidateDetailPage /></ProtectedRoute>
            } />
            <Route path="/feedback/:sessionId" element={
              <ProtectedRoute><FeedbackPage /></ProtectedRoute>
            } />

            {/* ── Recruiter routes ───────────────────── */}
            <Route path="/recruiter" element={
              <RecruiterRoute><RecruiterDashboard /></RecruiterRoute>
            } />

            {/* ── Fallback ───────────────────────────── */}
            <Route path="*" element={<Navigate to="/" replace />} />

          </Routes>
        </BrowserRouter>
      </AppProvider>
    </AuthProvider>
  )
}
