import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const GOAL_OPTIONS = [
  { id: 'ai', icon: '🤖', title: 'AI & Data Science', lang: 'python', reason: 'Python is the #1 language for machine learning, data analysis, and AI development.' },
  { id: 'career', icon: '💼', title: 'Job Ready / Enterprise', lang: 'java', reason: 'Java powers backend enterprise systems, Android apps, and high-scale cloud platforms.' },
  { id: 'systems', icon: '⚙️', title: 'High Performance / Games', lang: 'cpp', reason: 'C++ gives you deep hardware control, game engine speeds, and powerful STL capabilities.' },
  { id: 'college', icon: '🧱', title: 'Core Fundamentals / College', lang: 'c', reason: 'C teaches pointers, memory models, and how computers actually work from the ground up.' },
  { id: 'hobby', icon: '💡', title: 'Beginner / Fun Projects', lang: 'python', reason: 'Python is intuitive, easy to read, and allows you to build real apps in hours.' },
]

const STYLE_OPTIONS = [
  { id: 'practice', icon: '⚡', label: 'Hands-on practice with live code snippets' },
  { id: 'theory', icon: '📖', label: 'Step-by-step concept explanations with examples' },
]

const LANG_DETAILS = {
  python: { name: 'Python', icon: '🐍', badgeClass: 'bg-[#ECFDF3] border-[#15803D]/25 text-[#15803D]' },
  java: { name: 'Java', icon: '☕', badgeClass: 'bg-[#FFF1E6] border-[#D95B16]/30 text-[#B8470B]' },
  cpp: { name: 'C++', icon: '⚙️', badgeClass: 'bg-[#EEF4FF] border-[#2563EB]/30 text-[#2563EB]' },
  c: { name: 'C Language', icon: '🔧', badgeClass: 'bg-[#F5EDE0] border-[#D4C3A8] text-[#181C24]' },
}

