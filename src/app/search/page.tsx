'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Plane, ArrowLeftRight, Calendar, Users, Search } from 'lucide-react'
import { useFlightStore } from '@/store/flightStore'
import { AIRPORTS, AIRPORT_CODES } from '@/lib/utils'
import type { SeatClass, SearchQuery } from '@/types'

export default function SearchPage() {
  const router = useRouter()
  const params = useSearchParams()
  const { searchQuery, setSearchQuery, setCurrentStep } = useFlightStore()

  const [origin, setOrigin] = useState(params.get('origin') || searchQuery?.origin || '')
  const [destination, setDestination] = useState(params.get('destination') || searchQuery?.destination || '')
  const [date, setDate] = useState(searchQuery?.date || new Date().toISOString().split('T')[0])
  const [passengers, setPassengers] = useState(searchQuery?.passengers || 1)
  const [seatClass, setSeatClass] = useState<SeatClass>(searchQuery?.class || 'economy')
  const [error, setError] = useState('')

  function swap() {
    setOrigin(destination)
    setDestination(origin)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (origin === destination) { setError('Origin and destination cannot be the same'); return }
    setError('')
    const q: SearchQuery = { origin, destination, date, passengers, class: seatClass }
    setSearchQuery(q)
    setCurrentStep('results')
    router.push(`/flights/results?origin=${origin}&destination=${destination}&date=${date}&passengers=${passengers}&class=${seatClass}`)
  }

  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-brand-950 via-brand-800 to-brand-600 flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-2xl">
        <div className="text-center text-white mb-10">
          <h1 className="text-4xl md:text-5xl font-display font-bold mb-3">Find Your Flight</h1>
          <p className="text-brand-200 text-lg">Search across 8 routes and 4 destinations</p>
        </div>

        <div className="card p-6 md:p-8 shadow-2xl">
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Origin + Destination */}
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <label className="label">From</label>
                <div className="relative">
                  <Plane className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 rotate-0" />
                  <select value={origin} onChange={e => setOrigin(e.target.value)} className="input pl-10" required>
                    <option value="">Select origin</option>
                    {AIRPORT_CODES.map(code => (
                      <option key={code} value={code}>{code} — {AIRPORTS[code].split(',')[0]}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={swap}
                className="mb-0.5 flex-shrink-0 w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center hover:bg-brand-50 hover:border-brand-200 transition-colors"
                aria-label="Swap airports"
              >
                <ArrowLeftRight className="w-4 h-4 text-slate-500" />
              </button>

              <div className="flex-1">
                <label className="label">To</label>
                <div className="relative">
                  <Plane className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 rotate-90" />
                  <select value={destination} onChange={e => setDestination(e.target.value)} className="input pl-10" required>
                    <option value="">Select destination</option>
                    {AIRPORT_CODES.map(code => (
                      <option key={code} value={code}>{code} — {AIRPORTS[code].split(',')[0]}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Date + Passengers + Class */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="label">Departure Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="date"
                    value={date}
                    min={today}
                    onChange={e => setDate(e.target.value)}
                    className="input pl-10"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="label">Passengers</label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <select value={passengers} onChange={e => setPassengers(Number(e.target.value))} className="input pl-10">
                    {[1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n} Passenger{n > 1 ? 's' : ''}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="label">Class</label>
                <select value={seatClass} onChange={e => setSeatClass(e.target.value as SeatClass)} className="input">
                  <option value="economy">Economy</option>
                  <option value="business">Business</option>
                  <option value="first">First Class</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2 text-base py-4">
              <Search className="w-5 h-5" />
              Search Flights
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
