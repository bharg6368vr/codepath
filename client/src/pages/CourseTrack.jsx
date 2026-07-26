import { useEffect, useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import client from '../api/client'
import CodeEditor from '../components/CodeEditor'
import PageLoader from '../components/PageLoader'

export default function CourseTrack() {
  const { languageId } = useParams()
  const [modules, setModules] = useState([])
  const [activeIdx, setActiveIdx] = useState(0)
  const [completed, setCompleted] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      client.get(`/languages/${languageId}/modules`),
      client.get(`/progress/${languageId}`),
    ]).then(([modsRes, progRes]) => {
      setModules(modsRes.data)
      setCompleted(progRes.data.completedModuleIds || [])
    }).finally(() => setLoading(false))
  }, [languageId])

  const active = modules[activeIdx]
  const allDone = useMemo(
    () => modules.length > 0 && modules.every((m) => completed.includes(m.id)),
    [modules, completed]
  )

  const markComplete = async (moduleId) => {
    await client.post(`/progress/${languageId}/complete-module/${moduleId}`)
    setCompleted((prev) => (prev.includes(moduleId) ? prev : [...prev, moduleId]))
  }

  if (loading) return <PageLoader label="Loading course..." />
  if (!active) return <div className="text-center py-20 text-slate-400">No modules found.</div>

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-[260px_1fr] gap-8">
      <aside className="space-y-1">
        <div className="mb-4">
          <div className="text-xs text-slate-400 mb-1">
            {completed.length}/{modules.length} modules complete
          </div>
          <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500"
              style={{ width: `${(completed.length / modules.length) * 100}%` }}
            />
          </div>
        </div>
        {modules.map((m, i) => (
          <button
            key={m.id}
            onClick={() => setActiveIdx(i)}
            className={`w-full text-left px-3 py-2 rounded-md text-sm flex items-center gap-2 transition-colors ${
              i === activeIdx ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <span>{completed.includes(m.id) ? '✅' : '○'}</span>
            <span>{m.order}. {m.title}</span>
          </button>
        ))}
        {allDone && (
          <Link to={`/quiz/${languageId}`} className="btn-primary w-full mt-4">
            Take the quiz →
          </Link>
        )}
      </aside>

      <main>
        <h1 className="text-2xl font-bold text-slate-100 mb-4">{active.title}</h1>
        <div className="prose-content text-slate-300">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{active.explanationMarkdown}</ReactMarkdown>
        </div>

        {active.keyTakeaways?.length > 0 && (
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-4 my-6">
            <h3 className="text-emerald-400 font-semibold mb-2">Key takeaways</h3>
            <ul className="list-disc pl-5 space-y-1 text-slate-300 text-sm">
              {active.keyTakeaways.map((k, i) => <li key={i}>{k}</li>)}
            </ul>
          </div>
        )}

        {active.codeExamples?.map((ex, i) => (
          <div key={i} className="my-6">
            <h3 className="text-slate-200 font-medium mb-2">{ex.title || `Example ${i + 1}`}</h3>
            <pre className="prose-content"><code>{ex.code}</code></pre>
            {ex.explanation && <p className="text-slate-400 text-sm mt-1">{ex.explanation}</p>}
          </div>
        ))}

        {active.tryItYourself?.map((snippet, i) => (
          <div key={i} className="my-6">
            <h3 className="text-slate-200 font-medium mb-2">Try it yourself: {snippet.prompt}</h3>
            <CodeEditor language={languageId} starterCode={snippet.starterCode} height="240px" />
          </div>
        ))}

        <div className="flex items-center justify-between mt-8 border-t border-slate-800 pt-6">
          <button
            disabled={activeIdx === 0}
            onClick={() => setActiveIdx((i) => i - 1)}
            className="text-slate-400 hover:text-slate-100 disabled:opacity-30"
          >
            ← Previous
          </button>
          <button
            onClick={() => markComplete(active.id)}
            className={`px-4 py-2 rounded-md font-medium ${
              completed.includes(active.id)
                ? 'bg-slate-800 text-emerald-400 border border-emerald-500/40'
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-900'
            }`}
          >
            {completed.includes(active.id) ? 'Completed ✓' : 'Mark as complete'}
          </button>
          <button
            disabled={activeIdx === modules.length - 1}
            onClick={() => setActiveIdx((i) => i + 1)}
            className="text-slate-400 hover:text-slate-100 disabled:opacity-30"
          >
            Next →
          </button>
        </div>
      </main>
    </div>
  )
}
