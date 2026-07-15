import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Brain, Menu, X, LogOut, LayoutDashboard,
  Briefcase, ChevronDown, Wifi
} from 'lucide-react';

export default function Navbar() {
  const { isLoggedIn, displayName, signOut, isRecruiter } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const handleLogout = () => {
    signOut();
    navigate('/');
    setDropdownOpen(false);
    setMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;
  const isInterview = location.pathname.startsWith('/interview');
  const dashboardPath = isRecruiter ? '/recruiter' : '/dashboard';

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMenuOpen(false);
    setDropdownOpen(false);
  }, [location.pathname]);

  const navLinkClass = (path) =>
    `relative px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:shadow-focus
    ${isActive(path)
      ? 'bg-dark-600 text-white font-semibold'
      : 'text-gray-400 hover:text-white hover:bg-dark-700'
    }`;

  const renderAvatar = (sizeClass = "w-8 h-8") => {
    return (
      <div
        className={`${sizeClass} rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0`}
        style={{ background: 'linear-gradient(135deg, #3b82f6, #7c3aed)' }}
      >
        {displayName?.charAt(0).toUpperCase() || 'U'}
      </div>
    );
  };

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-dark-900/85 backdrop-blur-xl"
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2.5 group focus-visible:outline-none focus-visible:shadow-focus rounded-lg p-1 -m-1"
            aria-label="InterviewAI — Home"
          >
            <div className="w-8 h-8 rounded-lg flex items-center justify-center shadow-glow transition-all duration-200 group-hover:scale-110"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #7c3aed)' }}
            >
              <Brain size={16} className="text-white" />
            </div>
            <span className="font-black text-lg tracking-tight hidden sm:block">
              Interview<span className="text-primary-400">AI</span>
            </span>
          </Link>

          {/* ── Desktop Nav CENTER (interview status) ── */}
          {isInterview && (
            <div className="hidden md:flex items-center gap-3 px-4 py-1.5 bg-dark-700/60 border border-white/10 rounded-full">
              <span className="flex items-center gap-1.5 text-xs font-bold text-red-400">
                <span className="w-2 h-2 rounded-full bg-red-500 recording-pulse inline-block" />
                LIVE
              </span>
              <span className="text-gray-600">·</span>
              <span className="text-xs text-gray-400 font-mono">AI Interview Session</span>
            </div>
          )}

          {/* Desktop Nav LINKS */}
          <div className="hidden md:flex items-center gap-1">
            {isLoggedIn ? (
              <>
                <Link to={dashboardPath} className={navLinkClass(dashboardPath)}>
                  Dashboard
                </Link>
                {!isRecruiter && (
                  <Link to="/interview" className={navLinkClass('/interview')}>
                    Interview
                  </Link>
                )}
              </>
            ) : (
              <>
                <a href="/#features" className="px-3 py-2 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-dark-700 transition-all duration-200">
                  Features
                </a>
                <a href="/#how-it-works" className="px-3 py-2 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-dark-700 transition-all duration-200">
                  How it Works
                </a>
              </>
            )}
          </div>

          {/* Desktop Auth / User */}
          <div className="hidden md:flex items-center gap-3">
            {isLoggedIn ? (
              <div className="relative" ref={dropdownRef}>
                {/* Connection quality badge on interview */}
                {isInterview && (
                  <div className="flex items-center gap-1.5 text-xs text-emerald-400 mr-2">
                    <Wifi size={12} />
                    <span>98%</span>
                  </div>
                )}

                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-dark-700 transition-all duration-200 focus-visible:outline-none focus-visible:shadow-focus"
                  id="user-menu-btn"
                  aria-haspopup="menu"
                  aria-expanded={dropdownOpen}
                  aria-label={`User menu for ${displayName}`}
                >
                  {renderAvatar("w-8 h-8")}
                  <div className="text-left">
                    <p className="text-sm font-semibold text-white leading-none">{displayName?.split(' ')[0]}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{isRecruiter ? 'Recruiter' : 'Candidate'}</p>
                  </div>
                  <ChevronDown
                    size={14}
                    className={`text-gray-400 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {/* Dropdown */}
                {dropdownOpen && (
                  <div
                    className="absolute right-0 top-full mt-2 w-52 bg-dark-800/95 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden shadow-card-hover animate-slide-down"
                    role="menu"
                    aria-label="User menu"
                  >
                    <div className="p-3 border-b border-white/5">
                      <p className="text-sm font-semibold text-white">{displayName}</p>
                      <p className="text-xs text-gray-500">{isRecruiter ? 'Recruiter' : 'Candidate'} account</p>
                    </div>
                    <div className="p-1">
                      <Link
                        to={dashboardPath}
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-sm text-gray-300 hover:text-white hover:bg-dark-700 rounded-lg transition-colors focus-visible:outline-none focus-visible:shadow-focus"
                        role="menuitem"
                      >
                        <LayoutDashboard size={15} />
                        Dashboard
                      </Link>
                      <div className="h-px bg-white/5 my-1" />
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors focus-visible:outline-none"
                        id="logout-btn"
                        role="menuitem"
                      >
                        <LogOut size={15} />
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  id="login-link"
                  className="px-3 py-2 text-sm font-medium text-gray-400 hover:text-white hover:bg-dark-700 rounded-xl transition-all duration-200 focus-visible:outline-none focus-visible:shadow-focus"
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-2 text-sm font-medium bg-primary-600 text-white hover:bg-primary-500 rounded-xl transition-all duration-200 focus-visible:outline-none focus-visible:shadow-focus"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 rounded-lg text-gray-400 hover:text-white hover:bg-dark-700 transition-colors focus-visible:outline-none focus-visible:shadow-focus"
            onClick={() => setMenuOpen(!menuOpen)}
            id="mobile-menu-btn"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div
          className="md:hidden border-t border-white/5 bg-dark-800/98 backdrop-blur-xl animate-slide-down"
          role="dialog"
          aria-label="Mobile navigation menu"
        >
          <div className="px-4 py-4 space-y-1">
            {isLoggedIn ? (
              <>
                <div className="flex items-center gap-3 p-3 mb-3 bg-dark-700/60 border border-white/10 rounded-xl">
                  {renderAvatar("w-10 h-10")}
                  <div>
                    <p className="font-semibold text-white text-sm">{displayName}</p>
                    <p className="text-xs text-gray-400">{isRecruiter ? 'Recruiter' : 'Candidate'}</p>
                  </div>
                </div>
                <Link
                  to={dashboardPath}
                  className="flex items-center gap-2.5 px-3 py-2.5 text-gray-300 hover:text-white hover:bg-dark-700 rounded-xl transition-colors text-sm font-medium"
                >
                  <LayoutDashboard size={16} /> Dashboard
                </Link>
                {!isRecruiter && (
                  <Link
                    to="/interview"
                    className="flex items-center gap-2.5 px-3 py-2.5 text-gray-300 hover:text-white hover:bg-dark-700 rounded-xl transition-colors text-sm font-medium"
                  >
                    <Briefcase size={16} /> Interview
                  </Link>
                )}
                <div className="h-px bg-white/5 my-2" />
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl transition-colors text-sm font-medium"
                >
                  <LogOut size={16} /> Sign out
                </button>
              </>
            ) : (
              <>
                <a href="#features" className="block px-3 py-2.5 text-gray-300 hover:text-white hover:bg-dark-700 rounded-xl transition-colors text-sm">Features</a>
                <a href="#how-it-works" className="block px-3 py-2.5 text-gray-300 hover:text-white hover:bg-dark-700 rounded-xl transition-colors text-sm">How it Works</a>
                <div className="h-px bg-white/5 my-2" />
                <Link to="/login" className="block px-3 py-2.5 text-center text-gray-300 hover:text-white hover:bg-dark-700 rounded-xl transition-colors text-sm font-medium">
                  Sign in
                </Link>
                <Link to="/signup" className="block px-3 py-2.5 text-center bg-primary-600 text-white hover:bg-primary-500 rounded-xl transition-colors text-sm font-medium mt-2">
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
