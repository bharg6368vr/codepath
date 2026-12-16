import { useEffect, useState, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import client from '../api/client'
import PageLoader from '../components/PageLoader'
import { notifyProgressUpdate } from '../utils/events'

const TRACK_DETAILS = {
  python: {
    title: 'Python Systems & Software Engineering',
    desc: 'Demonstrated mastery across core syntax paradigms, object-oriented architecture, data structures, algorithms, and runtime memory optimization.',
    badge: '🐍 Python Specialist',
  },
  java: {
    title: 'Java Enterprise & Object-Oriented Architecture',
    desc: 'Demonstrated mastery in typed OOP design patterns, collections framework, multi-threading basics, JVM architecture, and modular development.',
    badge: '☕ Java Specialist',
  },
  cpp: {
    title: 'C++ High Performance & Systems Programming',
    desc: 'Demonstrated mastery in memory management, pointer arithmetic, Standard Template Library (STL), templates, and RAII systems architecture.',
    badge: '⚙️ C++ Specialist',
  },
  c: {
    title: 'C Low-Level Programming & Memory Architecture',
    desc: 'Demonstrated mastery in low-level byte manipulation, dynamic memory allocation (malloc/free), stack/heap models, structs, and pointer dereferencing.',
    badge: '🔧 C Specialist',
  },
}

export default function Certificate() {
  const { languageId } = useParams()
  const [cert, setCert] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [viewMode, setViewMode] = useState('diploma')
  const certRef = useRef(null)

  const handleDownloadPdf = async (e) => {
    if (e) e.preventDefault()
    if (downloading || !cert) return
    setDownloading(true)
    try {
      const q = new URLSearchParams({
        name: cert.learnerName || cert.userName || 'Graduate',
        score: String(cert.score || 90),
        languageId: languageId || 'python',
      })
      const downloadEndpoint = `/api/certificate/${cert.certificateId}/download?${q.toString()}`
      const response = await fetch(downloadEndpoint)
      if (!response.ok) throw new Error('PDF stream request failed')
      const blob = await response.blob()
      const blobUrl = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = blobUrl
      link.download = `CodePath-Certificate-${cert.certificateId}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(blobUrl)
    } catch (err) {
      console.warn('Direct blob download error, falling back to direct navigation', err)
      window.location.href = `/api/certificate/${cert.certificateId}/download`
    } finally {
      setDownloading(false)
    }
  }

  const handlePrint = () => window.print()

  useEffect(() => {
    let ignore = false

    const loadCertificate = async () => {
      try {
        const { data } = await client.post(`/certificate/${languageId}/issue`)
        if (!ignore) {
          setCert(data)
          notifyProgressUpdate()
        }
      } catch (err) {
        const status = err.response?.status
        const fallbackMessage = err.response?.data?.error || 'Could not issue certificate'

        if (status === 401 || status === 403 || status === 404) {
          try {
            const { data } = await client.get(`/certificate/${languageId}/me`)
            if (!ignore) {
              setCert(data)
              notifyProgressUpdate()
            }
          } catch (fallbackErr) {
            if (!ignore) setError(fallbackErr.response?.data?.error || fallbackMessage)
          }
        } else if (!ignore) {
          const saved = localStorage.getItem(`codepath_certificate_${languageId}`)
          if (saved) {
            try {
              const parsed = JSON.parse(saved)
              const localUser = JSON.parse(localStorage.getItem('codepath_user') || '{}')
              const fallbackCert = {
                certificateId: parsed.id || `CP-${languageId.toUpperCase()}-${Date.now().toString(36).toUpperCase()}`,
                learnerName: localUser.name || 'Graduate',
                userName: localUser.name || 'Graduate',
                languageId,
                score: parsed.score || 88,
                issuedAt: parsed.date || new Date().toISOString(),
                verifyUrl: `${window.location.origin}${import.meta.env.BASE_URL}verify/${parsed.id || 'DEMO'}`,
              }
              setCert(fallbackCert)
              return
            } catch (_) {}
          }
          setError(fallbackMessage)
        }
      } finally {
        if (!ignore) setLoading(false)
      }
    }

    loadCertificate()
    return () => { ignore = true }
  }, [languageId])

  const copyVerifyLink = async () => {
    if (!cert?.verifyUrl) return
    try {
      await navigator.clipboard.writeText(cert.verifyUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (_) {}
  }

  if (loading) return <PageLoader label="Generating your official credential..." />

  if (error) {
    return (
      <div className="max-w-md mx-auto px-6 py-20 text-center">
        <div className="card p-8 space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-red-50 border border-red-200 flex items-center justify-center text-3xl mx-auto">
            ⚠️
          </div>
          <h1 className="font-display text-xl font-extrabold text-[#181C24]">Certificate Not Yet Available</h1>
          <p className="text-[#4A5262] text-sm leading-relaxed">{error}</p>
          <Link to={`/quiz/${languageId}`} className="btn-primary px-6 py-2.5 text-sm">
            Take the Certification Quiz →
          </Link>
        </div>
      </div>
    )
  }

  const track = TRACK_DETAILS[languageId] || {
    title: `${languageId.toUpperCase()} Software Engineering`,
    desc: 'Completed all core technical modules and passed the comprehensive examination.',
    badge: '💻 Software Specialist',
  }

  const formattedDate = cert?.issuedAt
    ? new Date(cert.issuedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

  const pdfUrl = `/api/certificate/${cert.certificateId}/download`

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8 animate-fade-in-up">
      <div className="no-print card p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <span className="inline-block text-[11px] bg-[#FEF3C7] text-[#B45309] border border-[#D97706]/30 px-3 py-0.5 rounded-full font-bold uppercase tracking-wider mb-1.5">
            ✦ Officially Verified Credential
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#181C24]">
            Professional Certificate of Mastery
          </h1>
          <p className="text-[#4A5262] text-sm mt-1">
            Issued to <strong className="text-[#181C24]">{cert.learnerName || cert.userName || 'Graduate'}</strong> with a verified score of{' '}
            <strong className="text-[#15803D]">{cert.score}%</strong>.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-[#FAF5EC] p-1.5 rounded-full border border-[#E6DAC6] self-start md:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('diploma')}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
              viewMode === 'diploma' ? 'bg-[#D95B16] text-white shadow-xs' : 'text-[#4A5262] hover:text-[#181C24]'
            }`}
          >
            Digital Diploma
          </button>
          <button
            type="button"
            onClick={() => setViewMode('pdf')}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
              viewMode === 'pdf' ? 'bg-[#D95B16] text-white shadow-xs' : 'text-[#4A5262] hover:text-[#181C24]'
            }`}
          >
            PDF Document
          </button>
        </div>
      </div>

      {viewMode === 'diploma' ? (
        <div
          ref={certRef}
          className="print-certificate-card relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#fcfbf7] via-[#f7f4ea] to-[#f2ede0] text-slate-900 shadow-xl p-6 sm:p-12 border-8 border-[#b45309]"
        >
          <div className="border-2 border-[#0f172a] rounded-2xl p-6 sm:p-10 relative bg-[#fdfcf9]/90 shadow-inner">
            <div className="absolute inset-1.5 border border-[#d97706]/60 rounded-xl pointer-events-none" />
            <div className="text-center space-y-1">
              <div className="text-xs font-bold tracking-[0.25em] text-[#b45309] uppercase">
                ✦ CODEPATH ACADEMY OF COMPUTER SCIENCE ✦
              </div>
              <p className="text-[10px] sm:text-xs tracking-widest text-slate-500 uppercase">
                Official Global Technical Accreditation &amp; Curriculum Board
              </p>
            </div>

            <div className="text-center my-6">
              <h2 className="text-2xl sm:text-4xl font-black text-[#0f172a] font-serif tracking-tight">
                Certificate of Achievement &amp; Mastery
              </h2>
              <div className="flex items-center justify-center gap-3 mt-3">
                <div className="h-px w-24 bg-[#b45309]" />
                <div className="w-2.5 h-2.5 bg-[#b45309] rotate-45" />
                <div className="h-px w-24 bg-[#b45309]" />
              </div>
            </div>

            <div className="text-center space-y-2">
              <p className="text-xs sm:text-sm tracking-widest text-slate-500 uppercase font-medium">
                THIS OFFICIAL CREDENTIAL IS PROUDLY CONFERRED UPON
              </p>
              <h3 className="text-3xl sm:text-5xl font-black text-[#0f172a] font-serif py-1 border-b-2 border-[#b45309]/50 inline-block px-8">
                {cert.learnerName || cert.userName || 'Graduate'}
              </h3>
            </div>

            <div className="text-center max-w-2xl mx-auto my-6 space-y-2">
              <p className="text-xs sm:text-sm text-slate-600">
                for demonstrating outstanding theoretical comprehension and practical mastery in
              </p>
              <h4 className="text-lg sm:text-2xl font-black text-[#b45309] font-serif uppercase tracking-wide">
                {track.title}
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed max-w-xl mx-auto pt-1">
                {track.desc} Evaluated with a verified score of <strong className="text-emerald-700 font-bold">{cert.score}%</strong>.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-6 mt-10 pt-6 border-t border-slate-300">
              <div className="text-center">
                <div className="h-9 flex items-center justify-center text-lg italic font-serif text-slate-800 font-bold -mb-1">
                  Dr. Arthur Vance
                </div>
                <div className="h-px w-40 mx-auto bg-slate-400" />
                <p className="text-xs font-bold text-slate-900 mt-1">Dr. Arthur Vance, Ph.D.</p>
                <p className="text-[10px] text-slate-500">Director of Academic Affairs</p>
              </div>

              <div className="flex flex-col items-center justify-center">
                <div className="relative w-20 h-20 rounded-full bg-gradient-to-tr from-[#f59e0b] via-[#fbbf24] to-[#d97706] p-1 shadow-xl flex items-center justify-center border-2 border-[#78350f]">
                  <div className="w-full h-full rounded-full border-2 border-dashed border-[#78350f] flex flex-col items-center justify-center bg-[#fef3c7] text-[#78350f]">
                    <span className="text-xl">★</span>
                    <span className="text-[8px] font-black uppercase">OFFICIAL SEAL</span>
                    <span className="text-[7px] font-bold">VERIFIED</span>
                  </div>
                </div>
              </div>

              <div className="text-center">
                <div className="h-9 flex items-center justify-center text-lg italic font-serif text-slate-800 font-bold -mb-1">
                  Elena Rostova
                </div>
                <div className="h-px w-40 mx-auto bg-slate-400" />
                <p className="text-xs font-bold text-slate-900 mt-1">Elena Rostova, M.Sc.</p>
                <p className="text-[10px] text-slate-500">Chair of Technical Accreditation</p>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 font-mono gap-2">
              <div>
                <span>ISSUED: </span>
                <strong className="text-slate-800">{formattedDate}</strong>
              </div>
              <div>
                <span>CREDENTIAL ID: </span>
                <strong className="text-[#b45309] font-bold">{cert.certificateId}</strong>
              </div>
              <div className="text-emerald-700 font-bold">● VERIFIED CREDENTIAL</div>
            </div>
          </div>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="bg-[#FAF5EC] px-6 py-3 border-b border-[#E6DAC6] flex items-center justify-between">
            <span className="text-xs text-[#4A5262] font-mono">
              Official Document: CodePath-Certificate-{cert.certificateId}.pdf
            </span>
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloading}
              className="text-xs text-[#D95B16] font-bold cursor-pointer disabled:opacity-50"
            >
              {downloading ? 'Preparing PDF...' : 'Download PDF ↓'}
            </button>
          </div>
          <iframe title="Official Certificate Document" src={pdfUrl} className="w-full h-[580px] bg-white" />
        </div>
      )}

      <div className="no-print card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={handleDownloadPdf} disabled={downloading} className="btn-primary py-3 px-6 text-sm">
              {downloading ? 'Preparing PDF...' : '📥 Download Official PDF'}
            </button>
            <button type="button" onClick={handlePrint} className="btn-secondary py-3 px-5 text-sm">
              🖨️ Print Certificate
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={copyVerifyLink} className="btn-secondary py-3 px-5 text-sm">
              {copied ? '✓ Link Copied!' : '🔗 Copy Verification Link'}
            </button>
            <Link
              to={`/verify/${cert.certificateId}`}
              className="px-5 py-3 rounded-full bg-[#EEF4FF] hover:bg-[#E0ECFF] text-[#2563EB] font-bold text-sm border border-[#2563EB]/25 transition"
            >
              🛡️ View Verification Page →
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#EFE5D5]">
          <div className="bg-[#FAF5EC] border border-[#E6DAC6] rounded-2xl p-4">
            <p className="text-[11px] font-bold text-[#6A7385] uppercase tracking-wider mb-1">Permanent Credential ID</p>
            <p className="text-sm font-mono text-[#D95B16] select-all font-bold">{cert.certificateId}</p>
          </div>
          <div className="bg-[#FAF5EC] border border-[#E6DAC6] rounded-2xl p-4">
            <p className="text-[11px] font-bold text-[#6A7385] uppercase tracking-wider mb-1">Public Verification URL</p>
            <p className="text-xs font-mono text-[#181C24] truncate select-all">{cert.verifyUrl}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
