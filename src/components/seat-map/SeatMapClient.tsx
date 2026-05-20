'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useFlightStore } from '@/store/flightStore'
import { cn } from '@/lib/utils'
import type { Flight, Seat, SeatClass } from '@/types'

interface Props {
  flight: Flight
  seats: Seat[]
  preferredClass: SeatClass
  passengers: number
}

const CLASS_ORDER: SeatClass[] = ['first', 'business', 'economy']
const CLASS_COLORS: Record<SeatClass, { bg: string; text: string; label: string }> = {
  first:    { bg: 'bg-purple-100', text: 'text-purple-700', label: 'First Class' },
  business: { bg: 'bg-amber-100',  text: 'text-amber-700',  label: 'Business' },
  economy:  { bg: 'bg-slate-100',  text: 'text-slate-600',  label: 'Economy' },
}

export function SeatMapClient({ flight, seats: initialSeats, preferredClass, passengers }: Props) {
  const [seats, setSeats] = useState<Seat[]>(initialSeats)
  const [selected, setSelected] = useState<string | null>(null)
  const router = useRouter()
  const { setSelectedSeat, setOptimisticSeat } = useFlightStore()

  // Realtime subscription
  useEffect(() => {
    const supabase = createClient()
    const channel = supabase
      .channel(`seats:${flight.id}`)
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'seats',
        filter: `flight_id=eq.${flight.id}`,
      }, (payload) => {
        setSeats(prev => prev.map(s => s.id === payload.new.id ? { ...s, ...payload.new } : s))
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [flight.id])

  function handleSeatClick(seat: Seat) {
    if (!seat.is_available) return
    if (selected === seat.id) {
      setSelected(null)
      setOptimisticSeat(null)
    } else {
      setSelected(seat.id)
      setOptimisticSeat(seat.id)
      setSelectedSeat(seat)
    }
  }

  function handleContinue() {
    if (!selected) return
    router.push(`/flights/${flight.id}/booking?seat=${selected}&passengers=${passengers}`)
  }

  // Group seats by class then by row
  const seatsByClass: Record<SeatClass, Seat[]> = { first: [], business: [], economy: [] }
  for (const seat of seats) {
    seatsByClass[seat.class as SeatClass]?.push(seat)
  }

  function groupByRow(seatList: Seat[]) {
    const rows: Record<string, Seat[]> = {}
    for (const s of seatList) {
      const row = s.seat_number.replace(/[A-Z]/g, '')
      if (!rows[row]) rows[row] = []
      rows[row].push(s)
    }
    return rows
  }

  const selectedSeatObj = seats.find(s => s.id === selected)

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* Seat map */}
      <div className="flex-1">
        <div className="card p-4 md:p-6">
          <h2 className="font-display font-bold text-lg text-slate-900 mb-4">Select Your Seat</h2>

          {/* Legend */}
          <div className="flex flex-wrap gap-3 mb-6 text-xs">
            {[
              { color: 'bg-slate-100 border border-slate-200', label: 'Available' },
              { color: 'bg-brand-600', label: 'Selected' },
              { color: 'bg-slate-300', label: 'Occupied' },
              { color: 'bg-amber-100 border border-amber-200', label: 'Business' },
              { color: 'bg-purple-100 border border-purple-200', label: 'First' },
            ].map(({ color, label }) => (
              <div key={label} className="flex items-center gap-1.5">
                <div className={cn('w-4 h-4 rounded', color)} />
                <span className="text-slate-500">{label}</span>
              </div>
            ))}
          </div>

          {/* Plane nose indicator */}
          <div className="flex justify-center mb-4">
            <div className="flex flex-col items-center gap-1 text-slate-400">
              <div className="text-xs font-semibold">✈ FRONT</div>
              <div className="w-px h-4 bg-slate-200"></div>
            </div>
          </div>

          {/* Seat grid — scrollable */}
          <div className="overflow-x-auto overflow-y-auto max-h-[520px] pb-2">
            <div className="min-w-[280px] space-y-6">
              {CLASS_ORDER.map(cls => {
                const classSeatRows = groupByRow(seatsByClass[cls])
                const rowNums = Object.keys(classSeatRows).sort((a, b) => Number(a) - Number(b))
                if (rowNums.length === 0) return null

                return (
                  <div key={cls}>
                    <div className={cn('inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold mb-3', CLASS_COLORS[cls].bg, CLASS_COLORS[cls].text)}>
                      {CLASS_COLORS[cls].label}
                    </div>
                    <div className="space-y-1.5">
                      {rowNums.map(row => {
                        const rowSeats = classSeatRows[row].sort((a, b) => a.seat_number.localeCompare(b.seat_number))
                        const cols = rowSeats.map(s => s.seat_number.replace(/\d/g, ''))
                        const hasAisle = cols.includes('C') && cols.includes('D')

                        return (
                          <div key={row} className="flex items-center gap-1">
                            <span className="text-xs text-slate-400 w-5 text-right flex-shrink-0">{row}</span>
                            <div className="flex gap-1 flex-wrap">
                              {rowSeats.map((seat, idx) => {
                                const col = seat.seat_number.replace(/\d/g, '')
                                const isAisleGap = hasAisle && (col === 'D') && idx > 0

                                let seatClass = ''
                                if (!seat.is_available) {
                                  seatClass = 'seat-occupied'
                                } else if (seat.id === selected) {
                                  seatClass = 'seat-selected'
                                } else if (cls === 'business') {
                                  seatClass = 'seat-business'
                                } else if (cls === 'first') {
                                  seatClass = 'seat-first'
                                } else {
                                  seatClass = 'seat-available'
                                }

                                return (
                                  <div key={seat.id} className={cn('flex items-center', isAisleGap && 'ml-3')}>
                                    <button
                                      onClick={() => handleSeatClick(seat)}
                                      disabled={!seat.is_available}
                                      title={`${seat.seat_number} · ${cls}${seat.extra_fee > 0 ? ` · +₹${seat.extra_fee}` : ''}`}
                                      className={cn('seat', seatClass)}
                                    >
                                      {col}
                                    </button>
                                  </div>
                                )
                              })}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Summary panel */}
      <div className="lg:w-64 flex-shrink-0">
        <div className="card p-5 sticky top-20">
          <h3 className="font-display font-bold text-slate-900 mb-4">Your Selection</h3>

          {selectedSeatObj ? (
            <div className="space-y-3 mb-5">
              <div className="p-3 bg-brand-50 rounded-xl border border-brand-100">
                <div className="text-2xl font-display font-bold text-brand-700">{selectedSeatObj.seat_number}</div>
                <div className="text-xs text-brand-500 capitalize mt-0.5">{selectedSeatObj.class} Class</div>
              </div>
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Base price</span>
                  <span className="font-medium">₹{flight.base_price.toLocaleString()}</span>
                </div>
                {selectedSeatObj.extra_fee > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Seat upgrade</span>
                    <span className="font-medium">+₹{selectedSeatObj.extra_fee.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-slate-100">
                  <span className="font-semibold text-slate-700">Total</span>
                  <span className="font-bold text-slate-900">₹{(flight.base_price + selectedSeatObj.extra_fee).toLocaleString()}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 bg-slate-50 rounded-xl text-center mb-5">
              <p className="text-sm text-slate-400">Tap a seat to select it</p>
            </div>
          )}

          <button
            onClick={handleContinue}
            disabled={!selected}
            className="btn-primary w-full disabled:opacity-40"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  )
}
