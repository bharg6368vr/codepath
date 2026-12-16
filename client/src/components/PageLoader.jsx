export default function PageLoader({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-24 text-[#4A5262]">
      <span className="spinner h-7 w-7 text-[#D95B16]" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  )
}
