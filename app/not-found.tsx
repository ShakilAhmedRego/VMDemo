export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4">
      <div className="text-6xl">🔍</div>
      <h1 className="text-2xl font-bold text-slate-900">Vertical not found</h1>
      <a href="/dashboard" className="text-brand-600 hover:underline text-sm">← Back to dashboard</a>
    </div>
  )
}
