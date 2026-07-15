import { Link } from 'react-router-dom';
import {
  Brain, Mic, Eye, BarChart3, Users, CheckCircle2, ArrowRight,
  Star, Zap, Shield, TrendingUp, ChevronRight,
  Video, FileText, Award, Sparkles
} from 'lucide-react';

const features = [
  {
    icon: Video,
    title: 'Real-Time Interview Simulation',
    desc: 'Experience a live interview with AI-powered questions adapted to your role and resume.',
    gradient: 'from-blue-600 to-blue-400',
    glow: 'rgba(59,130,246,0.25)',
  },
  {
    icon: Eye,
    title: 'Eye Contact & Body Language',
    desc: 'Camera analysis tracks your eye contact, confidence levels, and facial expressions in real time.',
    gradient: 'from-violet-600 to-violet-400',
    glow: 'rgba(124,58,237,0.25)',
  },
  {
    icon: Mic,
    title: 'Voice & Communication Analysis',
    desc: 'AI listens and evaluates vocabulary, fluency, confidence, and technical accuracy.',
    gradient: 'from-cyan-600 to-cyan-400',
    glow: 'rgba(6,182,212,0.25)',
  },
  {
    icon: BarChart3,
    title: 'Detailed Performance Feedback',
    desc: 'Comprehensive radar charts, skill breakdowns, and personalized improvement plans.',
    gradient: 'from-emerald-600 to-emerald-400',
    glow: 'rgba(16,185,129,0.25)',
  },
  {
    icon: FileText,
    title: 'Resume-Based Questions',
    desc: 'AI reads your resume and generates targeted questions based on your actual experience.',
    gradient: 'from-amber-600 to-amber-400',
    glow: 'rgba(245,158,11,0.25)',
  },
  {
    icon: Users,
    title: 'Recruiter Dashboard',
    desc: 'Recruiters can browse, rank, and contact top candidates filtered by role and score.',
    gradient: 'from-rose-600 to-rose-400',
    glow: 'rgba(244,63,94,0.25)',
  },
];

const stats = [
  { value: '50K+',   label: 'Candidates Interviewed' },
  { value: '2,500+', label: 'Companies Using Platform' },
  { value: '94%',    label: 'Success Rate' },
  { value: '4.9★',   label: 'Average Rating' },
];

const testimonials = [
  {
    name: 'Priya Sharma',
    role: 'Frontend Developer @ Google',
    initial: 'P',
    text: 'InterviewAI helped me practice before my Google interview. The eye contact analysis was surprisingly accurate!',
    score: 94,
    gradient: 'from-blue-500 to-violet-600',
  },
  {
    name: 'Arjun Mehta',
    role: 'Backend Engineer @ Razorpay',
    initial: 'A',
    text: 'The resume-based questions were spot on — the AI asked exactly what my interviewers asked. I got the offer!',
    score: 89,
    gradient: 'from-emerald-500 to-cyan-600',
  },
  {
    name: 'Neha Iyer',
    role: 'Data Scientist @ Flipkart',
    initial: 'N',
    text: 'As a recruiter, I love the candidate analytics. It saves hours of initial screening time each week.',
    score: 91,
    gradient: 'from-rose-500 to-pink-600',
  },
];

