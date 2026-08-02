import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import client from '../api/client'
import PageLoader from '../components/PageLoader'


function CopyField({ label, value }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // clipboard API unavailable — silently ignore, user can still select the text
    }
  }

  return (
    <div className="text-left">
      <p className="field-label mb-1">{label}</p>
      <div className="flex items-stretch gap-2">
        <code className="flex-1 min-w-0 truncate bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-emerald-300">
          {value}
        </code>
        <button onClick={copy} className="btn-secondary px-3 py-2 text-xs shrink-0">
          {copied ? 'Copied ✓' : 'Copy'}
        </button>
      </div>
    </div>
  )
}

export default function Certificate() {
  const { languageId } = useParams()
  const [cert, setCert] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    client.post(`/certificate/${languageId}/issue`)
      .then((res) => setCert(res.data))
      .catch((err) => setError(err.response?.data?.error || 'Could not issue certificate'))
      .finally(() => setLoading(false))
  }, [languageId])

  if (loading) return <PageLoader label="Issuing certificate..." />
  if (error) return (
    <div className="text-center py-20">
      <p className="text-red-400 mb-4">{error}</p>
      <Link to={`/quiz/${languageId}`} className="text-emerald-400 hover:text-emerald-300">Take the quiz first →</Link>
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto px-6 py-16 text-center">
      <h1 className="text-3xl font-bold text-slate-100 mb-2">🎓 Certificate issued!</h1>
      <p className="text-slate-400 mb-6">Keep these for your records — anyone can verify this certificate using the link below.</p>

      <div className="space-y-3 mb-6">
        <CopyField label="Certificate ID" value={cert.certificateId} />
        <CopyField label="Verification address" value={cert.verifyUrl} />
      </div>

      <div className="card overflow-hidden mb-6">
        <iframe
          title="Certificate preview"
          src={`/api/certificate/${cert.certificateId}/download`}
          className="w-full h-[420px] bg-slate-950"
        />
      </div>


      <div className="flex flex-wrap justify-center gap-4">
        <a href={`/api/certificate/${cert.certificateId}/download`} className="btn-primary px-6 py-3">
          Download PDF



          
        </a>
        <Link to={`/verify/${cert.certificateId}`} className="btn-secondary px-6 py-3">
          View verification page
        </Link>
      </div>
    </div>
  )
}
