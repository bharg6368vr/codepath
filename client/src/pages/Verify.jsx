import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import client from '../api/client'
import PageLoader from '../components/PageLoader'

const LANGUAGE_LABELS = {
  python: 'Python Systems & Software Engineering',
  java: 'Java Enterprise & Object-Oriented Architecture',
  cpp: 'C++ High Performance & Systems Programming',
  c: 'C Low-Level Programming & Memory Architecture',
}

export default function Verify() {
  const { certificateId } = useParams()
  const [cert, setCert] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    client
      .get(`/certificate/${certificateId}`)
      .then((res) => setCert(res.data))
      .catch(() =>
        setError('No valid credential found matching this identifier. The record may have expired or was typed incorrectly.')
      )
      .finally(() => setLoading(false))
  }, [certificateId])

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
      {loading && <PageLoader label="Verifying digital certificate authenticity..." />}

      {!loading && error && (
        <div className="card p-8 text-center space-y-4 animate-fade-in-up">
          <div className="w-16 h-16 rounded-full bg-red-50 border border-red-200 text-red-600 flex items-center justify-center text-3xl mx-auto">
            ✕
          </div>
          <h1 className="font-display text-xl font-extrabold text-[#181C24]">Credential Verification Failed</h1>
          <p className="text-sm text-[#4A5262] max-w-md mx-auto">{error}</p>
          <div className="pt-2">
            <Link to="/" className="btn-secondary py-2.5 px-6 text-xs">
              Return to CodePath Home →
            </Link>
          </div>
        </div>
      )}

      {!loading && cert && (
        <div className="card p-7 sm:p-10 space-y-6 animate-fade-in-up text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#ECFDF3] border border-[#15803D]/30 text-[#15803D] text-xs font-bold uppercase tracking-wider">
            <span>✓ Verified Authenticity Guaranteed</span>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-bold text-[#6A7385] tracking-widest uppercase">
              CodePath Academy of Computer Science
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#181C24]">
              Official Credential Record
            </h1>
          </div>

          <div className="p-6 bg-[#FAF5EC] border border-[#E6DAC6] rounded-2xl space-y-2.5">
            <p className="text-xs text-[#6A7385] uppercase tracking-wide font-semibold">Recipient</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#181C24] font-serif">{cert.learnerName}</h2>
            <p className="text-sm text-[#4A5262]">has completed all requirements for the</p>
            <p className="text-base sm:text-lg font-extrabold text-[#D95B16]">
              {LANGUAGE_LABELS[cert.languageId] || cert.languageId} Track
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-left">
            <div className="bg-[#FAF5EC] p-4 rounded-2xl border border-[#E6DAC6]">
              <span className="text-[11px] text-[#6A7385] font-semibold block">Evaluation Score</span>
              <span className="font-display text-xl font-extrabold text-[#15803D]">{cert.score}% Passing</span>
            </div>
            <div className="bg-[#FAF5EC] p-4 rounded-2xl border border-[#E6DAC6]">
              <span className="text-[11px] text-[#6A7385] font-semibold block">Issue Date</span>
              <span className="text-sm font-bold text-[#181C24] mt-1 block">
                {new Date(cert.issuedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
            </div>
          </div>

          <div className="bg-[#FAF5EC] p-4 rounded-2xl border border-[#E6DAC6] text-left space-y-1.5 text-xs font-mono">
            <div>
              <span className="text-[#6A7385]">CREDENTIAL ID: </span>
              <span className="text-[#181C24] select-all font-bold">{cert.certificateId}</span>
            </div>
            <div>
              <span className="text-[#6A7385]">ACCREDITATION: </span>
              <span className="text-[#15803D] font-semibold">Active &amp; Permanently Recorded</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href={`/api/certificate/${cert.certificateId}/download`}
              download={`CodePath-Certificate-${cert.certificateId}.pdf`}
              className="btn-primary py-2.5 px-6 text-xs"
            >
              Download PDF Document ↓
            </a>
            <Link to="/languages" className="btn-secondary py-2.5 px-5 text-xs">
              Explore Courses →
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
