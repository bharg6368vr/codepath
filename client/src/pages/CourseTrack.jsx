import { useEffect, useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import client from '../api/client'
import CodeEditor from '../components/CodeEditor'
import PageLoader from '../components/PageLoader'
import VideoLessonPlayer from '../components/VideoLessonPlayer'
import InteractiveVisualAnimator from '../components/InteractiveVisualAnimator'
import BookmarksPanel from '../components/BookmarksPanel'
import NotesPanel from '../components/NotesPanel'
import CodeReviewPanel from '../components/CodeReviewPanel'
import { notifyProgressUpdate } from '../utils/events'
import { getFallbackModules } from '../data/curriculumHelper'

export default function CourseTrack() {
  const { languageId } = useParams()
  const [modules, setModules] = useState([])
  const [activeIdx, setActiveIdx] = useState(0)
  const [pageIdx, setPageIdx] = useState(0)
  const [completed, setCompleted] = useState([])
  const [loading, setLoading] = useState(true)
  const [lessonTab, setLessonTab] = useState('video')
  const [showBookmarks, setShowBookmarks] = useState(false)
  const [showNotes, setShowNotes] = useState(false)
  const [showCodeReview, setShowCodeReview] = useState(false)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      client.get(`/languages/${languageId}/modules`),
      client.get(`/progress/${languageId}`),
    ])
      .then(([modsRes, progRes]) => {
        if (Array.isArray(modsRes.data) && modsRes.data.length > 0) {
          setModules(modsRes.data)
        } else {
          setModules(getFallbackModules(languageId))
        }
        setCompleted(progRes?.data?.completedModuleIds || [])
      })
      .catch(() => {
        const fallback = getFallbackModules(languageId)
        setModules(fallback)
        const savedProg = localStorage.getItem(`codepath_progress_${languageId}`)
        if (savedProg) {
          try {
            setCompleted(JSON.parse(savedProg))
          } catch (_) {}
        }
      })
      .finally(() => setLoading(false))
  }, [languageId])

  const active = modules[activeIdx]
  const pages = active?.pages?.length
    ? active.pages
    : [{ title: active?.title, markdown: active?.explanationMarkdown || '' }]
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
    try {
      await client.post(`/progress/${languageId}/complete-module/${moduleId}`)
    } catch (_) {}
    setCompleted((prev) => {
      const next = prev.includes(moduleId) ? prev : [...prev, moduleId]
      try {
        localStorage.setItem(`codepath_progress_${languageId}`, JSON.stringify(next))
      } catch (_) {}
      return next
    })
    notifyProgressUpdate()
  }

  if (loading) return <PageLoader label="Loading course curriculum..." />
  if (!active) return <div className="text-center py-20 text-[#6A7385]">No modules found.</div>

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8 items-start">
      <aside className="card p-5 space-y-4 lg:sticky lg:top-20">
        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-[#4A5262] mb-1.5">
            <span className="uppercase tracking-wider">{languageId} Track</span>
            <span>{completed.length}/{modules.length} done</span>
          </div>
          <div className="h-2.5 bg-[#EFE5D5] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#F47C2C] to-[#3B7AF5] transition-all duration-300"
              style={{ width: `${(completed.length / modules.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="space-y-1 max-h-[360px] overflow-y-auto pr-1">
          {modules.map((m, i) => {
            const isActive = i === activeIdx
            return (
              <button
                type="button"
                key={m.id}
                onClick={() => selectModule(i)}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-xs sm:text-sm flex items-center gap-2 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#FFF1E6] text-[#B8470B] font-bold border border-[#F47C2C]/40'
                    : 'text-[#4A5262] hover:bg-[#FAF5EC] hover:text-[#181C24] border border-transparent'
                }`}
              >
                <span aria-hidden="true">{completed.includes(m.id) ? '✅' : '○'}</span>
                <span className="truncate">{m.order}. {m.title}</span>
              </button>
            )
          })}
        </div>

        {allDone ? (
          <Link to={`/quiz/${languageId}`} className="btn-primary w-full py-2.5 text-xs">
            Take Final Quiz →
          </Link>
        ) : (
          <div className="p-3.5 bg-[#FAF5EC] border border-[#E6DAC6] rounded-2xl text-center space-y-1.5">
            <p className="text-xs text-[#4A5262] font-medium">
              {completed.length}/{modules.length} modules complete
            </p>
            <Link to={`/quiz/${languageId}`} className="text-xs text-[#D95B16] hover:underline font-bold inline-block">
              Practice Quiz Early →
            </Link>
          </div>
        )}

        <div className="pt-3 border-t border-[#EFE5D5] space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#6A7385] px-1">Study Tools</p>
          <button
            type="button"
            onClick={() => setShowNotes(true)}
            className="w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-[#FAF5EC] hover:bg-[#FFF1E6] text-[#181C24] border border-[#E6DAC6] flex items-center justify-between cursor-pointer transition"
          >
            <span className="flex items-center gap-2"><span>📝</span> My Notes</span>
            <span className="text-[10px] text-[#D95B16] font-bold">Open</span>
          </button>
          <button
            type="button"
            onClick={() => setShowBookmarks(true)}
            className="w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-[#FAF5EC] hover:bg-[#EEF4FF] text-[#181C24] border border-[#E6DAC6] flex items-center justify-between cursor-pointer transition"
          >
            <span className="flex items-center gap-2"><span>📌</span> Bookmarks</span>
            <span className="text-[10px] text-[#2563EB] font-bold">Open</span>
          </button>
          <button
            type="button"
            onClick={() => setShowCodeReview(true)}
            className="w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-[#FAF5EC] hover:bg-[#ECFDF3] text-[#181C24] border border-[#E6DAC6] flex items-center justify-between cursor-pointer transition"
          >
            <span className="flex items-center gap-2"><span>🔍</span> AI Code Review</span>
            <span className="text-[10px] text-[#15803D] font-bold">AI</span>
          </button>
        </div>
      </aside>

      <section className="space-y-6">
        <div className="card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#D95B16]">
              Module {active.order || activeIdx + 1} of {modules.length}
            </p>
            <h1 className="font-display text-2xl font-extrabold text-[#181C24] mt-0.5">{active.title}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-1 bg-[#FAF5EC] p-1.5 rounded-2xl border border-[#E6DAC6] self-start sm:self-auto">
            {[
              { id: 'video', label: '📺 Video' },
              { id: 'animator', label: '✨ Visual Animator' },
              { id: 'reading', label: '📖 Notes' },
              { id: 'practice', label: '💻 Practice' },
            ].map((tab) => (
              <button
                type="button"
                key={tab.id}
                onClick={() => setLessonTab(tab.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  lessonTab === tab.id
                    ? 'bg-[#D95B16] text-white shadow-xs'
                    : 'text-[#4A5262] hover:text-[#181C24]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {lessonTab === 'video' && (
          <VideoLessonPlayer
            languageId={languageId}
            moduleOrder={active.order || activeIdx + 1}
            moduleTitle={active.title}
          />
        )}

        {lessonTab === 'animator' && (
          <InteractiveVisualAnimator languageId={languageId} moduleTitle={active.title} />
        )}

        {lessonTab === 'reading' && (
          <div className="card p-6 sm:p-8 animate-fade-in-up space-y-5">
            <p className="text-[#6A7385] text-xs font-semibold">
              Page {pageIdx + 1} of {pages.length} — {activePage.title}
            </p>

            {pages.length > 1 && (
              <div className="flex flex-wrap gap-2">
                {pages.map((p, i) => (
                  <button
                    type="button"
                    key={i}
                    onClick={() => setPageIdx(i)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                      i === pageIdx
                        ? 'border-[#D95B16] bg-[#FFF1E6] text-[#B8470B]'
                        : 'border-[#E6DAC6] text-[#4A5262] hover:bg-[#FAF5EC]'
                    }`}
                  >
                    {i + 1}. {p.title}
                  </button>
                ))}
              </div>
            )}

            <div className="prose-content">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{activePage.markdown}</ReactMarkdown>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-[#EFE5D5]">
              <button
                type="button"
                disabled={pageIdx === 0}
                onClick={() => setPageIdx((i) => i - 1)}
                className="btn-secondary py-2 px-4 text-xs"
              >
                ← Previous page
              </button>
              <button
                type="button"
                disabled={isLastPage}
                onClick={() => setPageIdx((i) => i + 1)}
                className="btn-secondary py-2 px-4 text-xs"
              >
                Next page →
              </button>
            </div>
          </div>
        )}

        {lessonTab === 'practice' && (
          <div className="animate-fade-in-up space-y-6">
            {active.tryItYourself?.length > 0 ? (
              active.tryItYourself.map((snippet, i) => (
                <div key={i} className="card p-5 space-y-3">
                  <h2 className="font-display text-[#181C24] font-bold text-base">
                    Practice Exercise: {snippet.prompt}
                  </h2>
                  <CodeEditor language={languageId} starterCode={snippet.starterCode} height="280px" />
                </div>
              ))
            ) : (
              <div className="card p-5 space-y-3">
                <h2 className="font-display text-[#181C24] font-bold text-base">
                  Interactive Code Playground for {active.title}
                </h2>
                <CodeEditor
                  language={languageId}
                  starterCode={`// Practice your code for ${active.title} here!\n`}
                  height="280px"
                />
              </div>
            )}
          </div>
        )}

        {active.keyTakeaways?.length > 0 && (
          <div className="card-warm p-5 sm:p-6">
            <h3 className="font-display text-[#B8470B] font-extrabold text-sm mb-2.5 flex items-center gap-2">
              <span>📌</span>
              <span>Key Takeaways for {active.title}</span>
            </h3>
            <ul className="list-disc pl-5 space-y-1.5 text-[#4A5262] text-sm">
              {active.keyTakeaways.map((k, i) => (
                <li key={i}>{k}</li>
              ))}
            </ul>
          </div>
        )}

        {active.codeExamples?.map((ex, i) => (
          <div key={i} className="card p-5 space-y-2.5">
            <h3 className="font-display text-[#181C24] font-bold text-sm">
              {ex.title || `Example ${i + 1}`}
            </h3>
            <pre className="p-4 bg-[#181C24] rounded-2xl text-emerald-300 text-xs sm:text-sm overflow-x-auto">
              <code>{ex.code}</code>
            </pre>
            {ex.explanation && (
              <p className="text-[#4A5262] text-xs leading-relaxed">{ex.explanation}</p>
            )}
          </div>
        ))}

        <div className="card p-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={activeIdx === 0}
            onClick={() => selectModule(activeIdx - 1)}
            className="btn-secondary py-2 px-4 text-xs"
          >
            ← Previous module
          </button>

          <button
            type="button"
            onClick={() => markComplete(active.id)}
            className={`px-6 py-2.5 rounded-full font-bold text-sm transition cursor-pointer ${
              completed.includes(active.id)
                ? 'bg-[#ECFDF3] text-[#15803D] border border-[#15803D]/35'
                : 'btn-primary'
            }`}
          >
            {completed.includes(active.id) ? 'Completed ✓' : 'Mark as Complete'}
          </button>

          <button
            type="button"
            disabled={activeIdx === modules.length - 1}
            onClick={() => selectModule(activeIdx + 1)}
            className="btn-secondary py-2 px-4 text-xs"
          >
            Next module →
          </button>
        </div>
      </section>

      <BookmarksPanel moduleId={active?.id} isOpen={showBookmarks} onClose={() => setShowBookmarks(false)} />
      <NotesPanel moduleId={active?.id} isOpen={showNotes} onClose={() => setShowNotes(false)} />
      <CodeReviewPanel isOpen={showCodeReview} onClose={() => setShowCodeReview(false)} />
    </div>
  )
}
