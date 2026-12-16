import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const NAV_LINKS = [
  { to: '/languages', label: 'Courses' },
  { to: '/videos', label: 'Videos' },
  { to: '/workspace', label: 'Workspace' },
  { to: '/arcade', label: 'Daily Challenge' },
  { to: '/dashboard', label: 'Profile' },
  { to: '/leaderboard', label: 'Community' },
]

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const linkClass = ({ isActive }) =>
    `px-3.5 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
      isActive
        ? 'bg-[#FFF1E6] text-[#B8470B] font-semibold border border-[#F47C2C]/40 shadow-xs'
        : 'text-[#4A5262] hover:text-[#181C24] hover:bg-[#F5EDE0]/70 border border-transparent'
    }`

  return (
    <header className="no-print sticky top-0 z-30 bg-[#FAF5EC]/92 backdrop-blur-md border-b border-[#E6DAC6]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-lg sm:text-xl font-extrabold tracking-tight text-[#181C24] shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D95B16] rounded-xl"
        >
          <span
            aria-hidden="true"
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-[#F58A2C] to-[#D9530F] text-white text-sm font-mono shadow-sm"
          >
            {'</>'}
          </span>
          <span className="font-display">CodePath</span>
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-1.5">
          <ul className="flex items-center gap-1 list-none m-0 p-0">
            {NAV_LINKS.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} className={linkClass}>
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden lg:flex items-center gap-3 shrink-0">
          {user ? (
            <div className="flex items-center gap-3">
              <Link
                to="/dashboard"
                className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-white border border-[#E6DAC6] hover:border-[#F47C2C]/60 transition-colors"
              >
                <img
                  src={`${import.meta.env.BASE_URL}illustrations/avatar-mentor.jpg`}
                  alt=""
                  width="28"
                  height="28"
                  className="w-7 h-7 rounded-full object-cover"
                />
                <span className="text-xs font-semibold text-[#181C24]">
                  {user.name ? user.name.split(' ')[0] : 'Learner'}
                </span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  logout()
                  navigate('/')
                }}
                className="btn-secondary py-1.5 px-4 text-xs"
              >
                Log out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <NavLink
                to="/login"
                className="px-4 py-2 rounded-full text-sm font-semibold text-[#4A5262] hover:text-[#181C24] hover:bg-[#F5EDE0] transition-colors"
              >
                Log in
              </NavLink>
              <Link to="/signup" className="btn-primary py-2 px-5 text-sm">
                Start Learning
              </Link>
            </div>
          )}
        </div>

        {/* Mobile / Tablet Menu Button */}
        <button
          type="button"
          className="lg:hidden inline-flex items-center gap-2 px-3 py-2 rounded-full bg-white border border-[#E6DAC6] text-[#181C24] text-xs font-semibold cursor-pointer hover:bg-[#F5EDE0] transition-colors"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          aria-controls="mobile-primary-nav"
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <path d="M3 6h18M3 12h18M3 18h18" />
            </svg>
          )}
          <span>{menuOpen ? 'Close' : 'Menu'}</span>
        </button>
      </div>

      {/* Mobile Menu Drawer */}
      {menuOpen && (
        <nav
          id="mobile-primary-nav"
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-[#E6DAC6] px-4 sm:px-6 py-4 space-y-3 bg-[#FFFDF9] shadow-lg"
        >
          <ul className="grid grid-cols-2 gap-2 list-none m-0 p-0">
            {NAV_LINKS.map((l) => (
              <li key={l.to}>
                <NavLink
                  to={l.to}
                  className={({ isActive }) =>
                    `block px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-[#FFF1E6] text-[#B8470B] border border-[#F47C2C]/40'
                        : 'bg-[#FAF5EC] text-[#181C24] hover:bg-[#F5EDE0]'
                    }`
                  }
                  onClick={() => setMenuOpen(false)}
                >
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
          {user ? (
            <div className="pt-3 border-t border-[#E6DAC6] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <img
                  src={`${import.meta.env.BASE_URL}illustrations/avatar-mentor.jpg`}
                  alt=""
                  width="32"
                  height="32"
                  className="w-8 h-8 rounded-full object-cover border border-[#F47C2C]/40"
                />
                <span className="text-xs text-[#4A5262]">
                  Signed in as <strong className="text-[#181C24]">{user.name}</strong>
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  logout()
                  setMenuOpen(false)
                  navigate('/')
                }}
                className="btn-secondary py-1.5 px-4 text-xs"
              >
                Log out
              </button>
            </div>
          ) : (
            <div className="flex gap-3 pt-2 border-t border-[#E6DAC6]">
              <Link to="/login" className="btn-secondary flex-1 py-2.5 text-sm text-center" onClick={() => setMenuOpen(false)}>
                Log in
              </Link>
              <Link to="/signup" className="btn-primary flex-1 py-2.5 text-sm text-center" onClick={() => setMenuOpen(false)}>
                Start Learning
              </Link>
            </div>
          )}
        </nav>
      )}
    </header>
  )
}
