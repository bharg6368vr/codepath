import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import client from '../api/client'
import PageLoader from '../components/PageLoader'

const LANGUAGE_LABELS = { python: 'Python', java: 'Java', cpp: 'C++', c: 'C' }

export default function Verify() {
  const { certificateId } = useParams()
  const [cert, setCert] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    client.get(`/certificate/${certificateId}`)
      .then((res) => setCert(res.data))
      .catch(() => setError('Certificate not found'))
      .finally(() => setLoading(false))
  }, [certificateId])

  return (
    <div className="max-w-lg mx-auto px-6 py-20 text-center">
      <h1 className="text-2xl font-bold text-slate-100 mb-6">Certificate verification</h1>
      {loading && <PageLoader label="Checking certificate..." />}
      {!loading && error && (
        <div className="card border-red-500/30 bg-red-500/5 p-8">
          <p className="text-red-400">✗ {error}</p>
        </div>
      )}
      {!loading && cert && (
        <div className="border border-emerald-500/40 bg-emerald-500/10 rounded-xl p-8">
          <p className="text-emerald-400 text-sm mb-4">✓ Valid certificate</p>
          <p className="text-slate-100 text-xl font-semibold">{cert.learnerName}</p>
          <p className="text-slate-300 mt-1">
            completed the <span className="font-medium">{LANGUAGE_LABELS[cert.languageId] || cert.languageId}</span> track
          </p>
          <p className="text-slate-400 text-sm mt-3">Score: {cert.score}%</p>
          <p className="text-slate-400 text-sm">Issued: {new Date(cert.issuedAt).toLocaleDateString()}</p>
          <div className="mt-4 pt-4 border-t border-emerald-500/20 text-left space-y-2">
            <div>
              <p className="text-slate-500 text-[11px] uppercase tracking-wide">Certificate ID</p>
              <p className="text-slate-400 text-xs font-mono break-all">{cert.certificateId}</p>
            </div>
            <div>
              <p className="text-slate-500 text-[11px] uppercase tracking-wide">Verification address</p>
              <p className="text-slate-400 text-xs font-mono break-all">{cert.verifyUrl}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
