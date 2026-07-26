import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import client from '../api/client'
import PageLoader from '../components/PageLoader'

const ICONS = { python: '🐍', java: '☕', cpp: '⚙️', c: '🔧' }

export default function Languages() {
  const [languages, setLanguages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    client.get('/languages')
      .then((res) => setLanguages(res.data))
      .catch(() => setError('Could not load languages. Is the server running?'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <PageLoader label="Loading languages..." />
  if (error) return <p className="text-center py-20 text-red-400">{error}</p>

  return (
    <div className="max-w-5xl mx-auto px-6 py-16">
      <h1 className="text-3xl font-bold text-slate-100 mb-2">Choose a language</h1>
      <p className="text-slate-400 mb-10">Pick a track to start learning at your own pace.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {languages.map((lang) => (
          <Link
            key={lang.id}
            to={`/course/${lang.id}`}
            className="card p-6 hover:border-emerald-400/50 hover:bg-slate-900 transition-colors group"
          >
            <div className="text-4xl mb-3 transition-transform group-hover:scale-110">{ICONS[lang.id] || '💻'}</div>
            <h2 className="text-xl font-semibold text-slate-100">{lang.name}</h2>
            <p className="text-slate-400 text-sm mt-1">{lang.description}</p>
            <p className="text-emerald-400 text-xs mt-3 font-medium">{lang.moduleCount} modules</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
