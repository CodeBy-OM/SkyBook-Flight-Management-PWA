import { createClient } from '@/lib/supabase/server'
import { FlightCard } from '@/components/flight/FlightCard'
import { AIRPORTS, flightDuration } from '@/lib/utils'
import Link from 'next/link'
import { ArrowLeft, Plane } from 'lucide-react'
import type { Flight } from '@/types'

interface Props {
  searchParams: { origin?: string; destination?: string; date?: string; passengers?: string; class?: string }
}

export default async function ResultsPage({ searchParams }: Props) {
  const { origin, destination, date, passengers = '1', class: seatClass = 'economy' } = searchParams

  if (!origin || !destination || !date) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <p className="text-slate-500">Missing search parameters.</p>
        <Link href="/search" className="btn-primary mt-4 inline-flex">Back to Search</Link>
      </div>
    )
  }

  const supabase = createClient()
  const dateStart = new Date(date)
  const dateEnd = new Date(date)
  dateEnd.setDate(dateEnd.getDate() + 1)

  const { data: flights, error } = await supabase
    .from('flights')
    .select('*')
    .eq('origin', origin)
    .eq('destination', destination)
    .gte('departs_at', dateStart.toISOString())
    .lt('departs_at', dateEnd.toISOString())
    .neq('status', 'cancelled')
    .order('departs_at')

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <Link href="/search" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-brand-600 transition-colors mb-4">
          <ArrowLeft className="w-4 h-4" />
          Modify Search
        </Link>
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-display font-bold text-slate-900">
            {origin} <span className="text-slate-300 mx-1">→</span> {destination}
          </h1>
          <span className="badge badge-scheduled">{new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
        </div>
        <p className="text-slate-500 text-sm mt-1">
          {AIRPORTS[origin]?.split(',')[0]} to {AIRPORTS[destination]?.split(',')[0]} · {passengers} passenger{Number(passengers) > 1 ? 's' : ''} · {seatClass}
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm mb-4">
          Error fetching flights: {error.message}
        </div>
      )}

      {!flights || flights.length === 0 ? (
        <div className="card p-12 text-center">
          <Plane className="w-12 h-12 text-slate-200 mx-auto mb-4" />
          <h2 className="text-lg font-display font-bold text-slate-700 mb-2">No flights found</h2>
          <p className="text-slate-500 text-sm mb-6">No flights available for this route and date. Try a different date.</p>
          <Link href="/search" className="btn-primary inline-flex">Search Again</Link>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-slate-500">{flights.length} flight{flights.length !== 1 ? 's' : ''} found</p>
          {flights.map((flight: Flight) => (
            <FlightCard
              key={flight.id}
              flight={flight}
              seatClass={seatClass as 'economy' | 'business' | 'first'}
              passengers={Number(passengers)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
