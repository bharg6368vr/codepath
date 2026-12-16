import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="max-w-md mx-auto px-6 py-24 text-center">
      <div className="card p-8 space-y-4">
        <p className="text-[#D95B16] font-mono text-sm font-bold">404</p>
        <h1 className="font-display text-2xl font-extrabold text-[#181C24]">Page not found</h1>
        <p className="text-sm text-[#4A5262]">
          The page you're looking for doesn't exist or has moved.
        </p>
        <div className="pt-2">
          <Link to="/" className="btn-primary px-6 py-3">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  )
}
