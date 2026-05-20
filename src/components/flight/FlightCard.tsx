'use client'

import Link from 'next/link'
import { Plane, Clock, ChevronRight } from 'lucide-react'
import { formatTime, formatDate, flightDuration, cn } from '@/lib/utils'
import { useFlightStore } from '@/store/flightStore'
import type { Flight, SeatClass } from '@/types'

interface Props {
  flight: Flight
  seatClass: SeatClass
  passengers: number
}

const statusColors: Record<string, string> = {
  scheduled: 'badge-scheduled',
  delayed: 'badge-delayed',
  landed: 'bg-slate-100 text-slate-500',
  cancelled: 'bg-red-100 text-red-600',
}

export function FlightCard({ flight, seatClass, passengers }: Props) {
  const { setSelectedFlight, setCurrentStep } = useFlightStore()

  const extraFeeMap: Record<SeatClass, number> = { economy: 0, business: 2500, first: 5000 }
  const pricePerPax = flight.base_price + extraFeeMap[seatClass]
  const totalPrice = pricePerPax * passengers

  function handleSelect() {
    setSelectedFlight(flight)
    setCurrentStep('seat')
  }

  return (
    <div className="card p-5 hover:shadow-md transition-all hover:border-brand-100 group">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          {/* Flight number + status */}
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs font-bold text-brand-600 bg-brand-50 px-2 py-0.5 rounded">
              {flight.flight_no}
            </span>
            <span className={cn('badge', statusColors[flight.status] || 'badge-scheduled')}>
              {flight.status}
            </span>
            <span className="text-xs text-slate-400 ml-auto">{flight.aircraft_type}</span>
          </div>

          {/* Route + times */}
          <div className="flex items-center gap-4">
            <div className="text-center">
              <div className="text-2xl font-display font-bold text-slate-900">{formatTime(flight.departs_at)}</div>
              <div className="text-xs font-bold text-slate-500 mt-0.5">{flight.origin}</div>
            </div>

            <div className="flex-1 flex flex-col items-center gap-1">
              <div className="text-xs text-slate-400 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {flightDuration(flight.departs_at, flight.arrives_at)}
              </div>
              <div className="relative w-full flex items-center">
                <div className="flex-1 h-px bg-slate-200"></div>
                <Plane className="w-4 h-4 text-brand-400 mx-1 flex-shrink-0" />
                <div className="flex-1 h-px bg-slate-200"></div>
              </div>
              <div className="text-xs text-slate-400">Direct</div>
            </div>

            <div className="text-center">
              <div className="text-2xl font-display font-bold text-slate-900">{formatTime(flight.arrives_at)}</div>
              <div className="text-xs font-bold text-slate-500 mt-0.5">{flight.destination}</div>
            </div>
          </div>

          <div className="text-xs text-slate-400 mt-2">{formatDate(flight.departs_at)}</div>
        </div>

        {/* Price + CTA */}
        <div className="flex flex-col items-end gap-3 flex-shrink-0">
          <div className="text-right">
            <div className="text-2xl font-display font-bold text-slate-900">₹{pricePerPax.toLocaleString()}</div>
            <div className="text-xs text-slate-400">per person · {seatClass}</div>
            {passengers > 1 && (
              <div className="text-xs text-brand-600 font-semibold">Total: ₹{totalPrice.toLocaleString()}</div>
            )}
          </div>

          <Link
            href={`/flights/${flight.id}/seats?class=${seatClass}&passengers=${passengers}`}
            onClick={handleSelect}
            className="btn-primary !py-2 !px-4 text-sm flex items-center gap-1.5"
          >
            Select
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  )
}