const steps = [
  { num: '01', title: 'Upload Your Resume', desc: 'The AI parses your resume to understand your skills, experience and projects.' },
  { num: '02', title: 'Select a Role', desc: 'Choose your target position and get a personalized compatibility match score.' },
  { num: '03', title: 'Take the Interview', desc: 'Answer AI-driven questions while your camera and mic are analyzed live.' },
  { num: '04', title: 'Review Feedback', desc: 'Get a detailed breakdown with radar charts, scores, and actionable recommendations.' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-dark-900 overflow-x-hidden">

      {/* ── HERO ── */}
      <section className="relative pt-32 pb-24 px-4 overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 animated-grid opacity-30" aria-hidden="true" />
        <div className="absolute inset-0 radial-gradient-overlay" aria-hidden="true" />
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary-600/8 rounded-full blur-3xl animate-pulse-slow" aria-hidden="true" />
        <div className="absolute top-40 right-1/4 w-80 h-80 bg-violet-600/8 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }} aria-hidden="true" />

        <div className="relative max-w-7xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-600/12 border border-primary-500/20 text-primary-400 text-xs font-bold mb-8 uppercase tracking-widest animate-fade-in">
            <Zap size={12} className="fill-current" />
            AI-Powered Interview Practice Platform
          </div>

          {/* Headline */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight mb-6 animate-slide-up leading-[1.08]">
            Ace Your Next<br />
            <span className="gradient-text">Interview with AI</span>
          </h1>

          <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-in">
            Practice with an intelligent AI interviewer that analyzes your communication, eye contact,
            technical answers, and provides instant detailed feedback to help you land your dream role.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16 animate-slide-up">
            <Link
              to="/signup"
              id="hero-start-btn"
              className="btn-primary text-base px-8 py-4 shadow-glow-lg"
            >
              Start Interview
              <ArrowRight size={18} />
            </Link>
            <Link
              to="/login"
              id="hero-login-btn"
              className="btn-secondary text-base px-8 py-4"
            >
              Sign In
            </Link>
          </div>

          {/* Stats */}
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12 animate-fade-in">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-2xl sm:text-3xl font-black text-white">{stat.value}</p>
                <p className="text-xs text-gray-500 mt-1 font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Hero Preview */}
        <div className="relative max-w-5xl mx-auto mt-16 animate-fade-in px-4">
          <div className="gradient-border p-px rounded-2xl">
            <div className="bg-dark-800 rounded-2xl overflow-hidden">
              {/* Window bar */}
              <div className="bg-dark-900/70 px-4 py-2.5 flex items-center gap-2 border-b border-white/5">
                <div className="w-3 h-3 rounded-full bg-red-500/80" />
                <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                <span className="text-xs text-gray-500 ml-2 font-mono">InterviewAI — Live Session</span>
                <div className="ml-auto flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-red-500 recording-pulse" />
                  <span className="text-xs text-red-400 font-semibold font-mono">REC 12:34</span>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-0 h-56 sm:h-80">
                {/* Camera feed */}
                <div className="col-span-2 bg-gradient-to-br from-dark-800 to-dark-700 relative flex items-center justify-center border-r border-white/5">
                  <div className="text-center">
                    <div className="w-20 h-20 sm:w-28 sm:h-28 rounded-full border border-primary-500/30 flex items-center justify-center mx-auto mb-3"
                      style={{ background: 'rgba(59,130,246,0.08)' }}
                    >
                      <Users size={36} className="text-primary-400" />
                    </div>
                    <div className="text-xs text-gray-400 font-medium">Camera Active</div>
                  </div>
                  {/* Metrics overlay */}
                  <div className="absolute top-3 left-3 space-y-1.5">
                    {[
                      { label: 'Eye Contact', val: '87%', color: '#10b981' },
                      { label: 'Confidence',  val: '82%', color: '#3b82f6' },
                      { label: 'Clarity',     val: '91%', color: '#a78bfa' },
                    ].map(m => (
                      <div key={m.label} className="flex items-center gap-2 bg-dark-900/85 backdrop-blur-sm rounded-lg px-2.5 py-1.5 text-xs border border-white/5">
                        <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: m.color }} />
                        <span className="text-gray-300">{m.label}:</span>
                        <span className="font-bold" style={{ color: m.color }}>{m.val}</span>
                      </div>
                    ))}
                  </div>
                </div>
                {/* Right panel */}
                <div className="bg-dark-800 p-3 space-y-3 overflow-hidden">
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">AI Question</div>
                  <div className="bg-primary-600/12 border border-primary-500/20 rounded-xl p-2.5">
                    <p className="text-xs text-gray-200 leading-relaxed">
                      Explain Virtual DOM and how React uses it for performance optimization.
                    </p>
                  </div>
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Transcript</div>
                  <div className="space-y-2">
                    <div className="bg-dark-700/80 rounded-xl p-2">
                      <p className="text-xs text-primary-400 font-bold mb-1">AI</p>
                      <p className="text-xs text-gray-300 leading-relaxed">Tell me about React hooks...</p>
                    </div>
                    <div className="bg-dark-600/80 rounded-xl p-2">
                      <p className="text-xs text-emerald-400 font-bold mb-1">You</p>
                      <p className="text-xs text-gray-300 leading-relaxed">Hooks allow functional components to...</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" className="py-24 px-4 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="badge-primary inline-flex mb-4">
              <Star size={11} />
              Features
            </div>
            <h2 className="text-3xl sm:text-5xl font-black mb-4 tracking-tight">
              Everything you need to<br />
              <span className="gradient-text">land the job</span>
            </h2>
            <p className="text-gray-400 max-w-xl mx-auto leading-relaxed">
              A complete AI-powered system that covers every aspect of interview preparation.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((feature, i) => (
              <div
                key={i}
                className="glass-card-hover p-6 group"
                style={{ '--glow-color': feature.glow }}
              >
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300 shadow-lg`}
                >
                  <feature.icon size={22} className="text-white" />
                </div>
                <h3 className="font-bold text-white mb-2 text-base">{feature.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works" className="py-24 px-4 bg-dark-800/20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="badge-primary inline-flex mb-4">
              <Zap size={11} />
              Process
            </div>
            <h2 className="text-3xl sm:text-4xl font-black mb-4 tracking-tight">
              How <span className="gradient-text">InterviewAI</span> Works
            </h2>
            <p className="text-gray-400">Four simple steps to interview success.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, i) => (
              <div key={i} className="relative">
                <div className="glass-card p-6 h-full hover:border-primary-500/30 transition-colors duration-200">
                  {/* Step number */}
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl mb-5"
                    style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.2), rgba(124,58,237,0.2))', border: '1px solid rgba(59,130,246,0.2)' }}
                  >
                    <span className="text-lg font-black text-primary-400 font-mono">{step.num}</span>
                  </div>
                  <h3 className="font-bold text-white mb-2 text-base">{step.title}</h3>
                  <p className="text-sm text-gray-400 leading-relaxed">{step.desc}</p>
                </div>
                {i < steps.length - 1 && (
                  <div className="hidden lg:flex absolute top-1/2 -right-3 z-10 transform -translate-y-1/2 items-center justify-center w-6 h-6">
                    <ChevronRight size={18} className="text-primary-600/50" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="badge-primary inline-flex mb-4">
              <Star size={11} />
              Testimonials
            </div>
            <h2 className="text-3xl sm:text-4xl font-black mb-4 tracking-tight">
              Success stories from our <span className="gradient-text">community</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div key={i} className="glass-card p-6 flex flex-col">
                <div className="flex items-center gap-0.5 mb-4">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} size={14} className="text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-gray-300 text-sm leading-relaxed mb-6 flex-1">"{t.text}"</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-full bg-gradient-to-br ${t.gradient} flex items-center justify-center text-sm font-black`}
                    >
                      {t.initial}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{t.name}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{t.role}</p>
                    </div>
                  </div>
                  <div className="badge-success text-xs">
                    <Award size={10} />
                    {t.score}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section id="pricing" className="py-24 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="gradient-border rounded-2xl p-px">
            <div className="bg-dark-800 rounded-2xl px-8 py-14">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-glow"
                style={{ background: 'linear-gradient(135deg, #3b82f6, #7c3aed)' }}
              >
                <Brain size={30} className="text-white" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-black mb-4 tracking-tight">
                Ready to ace your<br />
                <span className="gradient-text">next interview?</span>
              </h2>
              <p className="text-gray-400 mb-8 max-w-md mx-auto leading-relaxed">
                Join thousands of candidates who've used InterviewAI to land their dream jobs.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
                <Link to="/signup" id="cta-start-btn" className="btn-primary text-base px-8 py-4">
                  Start for Free
                  <ArrowRight size={18} />
                </Link>
                <Link to="/login" id="cta-login-btn" className="btn-secondary text-base px-8 py-4">
                  Sign In
                </Link>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-gray-500">
                {['Free to use', 'No credit card', 'Instant results'].map(t => (
                  <div key={t} className="flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-emerald-500" />
                    {t}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="py-10 px-4 border-t border-white/5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #7c3aed)' }}
            >
              <Brain size={14} className="text-white" />
            </div>
            <span className="font-black text-base">
              Interview<span className="text-primary-400">AI</span>
            </span>
          </div>
          <p className="text-sm text-gray-500">© 2025 InterviewAI. All rights reserved.</p>
          <div className="flex items-center gap-5 text-sm text-gray-500">
            <a href="#" className="hover:text-gray-300 transition-colors">Privacy</a>
            <a href="#" className="hover:text-gray-300 transition-colors">Terms</a>
            <a href="#" className="hover:text-gray-300 transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
