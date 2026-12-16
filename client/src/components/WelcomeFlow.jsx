import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import client from '../api/client'

export default function WelcomeFlow({ onComplete }) {
  const navigate = useNavigate()
  const [stage, setStage] = useState('greeting')
  const [conversation, setConversation] = useState([])
  const [personality, setPersonality] = useState(null)
  const [goal, setGoal] = useState(null)
  const [userInput, setUserInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [userName, setUserName] = useState('')

  useEffect(() => {
    if (stage === 'greeting') {
      setConversation([
        { speaker: 'bot', message: 'Hey there! Welcome to CodePath Academy.' },
        { speaker: 'bot', message: "I'll help tailor your curriculum and practice workspace." },
        { speaker: 'bot', message: "What's your name?" },
      ])
    }
  }, [stage])

  useEffect(() => {
    if (stage === 'motivation') {
      const timer = setTimeout(() => {
        handleNext('Ready to learn')
      }, 1800)
      return () => clearTimeout(timer)
    }
  }, [stage])

  const handleNext = async (response) => {
    if (!response?.trim()) return

    setLoading(true)
    try {
      setConversation((prev) => [...prev, { speaker: 'user', message: response }])

      const res = await client.post('/onboarding/next-stage', {
        stage,
        response,
      })

      if (res.data.stage === 'complete') {
        await client.post('/onboarding/save-state', {
          personality,
          goal,
        }).catch(() => {})

        setConversation((prev) => [...prev, { speaker: 'bot', message: res.data.message }])

        setTimeout(() => {
          if (typeof onComplete === 'function') {
            onComplete({ personality, goal, userName })
          } else {
            navigate('/dashboard')
          }
        }, 1500)
      } else {
        setStage(res.data.stage)
        setUserInput('')

        res.data.messages.forEach((msg, idx) => {
          setTimeout(() => {
            setConversation((prev) => [...prev, { speaker: 'bot', message: msg }])
          }, idx * 700)
        })
      }
    } catch (error) {
      console.error('Error:', error)
      setConversation((prev) => [
        ...prev,
        { speaker: 'bot', message: 'Sorry, something went wrong. Please try again!' },
      ])
    }
    setLoading(false)
  }

  const handleGreetingSubmit = () => {
    if (userInput.trim()) {
      setUserName(userInput)
      handleNext(userInput)
    }
  }

  const handlePersonalitySelect = (selected) => {
    setPersonality(selected)
    handleNext(selected)
  }

  const handleGoalSelect = (selected) => {
    setGoal(selected)
    handleNext(selected)
  }

  return (
    <div className="min-h-[80dvh] flex items-center justify-center p-4 sm:p-6">
      <div className="card max-w-2xl w-full p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3 border-b border-[#E6DAC6] pb-4">
          <img
            src={`${import.meta.env.BASE_URL}illustrations/avatar-mentor.jpg`}
            alt=""
            width="44"
            height="44"
            className="w-11 h-11 rounded-full object-cover border-2 border-[#F47C2C]/40"
          />
          <div>
            <h1 className="font-display text-lg font-extrabold text-[#181C24] flex items-center gap-2">
              <span>Welcome to CodePath</span>
              <span className="text-[10px] font-bold text-[#B8470B] bg-[#FFF1E6] border border-[#F47C2C]/30 px-2.5 py-0.5 rounded-full uppercase">
                Onboarding
              </span>
            </h1>
            <p className="text-xs text-[#6A7385]">Let's personalize your coding journey</p>
          </div>
        </div>

        <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
          {conversation.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.speaker === 'bot' ? 'justify-start' : 'justify-end'} animate-fade-in-up`}
            >
              <div
                className={`max-w-md px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  msg.speaker === 'bot'
                    ? 'bg-[#FAF5EC] border border-[#E6DAC6] text-[#181C24] rounded-tl-xs'
                    : 'bg-[#D95B16] text-white font-medium rounded-tr-xs shadow-xs'
                }`}
              >
                {msg.message}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start animate-fade-in-up">
              <div className="bg-[#FAF5EC] border border-[#E6DAC6] px-4 py-2.5 rounded-2xl rounded-tl-xs flex items-center gap-1.5">
                <span className="w-2 h-2 bg-[#D95B16] rounded-full animate-bounce" />
                <span className="w-2 h-2 bg-[#D95B16] rounded-full animate-bounce [animation-delay:0.15s]" />
                <span className="w-2 h-2 bg-[#D95B16] rounded-full animate-bounce [animation-delay:0.3s]" />
              </div>
            </div>
          )}
        </div>

        <div className="space-y-3 pt-1">
          {stage === 'greeting' && (
            <div className="flex gap-2.5">
              <input
                type="text"
                placeholder="Type your name..."
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleGreetingSubmit()
                }}
                className="field-input flex-1"
                disabled={loading}
              />
              <button
                type="button"
                onClick={handleGreetingSubmit}
                disabled={loading || !userInput.trim()}
                className="btn-primary px-6"
              >
                Next →
              </button>
            </div>
          )}

          {stage === 'personality' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {['Quick & Practical', 'Deep & Theoretical'].map((opt) => (
                <button
                  type="button"
                  key={opt}
                  onClick={() => handlePersonalitySelect(opt)}
                  disabled={loading}
                  className="p-3.5 bg-[#FAF5EC] hover:bg-[#FFF1E6] border border-[#E6DAC6] hover:border-[#F47C2C] text-[#181C24] font-semibold text-sm rounded-2xl transition cursor-pointer disabled:opacity-40"
                >
                  {opt}
                </button>
              ))}
            </div>
          )}

          {stage === 'goal' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {['Career', 'Interview', 'Hobby', 'College'].map((opt) => (
                <button
                  type="button"
                  key={opt}
                  onClick={() => handleGoalSelect(opt)}
                  disabled={loading}
                  className="p-3 bg-[#FAF5EC] hover:bg-[#FFF1E6] border border-[#E6DAC6] hover:border-[#F47C2C] text-[#181C24] font-semibold text-sm rounded-2xl transition cursor-pointer disabled:opacity-40"
                >
                  {opt}
                </button>
              ))}
            </div>
          )}

          {stage === 'motivation' && (
            <div className="text-center py-2 space-y-3">
              <div className="text-[#D95B16] text-sm font-semibold flex items-center justify-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#D95B16] animate-ping" />
                <span>Preparing your personalized workspace...</span>
              </div>
              <button
                type="button"
                onClick={() => handleNext('Ready to learn')}
                disabled={loading}
                className="btn-primary py-2.5 px-6 text-sm"
              >
                Let's Start Learning! →
              </button>
            </div>
          )}
        </div>

        <div className="flex justify-center gap-2 pt-2">
          {['greeting', 'personality', 'goal', 'motivation'].map((s) => (
            <div
              key={s}
              className={`h-1.5 w-7 rounded-full transition-all ${
                ['greeting', 'personality', 'goal', 'motivation'].indexOf(stage) >=
                ['greeting', 'personality', 'goal', 'motivation'].indexOf(s)
                  ? 'bg-[#D95B16]'
                  : 'bg-[#E6DAC6]'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
