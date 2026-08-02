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
  const [pageIdx, setPageIdx] = useState(0)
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
  const pages = active?.pages?.length ? active.pages : [{ title: active?.title, markdown: active?.explanationMarkdown || '' }]
  const activePage = pages[pageIdx] || pages[0]
  const isLastPage = pageIdx === pages.length - 1

  const allDone = useMemo(
    () => modules.length > 0 && modules.every((m) => completed.includes(m.id)),
    [modules, completed]
  )

  const selectModule = (i) => {
    setActiveIdx(i)
    setPageIdx(0)
  }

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
            onClick={() => selectModule(i)}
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
        <h1 className="text-2xl font-bold text-slate-100 mb-1">{active.title}</h1>
        <p className="text-slate-500 text-xs mb-4">Page {pageIdx + 1} of {pages.length} — {activePage.title}</p>

        {pages.length > 1 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {pages.map((p, i) => (
              <button
                key={i}
                onClick={() => setPageIdx(i)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                  i === pageIdx
                    ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300'
                    : 'border-slate-700 text-slate-400 hover:bg-slate-800'
                }`}
              >
                {i + 1}. {p.title}
              </button>
            ))}
          </div>
        )}

        <div className="prose-content text-slate-300">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{activePage.markdown}</ReactMarkdown>
        </div>

        <div className="flex items-center justify-between mt-6">
          <button
            disabled={pageIdx === 0}
            onClick={() => setPageIdx((i) => i - 1)}
            className="btn-ghost text-sm disabled:opacity-30"
          >
            ← Previous page
          </button>
          <button
            disabled={isLastPage}
            onClick={() => setPageIdx((i) => i + 1)}
            className="btn-ghost text-sm disabled:opacity-30"
          >
            Next page →
          </button>
        </div>

        {isLastPage && (
          <>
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
          </>
        )}

        <div className="flex items-center justify-between mt-8 border-t border-slate-800 pt-6">
          <button
            disabled={activeIdx === 0}
            onClick={() => selectModule(activeIdx - 1)}
            className="text-slate-400 hover:text-slate-100 disabled:opacity-30"
          >
            ← Previous module
          </button>
          <button
            onClick={() => markComplete(active.id)}
            className={`px-4 py-2 rounded-md font-medium transition-colors ${
              completed.includes(active.id)
                ? 'bg-slate-800 text-emerald-400 border border-emerald-500/40'
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-900'
            }`}
          >
            {completed.includes(active.id) ? 'Completed ✓' : 'Mark as complete'}
          </button>
          <button
            disabled={activeIdx === modules.length - 1}
            onClick={() => selectModule(activeIdx + 1)}
            className="text-slate-400 hover:text-slate-100 disabled:opacity-30"
          >
            Next module →
          </button>
        </div>
      </main>
    </div>
  )
}
