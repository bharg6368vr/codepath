import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import client from '../api/client'
import { useAuth } from '../context/AuthContext'

const LANGUAGE_LABELS = { python: 'Python', java: 'Java', cpp: 'C++', c: 'C' }

function detectLanguageFromPath(pathname) {
  const match = pathname.match(/^\/(course|quiz|certificate)\/([a-z]+)/)
  return match ? match[2] : null
}

export default function ChatWidget() {
  const { user } = useAuth()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const scrollRef = useRef(null)

  const languageId = detectLanguageFromPath(location.pathname)

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [messages, open, sending])

  if (!user) return null

  const send = async () => {
    const text = input.trim()
    if (!text || sending) return
    const nextMessages = [...messages, { role: 'user', content: text }]
    setMessages(nextMessages)
    setInput('')
    setSending(true)
    setError('')
    try {
      const { data } = await client.post('/chat/ask', { messages: nextMessages, languageId })
      setMessages((m) => [...m, { role: 'assistant', content: data.reply }])
    } catch (err) {
      setError(err.response?.data?.error || 'Could not reach the study buddy')
    } finally {
      setSending(false)
    }
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="no-print fixed bottom-5 right-5 z-40 h-14 px-5 rounded-full bg-gradient-to-br from-[#F58A2C] to-[#D4520D] text-white font-semibold text-sm shadow-xl shadow-[#D95B16]/30 flex items-center gap-2 transition-transform hover:scale-105 cursor-pointer"
        aria-label={open ? 'Close study buddy chat' : 'Ask the study buddy a question'}
      >
        <span className="text-lg" aria-hidden="true">{open ? '✕' : '💬'}</span>
        <span className="hidden sm:inline">{open ? 'Close' : 'Study Buddy'}</span>
      </button>

      {open && (
        <div className="no-print fixed bottom-22 right-5 z-40 w-[min(390px,calc(100vw-2.5rem))] h-[min(560px,calc(100dvh-8rem))] card bg-white shadow-2xl flex flex-col overflow-hidden border border-[#E6DAC6]">
          <div className="px-4 py-3.5 border-b border-[#E6DAC6] bg-gradient-to-r from-[#FFF1E6] to-[#FAF5EC] shrink-0 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <img
                src={`${import.meta.env.BASE_URL}illustrations/avatar-mentor.jpg`}
                alt=""
                width="34"
                height="34"
                className="w-8.5 h-8.5 rounded-full object-cover border border-[#F47C2C]/40"
              />
              <div>
                <p className="text-[#181C24] font-bold text-sm">CodePath Study Buddy</p>
                <p className="text-[#6A7385] text-[11px]">
                  Theory, code & debugging{languageId ? ` · ${LANGUAGE_LABELS[languageId]} context` : ''}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="w-7 h-7 rounded-full hover:bg-[#E6DAC6]/50 text-[#4A5262] flex items-center justify-center text-xs cursor-pointer"
              aria-label="Close chat"
            >
              ✕
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3 bg-[#FAF5EC]/50">
            {messages.length === 0 && (
              <div className="bg-white border border-[#E6DAC6] rounded-2xl p-3.5 text-sm text-[#4A5262] leading-relaxed">
                Hi! Ask me anything about <strong>Python, Java, C++, or C</strong> — concepts, your own code, or an error message you're stuck on.
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={m.role === 'user' ? 'text-right' : 'text-left'}>
                <div
                  className={`inline-block text-left rounded-2xl px-3.5 py-2.5 max-w-[90%] text-sm ${
                    m.role === 'user'
                      ? 'bg-[#D95B16] text-white rounded-br-xs shadow-xs'
                      : 'bg-white border border-[#E6DAC6] text-[#181C24] rounded-bl-xs shadow-xs'
                  }`}
                >
                  {m.role === 'assistant' ? (
                    <div className="prose-content prose-chat">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap">{m.content}</p>
                  )}
                </div>
              </div>
            ))}
            {sending && (
              <p className="text-[#6A7385] text-xs flex items-center gap-1.5">
                <span className="spinner text-[#D95B16]" />Thinking...
              </p>
            )}
          </div>

          {error && <p role="alert" className="text-red-600 text-xs px-4 pb-1.5 shrink-0">{error}</p>}

          <div className="border-t border-[#E6DAC6] bg-white p-3 flex gap-2 shrink-0">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Ask a question..."
              rows={1}
              className="field-input resize-none flex-1 text-sm py-2"
            />
            <button type="button" onClick={send} disabled={sending || !input.trim()} className="btn-primary px-4 py-2 text-xs">
              Send
            </button>
          </div>
        </div>
      )}
    </>
  )
}
