import { createClient } from '@/lib/supabase/server'
import { SeatMapClient } from '@/components/seat-map/SeatMapClient'
import { formatTime, formatDate, flightDuration } from '@/lib/utils'
import Link from 'next/link'
import { ArrowLeft, Plane } from 'lucide-react'
import type { Flight, Seat } from '@/types'

interface Props {
  params: { id: string }
  searchParams: { class?: string; passengers?: string }
}

export default async function SeatsPage({ params, searchParams }: Props) {
  const { id } = params
  const seatClass = (searchParams.class || 'economy') as 'economy' | 'business' | 'first'
  const passengers = Number(searchParams.passengers || 1)

  const supabase = createClient()

  const [{ data: flight }, { data: seats }] = await Promise.all([
    supabase.from('flights').select('*').eq('id', id).single(),
    supabase.from('seats').select('*').eq('flight_id', id).order('seat_number'),
  ])

  if (!flight) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <p className="text-slate-500">Flight not found.</p>
        <Link href="/search" className="btn-primary mt-4 inline-flex">Back to Search</Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link href="/flights/results" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-brand-600 transition-colors mb-6">
        <ArrowLeft className="w-4 h-4" />
        Back to Results
      </Link>

      {/* Flight summary */}
      <div className="card p-4 mb-6 flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center flex-shrink-0">
            <Plane className="w-5 h-5 text-brand-600" />
          </div>
          <div className="min-w-0">
            <div className="font-display font-bold text-slate-900">
              {flight.origin} → {flight.destination}
            </div>
            <div className="text-sm text-slate-500">
              {formatDate(flight.departs_at)} · {formatTime(flight.departs_at)} – {formatTime(flight.arrives_at)} · {flightDuration(flight.departs_at, flight.arrives_at)}
            </div>
          </div>
        </div>
        <div className="text-right flex-shrink-0">
          <span className="text-xs font-bold text-brand-600 bg-brand-50 px-2 py-1 rounded">{flight.flight_no}</span>
          <div className="text-xs text-slate-400 mt-1 capitalize">{seatClass} Class</div>
        </div>
      </div>

      <SeatMapClient
        flight={flight as Flight}
        seats={(seats || []) as Seat[]}
        preferredClass={seatClass}
        passengers={passengers}
      />
    </div>
  )
}