export default function InteractiveGreetingHero() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [step, setStep] = useState(1)
  const [userName, setUserName] = useState('')
  const [inputName, setInputName] = useState('')
  const [selectedGoal, setSelectedGoal] = useState(null)
  const [selectedStyle, setSelectedStyle] = useState(null)
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    if (user?.name) {
      setUserName(user.name.split(' ')[0])
    }
  }, [user])

  const handleNameSubmit = (e) => {
    e?.preventDefault()
    if (!inputName.trim()) return
    const name = inputName.trim()
    setUserName(name)
    setIsTyping(true)
    setTimeout(() => {
      setIsTyping(false)
      setStep(2)
    }, 500)
  }

  const handleGoalSelect = (goal) => {
    setSelectedGoal(goal)
    setIsTyping(true)
    setTimeout(() => {
      setIsTyping(false)
      setStep(3)
    }, 500)
  }

  const handleStyleSelect = (style) => {
    setSelectedStyle(style)
    setIsTyping(true)
    setTimeout(() => {
      setIsTyping(false)
      setStep(4)
    }, 550)
  }

  const handleReset = () => {
    setStep(1)
    setInputName('')
    setSelectedGoal(null)
    setSelectedStyle(null)
  }

  const recommendedLangId = selectedGoal?.lang || 'python'
  const recommendedLang = LANG_DETAILS[recommendedLangId] || LANG_DETAILS.python

  return (
    <section aria-labelledby="guide-heading" className="card p-6 sm:p-8 text-left">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6DAC6] pb-4 mb-6">
        <div className="flex items-center gap-3">
          <img
            src={`${import.meta.env.BASE_URL}illustrations/avatar-mentor.jpg`}
            alt=""
            width="44"
            height="44"
            className="w-11 h-11 rounded-full object-cover border-2 border-[#F47C2C]/40 shadow-xs"
          />
          <div>
            <h2 id="guide-heading" className="font-display text-base sm:text-lg font-extrabold text-[#181C24] flex items-center gap-2 flex-wrap">
              <span>Interactive Track Advisor</span>
              <span className="text-[10px] uppercase tracking-wider font-bold text-[#B8470B] bg-[#FFF1E6] border border-[#F47C2C]/35 px-2.5 py-0.5 rounded-full">
                Personalized Guide
              </span>
            </h2>
            <p className="text-xs text-[#6A7385]">Find your recommended coding track in 3 quick steps</p>
          </div>
        </div>

        {user ? (
          <span className="text-xs font-semibold text-[#15803D] bg-[#ECFDF3] border border-[#15803D]/25 px-3 py-1 rounded-full">
            ● Active Learner Session
          </span>
        ) : (
          step > 1 && (
            <button
              type="button"
              onClick={handleReset}
              className="btn-secondary py-1.5 px-3.5 text-xs"
            >
              ↻ Restart
            </button>
          )
        )}
      </div>

      {/* Logged In Quick Shortcuts */}
      {user ? (
        <div className="space-y-6 animate-fade-in-up">
          <div className="flex items-start gap-3">
            <div className="bg-[#FAF5EC] border border-[#E6DAC6] rounded-2xl rounded-tl-xs p-4 text-sm text-[#181C24] max-w-xl">
              <p className="font-bold text-base mb-1">
                Hello, <span className="text-[#D95B16] capitalize">{userName || 'Developer'}</span>! <span className="animate-wave" aria-hidden="true">👋</span>
              </p>
              <p className="text-[#4A5262]">
                Welcome back to <strong>CodePath</strong>. Jump directly into your courses, compiler workspace, daily arcade challenges, or progress analytics.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <button
              type="button"
              onClick={() => navigate('/arcade')}
              className="group p-4 bg-[#EEF4FF] hover:bg-[#E0ECFF] border border-[#2563EB]/25 rounded-2xl transition text-left cursor-pointer flex flex-col justify-between"
            >
              <div>
                <span className="text-2xl mb-2 block" aria-hidden="true">🕹️</span>
                <h3 className="font-display text-[#181C24] font-bold text-sm">Daily Arcade</h3>
                <p className="text-xs text-[#4A5262] mt-1">Bug hunt, output blitz &amp; logic puzzles</p>
              </div>
              <span className="text-xs text-[#2563EB] font-bold mt-3">Play &amp; Earn XP →</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="group p-4 bg-[#FFF1E6] hover:bg-[#FFE6D1] border border-[#F47C2C]/35 rounded-2xl transition text-left cursor-pointer flex flex-col justify-between"
            >
              <div>
                <span className="text-2xl mb-2 block" aria-hidden="true">📊</span>
                <h3 className="font-display text-[#181C24] font-bold text-sm">Progress Profile</h3>
                <p className="text-xs text-[#4A5262] mt-1">Charts, badges &amp; completed modules</p>
              </div>
              <span className="text-xs text-[#B8470B] font-bold mt-3">View Progress →</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/languages')}
              className="group p-4 bg-[#FAF5EC] hover:bg-[#F4EBDD] border border-[#E6DAC6] rounded-2xl transition text-left cursor-pointer flex flex-col justify-between"
            >
              <div>
                <span className="text-2xl mb-2 block" aria-hidden="true">📚</span>
                <h3 className="font-display text-[#181C24] font-bold text-sm">Course Tracks</h3>
                <p className="text-xs text-[#4A5262] mt-1">Python, Java, C++, and C modules</p>
              </div>
              <span className="text-xs text-[#D95B16] font-bold mt-3">Browse Tracks →</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/workspace')}
              className="group p-4 bg-[#ECFDF3] hover:bg-[#DCFCE7] border border-[#15803D]/25 rounded-2xl transition text-left cursor-pointer flex flex-col justify-between"
            >
              <div>
                <span className="text-2xl mb-2 block" aria-hidden="true">💻</span>
                <h3 className="font-display text-[#181C24] font-bold text-sm">Code Workspace</h3>
                <p className="text-xs text-[#4A5262] mt-1">Write, compile &amp; run live code</p>
              </div>
              <span className="text-xs text-[#15803D] font-bold mt-3">Launch Editor →</span>
            </button>
          </div>
        </div>
      ) : (
        /* Guest Guided Conversation Flow */
        <div className="space-y-4">
          <div className="flex items-start gap-3 animate-fade-in-up">
            <div className="bg-[#FAF5EC] border border-[#E6DAC6] rounded-2xl rounded-tl-xs p-4 text-sm text-[#4A5262] max-w-xl space-y-1.5">
              <p className="font-bold text-[#181C24] text-base">
                Hi there! <span className="animate-wave" aria-hidden="true">👋</span> Welcome to <strong>CodePath</strong>.
              </p>
              <p>Tell me your name and goal, and I will recommend the best starting track for you.</p>
              <p className="text-[#D95B16] font-semibold">What should I call you?</p>
            </div>
          </div>

          {step === 1 && (
            <form onSubmit={handleNameSubmit} className="flex flex-col sm:flex-row gap-2.5 max-w-md animate-fade-in-up">
              <input
                type="text"
                placeholder="Type your name here..."
                value={inputName}
                onChange={(e) => setInputName(e.target.value)}
                className="field-input flex-1"
              />
              <button type="submit" disabled={!inputName.trim()} className="btn-primary px-6 py-2.5">
                Next →
              </button>
            </form>
          )}

          {step >= 2 && (
            <>
              <div className="flex justify-end animate-fade-in-up">
                <div className="bg-[#D95B16] text-white px-4 py-2 rounded-2xl rounded-tr-xs text-sm font-medium shadow-xs">
                  My name is <strong>{userName}</strong>!
                </div>
              </div>

              <div className="flex items-start gap-3 animate-fade-in-up">
                <div className="bg-[#FAF5EC] border border-[#E6DAC6] rounded-2xl rounded-tl-xs p-4 text-sm text-[#4A5262] max-w-xl">
                  <p className="text-[#181C24]">
                    Great to meet you, <strong className="text-[#D95B16]">{userName}</strong>! What is your primary learning goal?
                  </p>
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-w-3xl animate-fade-in-up">
              {GOAL_OPTIONS.map((g) => (
                <button
                  type="button"
                  key={g.id}
                  onClick={() => handleGoalSelect(g)}
                  className="p-3.5 bg-[#FAF5EC] hover:bg-[#FFF1E6] border border-[#E6DAC6] hover:border-[#F47C2C] rounded-2xl text-left transition flex items-center gap-3 cursor-pointer"
                >
                  <span className="text-2xl" aria-hidden="true">{g.icon}</span>
                  <div>
                    <p className="text-sm font-bold text-[#181C24]">{g.title}</p>
                    <p className="text-xs text-[#6A7385]">Recommends {g.lang.toUpperCase()}</p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {step >= 3 && selectedGoal && (
            <>
              <div className="flex justify-end animate-fade-in-up">
                <div className="bg-[#D95B16] text-white px-4 py-2 rounded-2xl rounded-tr-xs text-sm font-medium flex items-center gap-2">
                  <span>{selectedGoal.icon}</span>
                  <span>Goal: {selectedGoal.title}</span>
                </div>
              </div>

              <div className="flex items-start gap-3 animate-fade-in-up">
                <div className="bg-[#FAF5EC] border border-[#E6DAC6] rounded-2xl rounded-tl-xs p-4 text-sm text-[#181C24] max-w-xl">
                  How do you prefer to learn best?
                </div>
              </div>
            </>
          )}

          {step === 3 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-2xl animate-fade-in-up">
              {STYLE_OPTIONS.map((s) => (
                <button
                  type="button"
                  key={s.id}
                  onClick={() => handleStyleSelect(s)}
                  className="p-3.5 bg-[#FAF5EC] hover:bg-[#FFF1E6] border border-[#E6DAC6] hover:border-[#F47C2C] rounded-2xl text-left transition flex items-center gap-3 cursor-pointer"
                >
                  <span className="text-xl" aria-hidden="true">{s.icon}</span>
                  <span className="text-sm font-semibold text-[#181C24]">{s.label}</span>
                </button>
              ))}
            </div>
          )}

          {step === 4 && selectedGoal && (
            <>
              <div className="flex justify-end animate-fade-in-up">
                <div className="bg-[#D95B16] text-white px-4 py-2 rounded-2xl rounded-tr-xs text-sm font-medium flex items-center gap-2">
                  <span>{selectedStyle?.icon}</span>
                  <span>{selectedStyle?.label}</span>
                </div>
              </div>

              <div className="bg-[#FAF5EC] border border-[#E6DAC6] rounded-2xl p-5 space-y-4 max-w-2xl animate-fade-in-up">
                <p className="text-base font-bold text-[#181C24]">
                  Recommended Starting Track for <span className="text-[#D95B16] capitalize">{userName}</span>
                </p>

                <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white ${recommendedLang.badgeClass}`}>
                  <div className="flex items-center gap-3">
                    <span className="text-4xl" aria-hidden="true">{recommendedLang.icon}</span>
                    <div>
                      <h3 className="font-display text-lg font-extrabold text-[#181C24]">{recommendedLang.name} Track</h3>
                      <p className="text-xs text-[#4A5262] mt-0.5">{selectedGoal.reason}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`/course/${recommendedLangId}`)}
                    className="btn-primary px-5 py-2.5 text-sm shrink-0"
                  >
                    Start Course →
                  </button>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <button type="button" onClick={() => navigate('/arcade')} className="btn-secondary py-2 px-4 text-xs">
                    Try Daily Challenge
                  </button>
                  <button type="button" onClick={() => navigate('/signup')} className="btn-secondary py-2 px-4 text-xs">
                    Create Free Account
                  </button>
                  <button type="button" onClick={() => navigate('/workspace')} className="btn-secondary py-2 px-4 text-xs">
                    Open Compiler
                  </button>
                </div>
              </div>
            </>
          )}

          {isTyping && (
            <div className="inline-flex items-center gap-1.5 bg-[#FAF5EC] border border-[#E6DAC6] px-4 py-2.5 rounded-2xl animate-fade-in-up">
              <span className="w-2 h-2 bg-[#D95B16] rounded-full animate-bounce" />
              <span className="w-2 h-2 bg-[#D95B16] rounded-full animate-bounce [animation-delay:0.15s]" />
              <span className="w-2 h-2 bg-[#D95B16] rounded-full animate-bounce [animation-delay:0.3s]" />
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      )}
    </section>
  )
}
