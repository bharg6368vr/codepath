import { useEffect, useState } from 'react'
import client from '../api/client'
import CodeEditor from '../components/CodeEditor'
import CodeReviewPanel from '../components/CodeReviewPanel'
import problemsData from '../data/curriculum/problems.json'

const LANGUAGES = [
  { id: 'python', name: 'Python' },
  { id: 'java', name: 'Java' },
  { id: 'cpp', name: 'C++' },
  { id: 'c', name: 'C' },
]

export default function Workspace() {
  const [language, setLanguage] = useState('python')
  const [problems, setProblems] = useState([])
  const [activeProblem, setActiveProblem] = useState(null)
  const [showReview, setShowReview] = useState(false)

  useEffect(() => {
    setActiveProblem(null)
    client
      .get(`/compiler/problems/${language}`)
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setProblems(res.data)
        } else {
          setProblems(problemsData[language] || [])
        }
      })
      .catch(() => setProblems(problemsData[language] || []))
  }, [language])

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <div className="card p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
            Multi-Language Sandbox
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#181C24] mt-0.5">
            Coding Workspace
          </h1>
          <p className="text-[#4A5262] text-sm mt-1">
            Write, run, and test code in Python, Java, C++, or C — with instant AI Code Review.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowReview(true)}
          className="btn-primary py-2.5 px-5 text-xs self-start sm:self-auto"
        >
          🔍 AI Code Review &amp; Debug
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6 items-start">
        <aside className="card p-5 space-y-5">
          <div>
            <label htmlFor="language" className="field-label">Programming Language</label>
            <select
              id="language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="field-input"
            >
              {LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <h2 className="text-[#6A7385] font-bold mb-2.5 text-xs uppercase tracking-wider">
              Practice Problems
            </h2>
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => setActiveProblem(null)}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm transition cursor-pointer ${
                  !activeProblem
                    ? 'bg-[#FFF1E6] text-[#B8470B] font-bold border border-[#F47C2C]/40'
                    : 'text-[#4A5262] hover:bg-[#FAF5EC]'
                }`}
              >
                Blank editor
              </button>
              {problems.map((p) => (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => setActiveProblem(p)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm transition cursor-pointer ${
                    activeProblem?.id === p.id
                      ? 'bg-[#FFF1E6] text-[#B8470B] font-bold border border-[#F47C2C]/40'
                      : 'text-[#4A5262] hover:bg-[#FAF5EC]'
                  }`}
                >
                  {p.title}
                </button>
              ))}
            </div>
          </div>
        </aside>

        <section className="space-y-4">
          {activeProblem && (
            <div className="card p-5 space-y-2">
              <h2 className="font-display text-lg font-extrabold text-[#181C24]">{activeProblem.title}</h2>
              <p className="text-[#4A5262] text-sm leading-relaxed">{activeProblem.description}</p>
              <div className="mt-2 p-3 rounded-xl bg-[#FAF5EC] border border-[#E6DAC6] text-xs text-[#4A5262] font-mono space-y-1">
                <div><strong>Sample input:</strong> {activeProblem.sampleInput || '(none)'}</div>
                <div><strong>Sample output:</strong> {activeProblem.sampleOutput}</div>
              </div>
            </div>
          )}

          <CodeEditor
            key={`${language}-${activeProblem?.id || 'blank'}`}
            language={language}
            starterCode={activeProblem?.starterCode || ''}
            height="430px"
          />
        </section>
      </div>

      <CodeReviewPanel isOpen={showReview} onClose={() => setShowReview(false)} />
    </div>
  )
}
