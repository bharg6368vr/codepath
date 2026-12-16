import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import client from '../api/client'
import { useAuth } from '../context/AuthContext'
import { notifyProgressUpdate } from '../utils/events'
import { getFallbackModules } from '../data/curriculumHelper'
import PageLoader from '../components/PageLoader'

const BASE_TRACKS = [
  { id: 'python', name: 'Python', icon: '🐍', desc: 'Variables, Data Structures, OOP & AI basics' },
  { id: 'java', name: 'Java', icon: '☕', desc: 'Syntax, OOP principles, Collections & Spring' },
  { id: 'cpp', name: 'C++', icon: '⚙️', desc: 'Pointers, Memory Mgmt, STL & Algorithms' },
  { id: 'c', name: 'C Language', icon: '🧱', desc: 'Core fundamentals, Pointers & System programming' },
]

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedLanguage, setSelectedLanguage] = useState(null)

  const fetchStats = async () => {
    try {
      const response = await client.get('/dashboard/me')
      setStats(response.data || {})
    } catch (error) {
      console.error('Error fetching dashboard stats:', error)
      setStats({})
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
    const handleUpdate = () => fetchStats()
    window.addEventListener('userProgressUpdated', handleUpdate)
    return () => window.removeEventListener('userProgressUpdated', handleUpdate)
  }, [])

  const handleStartTrack = async (languageId) => {
    try {
      await client.post(`/languages/${languageId}/enroll`).catch(() =>
        client.post(`/dashboard/enroll/${languageId}`)
      )
      if (typeof notifyProgressUpdate === 'function') {
        notifyProgressUpdate()
      }
      await fetchStats()
      setSelectedLanguage(languageId)
    } catch (err) {
      console.error('Error starting track:', err)
      setSelectedLanguage(languageId)
    }
  }

  if (loading) return <PageLoader label="Loading your profile & progress..." />

  const userName = user?.name ? user.name.split(' ')[0] : 'Learner'

  const activeTracks =
    stats?.activeLanguages ||
    stats?.progressByLanguage?.filter(
      (l) => l.status === 'in_progress' || l.status === 'completed' || l.completedModules > 0
    ) ||
    []

  const activeIds = new Set(activeTracks.map((t) => t.languageId || t.id))
  const availableTracksToStart = BASE_TRACKS.filter((track) => !activeIds.has(track.id))

  const totalCompletedModules = stats?.completedModules ?? activeTracks.reduce((sum, t) => sum + (t.completedModules || 0), 0)
  const totalPossibleModules = Math.max(40, activeTracks.length * 10 || 40)
  const overallPercent = Math.min(100, Math.round((totalCompletedModules / totalPossibleModules) * 100))
  const avgScore = stats?.averageScore ?? 0
  const certsCount = stats?.certificatesEarned ?? stats?.certificates?.length ?? 0

  // Chart data across 4 languages
  const trackBars = BASE_TRACKS.map((track) => {
    const found = activeTracks.find((a) => (a.languageId || a.id) === track.id)
    const done = found?.completedModules || 0
    const total = found?.totalModules || 10
    return {
      label: track.name.replace(' Language', ''),
      pct: Math.round((done / Math.max(1, total)) * 100),
      done,
      total,
    }
  })

  const badges = [
    { icon: '🏆', title: 'First Track', earned: activeTracks.length > 0 || totalCompletedModules > 0, bg: 'bg-[#FFF1E6] border-[#F47C2C]/40' },
    { icon: '⭐', title: 'Module Explorer', earned: totalCompletedModules >= 3, bg: 'bg-[#EEF4FF] border-[#2563EB]/40' },
    { icon: '🎖️', title: 'Quiz Ace', earned: avgScore >= 70, bg: 'bg-[#FEF3C7] border-[#D97706]/40' },
    { icon: '🛡️', title: 'Certified', earned: certsCount > 0, bg: 'bg-[#ECFDF3] border-[#15803D]/40' },
  ]

  const donutRadius = 38
  const donutCircumference = 2 * Math.PI * donutRadius
  const donutOffset = donutCircumference - (overallPercent / 100) * donutCircumference

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Profile Header */}
      <section className="card p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
          <img
            src={`${import.meta.env.BASE_URL}illustrations/avatar-mentor.jpg`}
            alt={`${userName} profile avatar`}
            width="96"
            height="96"
            className="w-22 h-22 sm:w-24 sm:h-24 rounded-full object-cover border-4 border-[#F47C2C]/30 shadow-md"
          />
          <div>
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#B8470B] bg-[#FFF1E6] border border-[#F47C2C]/35 px-3 py-0.5 rounded-full mb-2">
              Learner Profile
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#181C24]">
              Welcome back, <span className="text-[#D95B16] capitalize">{userName}</span>
            </h1>
            <p className="text-[#4A5262] text-sm mt-1">
              Track your module completion, quiz scores, earned badges, and certificates.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {stats?.streak > 0 && (
            <div className="flex items-center gap-2.5 bg-[#FFF1E6] border border-[#F47C2C]/35 px-4 py-2.5 rounded-2xl">
              <span className="text-2xl" aria-hidden="true">🔥</span>
              <div>
                <p className="text-[10px] text-[#B8470B] uppercase font-bold">Active Streak</p>
                <p className="text-sm font-extrabold text-[#181C24]">{stats.streak} Days</p>
              </div>
            </div>
          )}
          <button type="button" onClick={() => navigate('/languages')} className="btn-primary py-2.5 px-5 text-sm">
            Explore Courses →
          </button>
        </div>
      </section>

      {/* My Progress Section (Bar Chart + Donut Progress Ring) */}
      <section aria-labelledby="my-progress-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weekly / Track Bar Chart */}
        <div className="lg:col-span-7 card p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 id="my-progress-heading" className="font-display text-lg font-extrabold text-[#181C24]">
                My Progress
              </h2>
              <p className="text-xs text-[#6A7385]">Completion percentage across language tracks</p>
            </div>
            <span className="text-xs font-bold text-[#D95B16] bg-[#FFF1E6] px-3 py-1 rounded-full">
              {totalCompletedModules} Modules Done
            </span>
          </div>

          <div className="grid grid-cols-4 gap-4 items-end h-44 pt-4 px-2 bg-[#FAF5EC] rounded-2xl border border-[#EFE5D5] p-4">
            {trackBars.map((bar, idx) => (
              <div key={bar.label} className="flex flex-col items-center justify-end h-full gap-2">
                <span className="text-[11px] font-bold text-[#4A5262]">{bar.pct}%</span>
                <div className="w-full max-w-[44px] flex-1 flex items-end justify-center gap-1.5">
                  <div
                    className={`w-4 rounded-t-lg transition-all duration-500 ${
                      idx % 2 === 0 ? 'bg-[#F47C2C]' : 'bg-[#3B7AF5]'
                    }`}
                    style={{ height: `${Math.max(12, bar.pct)}%` }}
                    title={`${bar.label}: ${bar.done}/${bar.total} modules`}
                  />
                  <div
                    className="w-4 rounded-t-lg bg-[#E6DAC6]"
                    style={{ height: `${Math.max(25, Math.min(100, 100 - bar.pct / 2))}%` }}
                    aria-hidden="true"
                  />
                </div>
                <span className="text-xs font-semibold text-[#181C24]">{bar.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Donut Ring + Top KPI Summary */}
        <div className="lg:col-span-5 card p-6 flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-extrabold text-[#181C24]">Overall Mastery</h2>
            <span className="text-xs font-semibold text-[#2563EB] bg-[#EEF4FF] px-3 py-1 rounded-full">
              Avg Quiz: {avgScore}%
            </span>
          </div>

          <div className="flex items-center gap-6 bg-[#FAF5EC] rounded-2xl border border-[#EFE5D5] p-5">
            <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
              <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96" aria-hidden="true">
                <circle cx="48" cy="48" r={donutRadius} stroke="#E6DAC6" strokeWidth="10" fill="none" />
                <circle
                  cx="48"
                  cy="48"
                  r={donutRadius}
                  stroke="#F47C2C"
                  strokeWidth="10"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={donutCircumference}
                  strokeDashoffset={donutOffset}
                  className="transition-all duration-700"
                />
              </svg>
              <span className="absolute font-display text-xl font-extrabold text-[#181C24]">
                {overallPercent}%
              </span>
            </div>

            <div className="space-y-2 flex-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[#4A5262] font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#F47C2C]" aria-hidden="true" />
                  Active Tracks
                </span>
                <strong className="text-[#181C24]">{stats?.languagesLearning ?? activeTracks.length}</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[#4A5262] font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#3B7AF5]" aria-hidden="true" />
                  Average Score
                </span>
                <strong className="text-[#181C24]">{avgScore}%</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[#4A5262] font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#15803D]" aria-hidden="true" />
                  Certificates
                </span>
                <strong className="text-[#181C24]">{certsCount}</strong>
              </div>
            </div>
          </div>

          {/* Earned Badges Row */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="font-display text-sm font-bold text-[#181C24]">Earned Badges</h3>
              <span className="text-[11px] text-[#6A7385]">{badges.filter((b) => b.earned).length}/4 unlocked</span>
            </div>
            <div className="grid grid-cols-4 gap-2.5">
              {badges.map((b) => (
                <div
                  key={b.title}
                  className={`rounded-2xl border p-2.5 text-center transition-all ${
                    b.earned ? b.bg : 'bg-[#FAF5EC] border-[#E6DAC6] opacity-50 grayscale'
                  }`}
                >
                  <span className="text-2xl block" aria-hidden="true">{b.icon}</span>
                  <span className="text-[10px] font-bold text-[#181C24] block mt-1 leading-tight">{b.title}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Active Enrolled Languages */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#181C24]">Your Active Languages</h2>
        </div>

        {activeTracks.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {activeTracks.map((lang, index) => (
              <LanguageProgressCard
                key={lang.languageId || index}
                language={lang}
                onSelect={() => setSelectedLanguage(lang.languageId)}
                onNavigate={(path) => navigate(path)}
              />
            ))}
          </div>
        ) : (
          <div className="card-warm p-7 text-center">
            <p className="text-[#181C24] font-bold text-base">No active language tracks yet</p>
            <p className="text-[#4A5262] text-sm mt-1">
              Choose a language track below to enroll and start tracking your modules.
            </p>
          </div>
        )}
      </section>

      {/* Available Tracks */}
      {availableTracksToStart.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-extrabold text-[#181C24]">Available Tracks to Start</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {availableTracksToStart.map((track) => (
              <div
                key={track.id}
                className="card p-5 hover:border-[#F47C2C]/60 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-3xl" aria-hidden="true">{track.icon}</span>
                    <span className="text-[10px] font-bold text-[#B8470B] bg-[#FFF1E6] px-2.5 py-0.5 rounded-full border border-[#F47C2C]/30">
                      NEW TRACK
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#181C24]">{track.name}</h3>
                  <p className="text-xs text-[#4A5262] mt-1 leading-relaxed">{track.desc}</p>
                </div>

                <button
                  type="button"
                  onClick={() => handleStartTrack(track.id)}
                  className="btn-primary w-full mt-5 py-2.5 text-xs"
                >
                  Start Track →
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Earned Certificates */}
      {stats?.certificates && stats.certificates.length > 0 && (
        <section className="space-y-4 pt-2">
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#181C24]">
            Your Earned Certificates
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {stats.certificates.map((cert, idx) => (
              <div key={cert.id || idx} className="card p-5 border-[#F47C2C]/40 flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#FEF3C7] border border-[#D97706]/30 flex items-center justify-center text-3xl shrink-0" aria-hidden="true">
                  🏆
                </div>
                <div>
                  <h3 className="font-display text-[#181C24] font-bold capitalize">
                    {cert.languageId || cert.title || 'Course Certificate'}
                  </h3>
                  <p className="text-xs text-[#B45309] font-medium">
                    Issued {cert.date ? new Date(cert.date).toLocaleDateString() : 'Recently'}
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate(`/certificate/${cert.languageId || cert.id}`)}
                    className="text-xs font-bold text-[#D95B16] hover:underline mt-2 cursor-pointer"
                  >
                    View Certificate →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Native <dialog> Module Checklist Modal */}
      {selectedLanguage && (
        <ModuleDetailView
          languageId={selectedLanguage}
          onClose={() => {
            setSelectedLanguage(null)
            fetchStats()
          }}
          onNavigate={(path) => navigate(path)}
        />
      )}
    </div>
  )
}

function LanguageProgressCard({ language, onSelect, onNavigate }) {
  const completed = language.completedModules || 0
  const total = language.totalModules || 10
  const progressPercent = Math.min(100, Math.round((completed / Math.max(1, total)) * 100))

  const statusEmoji = {
    passed: '✅',
    completed: '✅',
    ready_for_quiz: '🚀',
    in_progress: '📚',
  }

  return (
    <div
      className="card p-6 hover:border-[#F47C2C]/60 transition-all cursor-pointer flex flex-col justify-between"
      onClick={onSelect}
    >
      <div>
        <div className="flex justify-between items-start mb-4">
          <h3 className="font-display text-xl font-extrabold text-[#181C24] capitalize">
            {language.languageName || language.languageId}
          </h3>
          <span className="text-2xl" aria-hidden="true">{statusEmoji[language.status] || '🎓'}</span>
        </div>

        <div className="mb-4">
          <div className="flex justify-between items-center mb-2 text-sm">
            <span className="text-[#4A5262] font-medium">Progress</span>
            <span className="text-[#181C24] font-bold">{completed}/{total}</span>
          </div>
          <div className="w-full bg-[#EFE5D5] rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-[#F47C2C] to-[#3B7AF5] h-2.5 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <div className="flex justify-between items-center text-xs">
          <span className="text-[#6A7385] font-medium">{progressPercent}% Complete</span>
          <span
            className={`px-3 py-1 rounded-full font-semibold capitalize border ${
              language.status === 'passed' || language.status === 'completed'
                ? 'bg-[#ECFDF3] border-[#15803D]/30 text-[#15803D]'
                : language.status === 'ready_for_quiz'
                ? 'bg-[#EEF4FF] border-[#2563EB]/30 text-[#2563EB]'
                : 'bg-[#FAF5EC] border-[#E6DAC6] text-[#4A5262]'
            }`}
          >
            {(language.status || 'In Progress').replace(/_/g, ' ')}
          </span>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onSelect()
          }}
          className="btn-secondary flex-1 py-2 px-4 text-xs"
        >
          View Modules →
        </button>

        {(language.status === 'passed' || language.status === 'completed') && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onNavigate(`/certificate/${language.languageId}`)
            }}
            className="px-4 py-2 rounded-full bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#92400E] border border-[#D97706]/35 text-xs font-bold transition cursor-pointer"
          >
            🏆 Certificate
          </button>
        )}

        {(completed >= total || language.status === 'ready_for_quiz') &&
          language.status !== 'passed' &&
          language.status !== 'completed' && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onNavigate(`/quiz/${language.languageId}`)
              }}
              className="btn-primary py-2 px-4 text-xs"
            >
              Take Quiz →
            </button>
          )}
      </div>
    </div>
  )
}

function ModuleDetailView({ languageId, onClose, onNavigate }) {
  const [modules, setModules] = useState([])
  const [loading, setLoading] = useState(true)
  const dialogRef = useRef(null)

  const fetchModules = async () => {
    try {
      const response = await client.get(`/dashboard/language/${languageId}`)
      if (response.data?.modules?.length > 0) {
        setModules(response.data.modules)
      } else {
        setModules(getFallbackModules(languageId))
      }
    } catch (error) {
      setModules(getFallbackModules(languageId))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) {
      dialog.showModal()
    }
    if (languageId) {
      fetchModules()
    }
  }, [languageId])

  // Fallback light-dismiss where <dialog closedby="any"> isn't supported yet
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return

    let pressedOutside = false
    const outside = (e) => {
      const r = dialog.getBoundingClientRect()
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
    }
    const onDown = (e) => { pressedOutside = outside(e) }
    const onUp = (e) => { if (pressedOutside && outside(e)) dialog.close() }

    dialog.addEventListener('pointerdown', onDown)
    dialog.addEventListener('pointerup', onUp)
    return () => {
      dialog.removeEventListener('pointerdown', onDown)
      dialog.removeEventListener('pointerup', onUp)
    }
  }, [])

  const toggleModuleCompletion = async (moduleId, currentStatus) => {
    try {
      await client.post(`/dashboard/modules/${moduleId}/toggle`, {
        isCompleted: !currentStatus,
      })
      await fetchModules()
      if (typeof notifyProgressUpdate === 'function') {
        notifyProgressUpdate()
      }
    } catch (err) {
      console.error('Failed to update module:', err)
    }
  }

  const allCompleted = modules.length > 0 && modules.every((m) => m.isCompleted)

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="module-dialog-title"
      onClose={onClose}
      className="w-[min(42rem,calc(100dvw-2rem))] max-h-[85dvh] p-0 overflow-hidden flex flex-col"
    >
      <div className="bg-[#FFFDF9] border-b border-[#E6DAC6] px-6 py-4 flex justify-between items-center">
        <div>
          <h1 id="module-dialog-title" className="font-display text-xl font-extrabold text-[#181C24] capitalize">
            {languageId} Modules
          </h1>
          <p className="text-xs text-[#6A7385]">Complete all modules to unlock the certification quiz</p>
        </div>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close module checklist"
          className="text-[#4A5262] hover:text-[#181C24] w-9 h-9 rounded-full hover:bg-[#F5EDE0] flex items-center justify-center cursor-pointer transition"
        >
          ✕
        </button>
      </div>

      <div className="p-6 overflow-y-auto space-y-3 bg-[#FAF5EC]/50 flex-1">
        {loading ? (
          <p className="text-center text-[#6A7385] py-6 text-sm">Loading modules...</p>
        ) : modules.length > 0 ? (
          modules.map((module, i) => (
            <button
              type="button"
              key={module.id || module._id || i}
              onClick={() => toggleModuleCompletion(module.id || module._id, module.isCompleted)}
              className={`w-full text-left flex items-center justify-between p-4 border rounded-2xl cursor-pointer transition ${
                module.isCompleted
                  ? 'bg-[#ECFDF3] border-[#15803D]/35'
                  : 'bg-white border-[#E6DAC6] hover:border-[#F47C2C]/60'
              }`}
            >
              <div>
                <p className="font-bold text-[#181C24] text-sm">
                  Module {module.order || i + 1}: {module.title}
                </p>
                <p className="text-xs text-[#6A7385] mt-0.5">
                  {module.description || 'Click to toggle completion'}
                </p>
              </div>
              <span className="text-xl shrink-0" aria-hidden="true">
                {module.isCompleted ? '✅' : '⭕'}
              </span>
            </button>
          ))
        ) : (
          <p className="text-center text-[#6A7385] py-6 text-sm">No modules found for this track.</p>
        )}
      </div>

      <div className="p-4 border-t border-[#E6DAC6] bg-white flex flex-wrap justify-between items-center gap-3">
        <span className="text-xs font-semibold text-[#4A5262]">
          {modules.filter((m) => m.isCompleted).length} / {modules.length} Completed
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              dialogRef.current?.close()
              onNavigate(`/course/${languageId}`)
            }}
            className="btn-secondary py-2 px-4 text-xs"
          >
            Open Lesson View
          </button>
          {allCompleted && (
            <button
              type="button"
              onClick={() => {
                dialogRef.current?.close()
                onNavigate(`/quiz/${languageId}`)
              }}
              className="btn-primary py-2 px-5 text-xs"
            >
              Take Quiz Now →
            </button>
          )}
        </div>
      </div>
    </dialog>
  )
}
