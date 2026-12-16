import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await signup(name, email, password)
      navigate('/languages')
    } catch (err) {
      setError(err.response?.data?.error || 'Signup failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 sm:px-6 py-14 sm:py-20">
      <div className="card p-7 sm:p-8 space-y-6">
        <div className="flex items-center gap-3">
          <img
            src={`${import.meta.env.BASE_URL}illustrations/avatar-mentor.jpg`}
            alt=""
            width="48"
            height="48"
            className="w-12 h-12 rounded-full object-cover border-2 border-[#F47C2C]/40"
          />
          <div>
            <h1 className="font-display text-2xl font-extrabold text-[#181C24]">Create your account</h1>
            <p className="text-[#6A7385] text-xs mt-0.5">Start learning and earning certificates in under a minute.</p>
          </div>
        </div>

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="name" className="field-label">Full name</label>
            <input
              id="name"
              required
              autoComplete="name"
              placeholder="Ada Lovelace"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="field-input"
            />
          </div>
          <div>
            <label htmlFor="email" className="field-label">Email address</label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field-input"
            />
          </div>
          <div>
            <label htmlFor="password" className="field-label">Password</label>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              placeholder="Min. 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field-input"
            />
          </div>
          {error && (
            <p role="alert" className="text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2 text-xs font-medium">
              {error}
            </p>
          )}
          <button type="submit" disabled={busy} className="btn-primary w-full py-3">
            {busy && <span className="spinner" />}
            {busy ? 'Creating account...' : 'Start Learning Free'}
          </button>
        </form>

        <p className="text-[#6A7385] text-sm text-center pt-2 border-t border-[#EFE5D5]">
          Already have an account?{' '}
          <Link to="/login" className="text-[#D95B16] font-semibold hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  )
}
