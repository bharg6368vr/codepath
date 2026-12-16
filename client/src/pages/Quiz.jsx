import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import client from '../api/client'
import PageLoader from '../components/PageLoader'
import { notifyProgressUpdate } from '../utils/events'
import { getFallbackQuiz } from '../data/curriculumHelper'

const LANGUAGE_LABELS = { python: 'Python', java: 'Java', cpp: 'C++', c: 'C' }

export default function Quiz() {
  const { languageId } = useParams()
  const navigate = useNavigate()
  const [attempt, setAttempt] = useState(null)
  const [answers, setAnswers] = useState({})
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)
  const [showAnswers, setShowAnswers] = useState(false)
  const [error, setError] = useState('')

  const loadQuiz = () => {
    setLoading(true)
    setError('')
    setResult(null)
    setShowAnswers(false)
    setAttempt(null)
    setAnswers({})
    client
      .post(`/quiz/${languageId}/generate`)
      .then((res) => setAttempt(res.data))
      .catch(() => {
        const fallback = getFallbackQuiz(languageId)
        if (fallback) {
          setAttempt(fallback)
        } else {
          setError('Failed to generate quiz')
        }
      })
      .finally(() => setLoading(false))
  }

  useEffect(loadQuiz, [languageId])

  const submit = async () => {
    setSubmitting(true)
    try {
      if (attempt?.attemptId?.startsWith('local-attempt-')) {
        throw new Error('Local quiz evaluation')
      }
      const { data } = await client.post(`/quiz/${attempt.attemptId}/submit`, { answers })
      setResult(data)
      notifyProgressUpdate()
    } catch (err) {
      if (attempt && Array.isArray(attempt.questions)) {
        let correctCount = 0
        const feedback = attempt.questions.map((q) => {
          const userAns = answers[q.id]?.toString().trim().toLowerCase()
          const expected = q.correctAnswer?.toString().trim().toLowerCase()
          const isCorrect = Boolean(userAns && userAns === expected)
          if (isCorrect) correctCount++
          return {
            questionId: q.id,
            question: q.question || q.prompt,
            userAnswer: answers[q.id] || '(blank)',
            correct: isCorrect,
            explanation: isCorrect ? 'Correct!' : `Expected: ${q.correctAnswer}. ${q.explanation || ''}`,
          }
        })
        const score = Math.round((correctCount / attempt.questions.length) * 100)
        const passed = score >= (attempt.passingThreshold || 70)
        const localResult = {
          score,
          passed,
          passingThreshold: attempt.passingThreshold || 70,
          feedback,
          attemptId: attempt.attemptId,
          languageId,
        }
        setResult(localResult)

        if (passed) {
          const certObj = {
            id: `CP-${languageId.toUpperCase()}-${Date.now().toString(36).toUpperCase()}`,
            languageId,
            score,
            date: new Date().toISOString(),
          }
          try {
            localStorage.setItem(`codepath_certificate_${languageId}`, JSON.stringify(certObj))
          } catch (_) {}
        }
        notifyProgressUpdate()
      } else {
        setError(err.response?.data?.error || 'Failed to submit quiz')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <PageLoader label="Generating your AI-grounded quiz..." />
  if (error && !attempt) return <p className="text-center py-20 text-red-600 font-semibold">{error}</p>

  if (result) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="card p-7 sm:p-10 text-center space-y-6 animate-fade-in-up">
          <div className="flex items-center justify-between text-xs font-semibold text-[#6A7385]">
            <button
              type="button"
              onClick={() => navigate(`/course/${languageId}`)}
              className="hover:text-[#181C24] cursor-pointer"
            >
              ‹ Back to Course
            </button>
            <span className="uppercase tracking-wider">Quiz Result</span>
            <span>{LANGUAGE_LABELS[languageId] || languageId}</span>
          </div>

          <div className="w-56 h-56 mx-auto rounded-full overflow-hidden border-4 border-[#FFF1E6] shadow-md bg-[#FAF5EC]">
            <img
              src={`${import.meta.env.BASE_URL}illustrations/quiz-ace.jpg`}
              alt="Quiz achievement rocket illustration"
              width="448"
              height="448"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-1.5">
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#181C24]">
              {result.passed ? 'Quiz Ace!' : 'Almost There!'}
            </h1>
            <p className="text-base text-[#4A5262]">
              You scored <strong className="text-[#D95B16] font-extrabold">{result.score}%</strong>
              <span className="text-xs text-[#6A7385] ml-1.5">(passing: {result.passingThreshold}%)</span>
            </p>
          </div>

          {/* Primary & Secondary Pill Actions matching the Quiz Result mockup */}
          <div className="space-y-3 pt-2">
            <button
              type="button"
              onClick={() => setShowAnswers((v) => !v)}
              className="btn-secondary w-full py-3.5 text-sm"
            >
              {showAnswers ? 'Hide Answers' : 'View Answers'}
            </button>

            {result.passed ? (
              <button
                type="button"
                onClick={() => navigate(`/certificate/${languageId}`)}
                className="btn-primary w-full py-3.5 text-sm"
              >
                Get Certificate →
              </button>
            ) : (
              <button type="button" onClick={loadQuiz} className="btn-primary w-full py-3.5 text-sm">
                Retake Quiz →
              </button>
            )}
          </div>

          {showAnswers && (
            <div className="space-y-3 text-left pt-4 border-t border-[#E6DAC6] animate-fade-in-up">
              {result.feedback.map((f, i) => (
                <div
                  key={i}
                  className={`border rounded-2xl p-4 ${
                    f.correct ? 'border-[#15803D]/35 bg-[#ECFDF3]' : 'border-red-300 bg-red-50'
                  }`}
                >
                  <p className="text-[#181C24] text-sm font-bold">
                    {f.correct ? '✓ ' : '✕ '}
                    {f.question}
                  </p>
                  <p className="text-[#4A5262] text-xs mt-1.5">
                    Your answer: <strong className="text-[#181C24]">{f.userAnswer || '(blank)'}</strong>
                  </p>
                  <p className="text-[#4A5262] text-xs mt-0.5">{f.explanation}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  const answeredCount = Object.values(answers).filter((v) => v && v.trim?.() !== '').length

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="card p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#D95B16]">
              Certification Assessment
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#181C24]">
              {LANGUAGE_LABELS[languageId] || languageId} Quiz
            </h1>
          </div>
          <span className="text-xs font-bold text-[#181C24] bg-[#FAF5EC] border border-[#E6DAC6] px-3.5 py-1.5 rounded-full">
            {answeredCount} / {attempt.questions.length} answered
          </span>
        </div>

        <div className="h-2.5 bg-[#EFE5D5] rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#F47C2C] to-[#3B7AF5] transition-all duration-300"
            style={{ width: `${(answeredCount / attempt.questions.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="space-y-5">
        {attempt.questions.map((q, i) => (
          <div key={q.id} className="card p-5 sm:p-6">
            <p className="font-display text-[#181C24] font-bold text-base mb-4">
              {i + 1}. {q.question || q.prompt}
            </p>
            {q.type === 'mcq' || q.type === 'true_false' ? (
              <div className="space-y-2.5">
                {q.options.map((opt, oi) => {
                  const selected = answers[q.id] === opt
                  return (
                    <label
                      key={oi}
                      className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm cursor-pointer border transition-all ${
                        selected
                          ? 'border-[#D95B16] bg-[#FFF1E6] text-[#181C24] font-semibold shadow-xs'
                          : 'border-[#E6DAC6] bg-[#FAF5EC]/50 text-[#4A5262] hover:bg-[#FAF5EC]'
                      }`}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        className="accent-[#D95B16]"
                        checked={selected}
                        onChange={() => setAnswers((a) => ({ ...a, [q.id]: opt }))}
                      />
                      <span>{opt}</span>
                    </label>
                  )
                })}
              </div>
            ) : (
              <input
                type="text"
                value={answers[q.id] || ''}
                onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                placeholder="Type your answer..."
                className="field-input"
              />
            )}
          </div>
        ))}
      </div>

      {error && (
        <p role="alert" className="text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5 text-sm">
          {error}
        </p>
      )}

      <div className="flex justify-end">
        <button type="button" onClick={submit} disabled={submitting} className="btn-primary px-8 py-3.5 text-sm">
          {submitting && <span className="spinner" />}
          {submitting ? 'Grading Quiz...' : 'Submit Quiz →'}
        </button>
      </div>
    </div>
  )
}
