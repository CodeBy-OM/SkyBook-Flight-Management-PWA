export default function OfflinePage() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
      <div className="text-center max-w-sm">
        <div className="text-6xl mb-4">✈️</div>
        <h1 className="text-2xl font-display font-bold text-slate-900 mb-2">You're offline</h1>
        <p className="text-slate-500 mb-6">
          No internet connection detected. Your cached bookings are still available below.
        </p>
        <a href="/bookings" className="btn-primary inline-flex">
          View Cached Bookings
        </a>
      </div>
    </div>
  )
}
