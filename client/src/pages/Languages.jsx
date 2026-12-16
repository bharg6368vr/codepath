import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import client from '../api/client'
import PageLoader from '../components/PageLoader'

const ICONS = { python: '🐍', java: '☕', cpp: '⚙️', c: '🔧' }

const TRACK_COLORS = {
  python: 'bg-[#ECFDF3] text-[#15803D] border-[#15803D]/25',
  java: 'bg-[#FFF1E6] text-[#B8470B] border-[#F47C2C]/35',
  cpp: 'bg-[#EEF4FF] text-[#2563EB] border-[#2563EB]/25',
  c: 'bg-[#F5EDE0] text-[#181C24] border-[#D4C3A8]',
}

const FALLBACK_LANGUAGES = [
  { id: 'python', name: 'Python', description: 'Clean syntax, dynamic typing, and massive real-world ecosystem from automation to AI.', moduleCount: 10 },
  { id: 'java', name: 'Java', description: 'Object-oriented, statically typed, platform independent through the JVM. Industry enterprise standard.', moduleCount: 10 },
  { id: 'cpp', name: 'C++', description: 'High performance, low-level memory control, STL, and systems-level engineering power.', moduleCount: 10 },
  { id: 'c', name: 'C', description: 'The foundation of modern computing — memory addresses, pointers, structs, and hardware proximity.', moduleCount: 10 },
]

export default function Languages() {
  const [languages, setLanguages] = useState([])
  const [loading, setLoading] = useState(true)
  const [isOffline, setIsOffline] = useState(false)

  useEffect(() => {
    client
      .get('/languages')
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setLanguages(res.data)
        } else {
          setLanguages(FALLBACK_LANGUAGES)
        }
      })
      .catch(() => {
        setLanguages(FALLBACK_LANGUAGES)
        setIsOffline(true)
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <PageLoader label="Loading course tracks..." />

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      {isOffline && (
        <div className="p-3.5 rounded-2xl bg-[#FFF1E6] border border-[#F47C2C]/35 text-[#B8470B] text-xs font-medium">
          ✨ <strong>Static Demo Mode:</strong> Browsing curriculum and lessons. Run{' '}
          <code className="bg-white px-1.5 py-0.5 rounded border border-[#E6DAC6]">start.bat</code> locally or connect a backend for live code compilation.
        </div>
      )}

      <div className="card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#D95B16]">
            Topic Categories
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#181C24] mt-1">
            Choose a Language Track
          </h1>
          <p className="text-[#4A5262] text-sm mt-1">
            Learn visually with curated video microlessons, structured notes, and live Monaco coding.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 text-xs font-bold text-[#2563EB] bg-[#EEF4FF] border border-[#2563EB]/25 px-4 py-2 rounded-full self-start sm:self-auto shrink-0">
          <span>📺 HD Video Lessons Included</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {languages.map((lang) => (
          <Link
            key={lang.id}
            to={`/course/${lang.id}`}
            className="card p-6 sm:p-7 hover:border-[#F47C2C] hover:-translate-y-0.5 transition-all group flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between mb-4">
                <div className="w-14 h-14 rounded-2xl bg-[#FAF5EC] border border-[#E6DAC6] flex items-center justify-center text-3xl group-hover:scale-105 transition-transform" aria-hidden="true">
                  {ICONS[lang.id] || '💻'}
                </div>
                <span className={`text-[10px] border px-3 py-1 rounded-full font-bold uppercase ${TRACK_COLORS[lang.id] || TRACK_COLORS.c}`}>
                  📺 Video + Practice
                </span>
              </div>
              <h2 className="font-display text-xl font-extrabold text-[#181C24] group-hover:text-[#D95B16] transition-colors">
                {lang.name}
              </h2>
              <p className="text-[#4A5262] text-sm mt-1.5 leading-relaxed">{lang.description}</p>
            </div>

            <div className="flex items-center justify-between mt-6 pt-4 border-t border-[#EFE5D5] text-xs">
              <span className="text-[#15803D] font-bold">📚 {lang.moduleCount} Interactive Modules</span>
              <span className="text-[#D95B16] font-bold group-hover:translate-x-0.5 transition-transform">
                Start Learning →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
