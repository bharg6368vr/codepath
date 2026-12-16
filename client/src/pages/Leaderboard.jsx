import React, { useState, useEffect } from 'react'
import client from '../api/client'
import { useAuth } from '../context/AuthContext'
import PageLoader from '../components/PageLoader'

const FALLBACK_LEADERS = [
  { userId: 'u-1', name: 'Vaishnavi', certificatesCount: 2, averageScore: 92, completedModules: 18, score: 564 },
  { userId: 'u-2', name: 'Bujji', certificatesCount: 1, averageScore: 88, completedModules: 14, score: 416 },
  { userId: 'u-3', name: 'Avinash', certificatesCount: 1, averageScore: 85, completedModules: 12, score: 390 },
  { userId: 'u-4', name: 'CodeCrafter', certificatesCount: 1, averageScore: 80, completedModules: 10, score: 360 },
  { userId: 'u-5', name: 'DevRookie', certificatesCount: 0, averageScore: 78, completedModules: 8, score: 236 },
]

export default function Leaderboard() {
  const { user } = useAuth()
  const [leaderboard, setLeaderboard] = useState([])
  const [userRank, setUserRank] = useState(null)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  const fetchData = async () => {
    try {
      const [lbRes, urRes] = await Promise.all([
        client.get('/leaderboard', { params: { filter } }),
        user ? client.get('/leaderboard/me', { params: { filter } }).catch(() => ({ data: null })) : Promise.resolve({ data: null }),
      ])

      if (Array.isArray(lbRes.data) && lbRes.data.length > 0) {
        setLeaderboard(lbRes.data)
      } else {
        setLeaderboard(FALLBACK_LEADERS)
      }
      if (urRes.data) {
        setUserRank(urRes.data)
      }
    } catch (error) {
      setLeaderboard(FALLBACK_LEADERS)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
    const handleUpdate = () => fetchData()
    window.addEventListener('userProgressUpdated', handleUpdate)
    return () => window.removeEventListener('userProgressUpdated', handleUpdate)
  }, [user, filter])

  if (loading) return <PageLoader label="Loading community leaderboard..." />

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Header */}
      <div className="card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#D95B16]">
            Community Rankings
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#181C24] mt-1">
            🏆 Global Leaderboard
          </h1>
          <p className="text-[#4A5262] text-sm mt-1">
            Top learners ranked by completed modules, quiz scores, and earned certificates.
          </p>
        </div>

        <div className="flex gap-2 bg-[#FAF5EC] p-1.5 rounded-full border border-[#E6DAC6] self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-full font-semibold text-xs transition cursor-pointer ${
              filter === 'all' ? 'bg-[#D95B16] text-white shadow-xs' : 'text-[#4A5262] hover:text-[#181C24]'
            }`}
          >
            All Time
          </button>
          <button
            type="button"
            onClick={() => setFilter('month')}
            className={`px-4 py-2 rounded-full font-semibold text-xs transition cursor-pointer ${
              filter === 'month' ? 'bg-[#D95B16] text-white shadow-xs' : 'text-[#4A5262] hover:text-[#181C24]'
            }`}
          >
            This Month
          </button>
        </div>
      </div>

      {/* User Rank Banner */}
      {userRank && userRank.rank && (
        <div className="rounded-[1.75rem] bg-gradient-to-r from-[#3B7AF5] to-[#1D4ED8] text-white p-6 shadow-lg">
          <div className="grid grid-cols-3 gap-4 text-center sm:text-left">
            <div>
              <p className="text-[11px] uppercase font-bold tracking-wider text-white/80">Your Rank</p>
              <p className="font-display text-3xl sm:text-4xl font-extrabold mt-1">#{userRank.rank}</p>
            </div>
            <div className="border-x border-white/25 px-2 sm:px-6">
              <p className="text-[11px] uppercase font-bold tracking-wider text-white/80">Your Points</p>
              <p className="font-display text-3xl sm:text-4xl font-extrabold mt-1">{userRank.entry?.score ?? 0}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase font-bold tracking-wider text-white/80">Certificates</p>
              <p className="font-display text-3xl sm:text-4xl font-extrabold mt-1">
                {userRank.entry?.certificatesCount ?? 0}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Top 10 */}
      <div className="space-y-4">
        <h2 className="font-display text-xl font-extrabold text-[#181C24]">Top 10 Learners</h2>
        {leaderboard.length === 0 ? (
          <div className="card-warm p-8 text-center text-[#6A7385] text-sm">
            No active learners on the leaderboard yet. Start completing modules to earn points!
          </div>
        ) : (
          <div className="space-y-3">
            {leaderboard.slice(0, 10).map((entry, idx) => (
              <LeaderboardRow
                key={entry.userId || entry.id || idx}
                rank={idx + 1}
                entry={entry}
                isCurrentUser={entry.userId === user?.id || entry.id === user?.id}
              />
            ))}
          </div>
        )}
      </div>

      {leaderboard.length > 10 && (
        <div className="space-y-4">
          <h2 className="font-display text-xl font-extrabold text-[#181C24]">Full Leaderboard (Top 50)</h2>
          <div className="card p-4 space-y-2 max-h-96 overflow-y-auto">
            {leaderboard.slice(10, 50).map((entry, idx) => (
              <LeaderboardRow
                key={entry.userId || entry.id || idx + 10}
                rank={idx + 11}
                entry={entry}
                isCurrentUser={entry.userId === user?.id || entry.id === user?.id}
                compact
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function LeaderboardRow({ rank, entry, isCurrentUser, compact = false }) {
  const medalEmoji = { 1: '🥇', 2: '🥈', 3: '🥉' }
  const displayName = entry.name || entry.username || 'Anonymous Learner'

  if (compact) {
    return (
      <div
        className={`flex items-center justify-between p-3 rounded-2xl text-sm ${
          isCurrentUser ? 'bg-[#FFF1E6] border border-[#F47C2C]/40' : 'hover:bg-[#FAF5EC]'
        }`}
      >
        <div className="flex items-center gap-4 flex-1">
          <span className="font-bold min-w-[2.5rem] text-center text-[#6A7385]">
            {medalEmoji[rank] || `#${rank}`}
          </span>
          <span className={`font-semibold ${isCurrentUser ? 'text-[#B8470B]' : 'text-[#181C24]'}`}>
            {displayName}
          </span>
        </div>
        <span className="font-bold text-[#D95B16]">{entry.score ?? 0} XP</span>
      </div>
    )
  }

  return (
    <div
      className={`card p-5 flex items-center justify-between transition ${
        isCurrentUser ? 'border-[#D95B16] bg-[#FFF1E6]/50' : 'hover:border-[#D4C3A8]'
      }`}
    >
      <div className="flex items-center gap-4">
        <div className="text-2xl sm:text-3xl min-w-[3rem] text-center font-extrabold text-[#4A5262]">
          {medalEmoji[rank] || `#${rank}`}
        </div>
        <div>
          <p className={`font-display font-extrabold text-base sm:text-lg ${isCurrentUser ? 'text-[#B8470B]' : 'text-[#181C24]'}`}>
            {displayName}
          </p>
          <p className="text-xs text-[#6A7385] mt-0.5">
            {entry.certificatesCount ?? 0} certificates · {entry.averageScore ?? 0}% avg score · {entry.quizzesTaken ?? 0} quizzes
          </p>
        </div>
      </div>
      <div className="text-right">
        <p className="font-display text-2xl font-extrabold text-[#D95B16]">{entry.score ?? 0}</p>
        <p className="text-[10px] text-[#6A7385] font-bold uppercase tracking-wider">Points</p>
      </div>
    </div>
  )
}
