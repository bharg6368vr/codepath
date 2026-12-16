import { Routes, Route, Link } from 'react-router-dom'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import ChatWidget from './components/ChatWidget'

// Existing Pages
import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Languages from './pages/Languages'
import CourseTrack from './pages/CourseTrack'
import Workspace from './pages/Workspace'
import Quiz from './pages/Quiz'
import Certificate from './pages/Certificate'
import Verify from './pages/Verify'
import NotFound from './pages/NotFound'

import WelcomeFlow from './components/WelcomeFlow'
import Dashboard from './pages/Dashboard'
import Leaderboard from './pages/Leaderboard'
import Arcade from './pages/Arcade'
import VideoHub from './pages/VideoHub'

import IntroVideoSplash from './components/IntroVideoSplash'

export default function App() {
  return (
    <>
      <IntroVideoSplash />
      <div className="min-h-dvh bg-[#FAF5EC] text-[#181C24] flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/workspace" element={<Workspace />} />
            <Route path="/verify/:certificateId" element={<Verify />} />
            <Route path="/arcade" element={<Arcade />} />
            <Route path="/videos" element={<VideoHub />} />

            {/* Onboarding & Dashboard Routes */}
            <Route path="/welcome" element={<WelcomeFlow />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/leaderboard" element={<Leaderboard />} />

            {/* Standard Protected Routes */}
            <Route path="/languages" element={<ProtectedRoute><Languages /></ProtectedRoute>} />
            <Route path="/course/:languageId" element={<ProtectedRoute><CourseTrack /></ProtectedRoute>} />
            <Route path="/quiz/:languageId" element={<ProtectedRoute><Quiz /></ProtectedRoute>} />
            <Route path="/certificate/:languageId" element={<ProtectedRoute><Certificate /></ProtectedRoute>} />

            {/* 404 Fallback */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

        <footer className="no-print border-t border-[#E6DAC6] bg-[#FFFDF9] mt-16">
          <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2">
              <Link to="/" className="inline-flex items-center gap-2.5 font-display text-lg font-extrabold text-[#181C24]">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-gradient-to-br from-[#F58A2C] to-[#D9530F] text-white text-sm font-mono shadow-sm" aria-hidden="true">
                  {'</>'}
                </span>
                <span>CodePath Academy</span>
              </Link>
              <p className="text-xs text-[#6A7385] max-w-md leading-relaxed">
                Structured self-paced programming tracks for Python, Java, C++, and C with live Monaco execution, AI-grounded quizzes, and verifiable digital credentials.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-[#4A5262]">
              <Link to="/languages" className="hover:text-[#D95B16] transition-colors">Courses</Link>
              <Link to="/videos" className="hover:text-[#D95B16] transition-colors">Video Hub</Link>
              <Link to="/workspace" className="hover:text-[#D95B16] transition-colors">Compiler</Link>
              <Link to="/arcade" className="hover:text-[#D95B16] transition-colors">Daily Arcade</Link>
              <Link to="/leaderboard" className="hover:text-[#D95B16] transition-colors">Community</Link>
            </div>
          </div>
          <div className="border-t border-[#EFE5D5] bg-[#FAF5EC]/70">
            <div className="max-w-6xl mx-auto px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#6A7385]">
              <span>© {new Date().getFullYear()} CodePath Educational Platform. All learning tracks & credentials.</span>
              <span>React · Monaco IDE · Node.js · RAG AI Quiz Engine</span>
            </div>
          </div>
        </footer>

        <ChatWidget />
      </div>
    </>
  )
}
