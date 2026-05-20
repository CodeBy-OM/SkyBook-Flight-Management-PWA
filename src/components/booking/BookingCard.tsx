'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plane, Calendar, RefreshCw, X, ChevronDown, ChevronUp } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { formatDateTime, formatTime, cn } from '@/lib/utils'
import type { Booking, Flight, Seat, Passenger } from '@/types'

interface Props {
  booking: Booking & { flights: Flight; seats: Seat; passengers: Passenger[] }
}

export function BookingCard({ booking }: Props) {
  const [expanded, setExpanded] = useState(false)
  const [showCancelDialog, setShowCancelDialog] = useState(false)
  const [showRescheduleModal, setShowRescheduleModal] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [altFlights, setAltFlights] = useState<Flight[]>([])
  const router = useRouter()

  const flight = booking.flights
  const seat = booking.seats
  const passenger = booking.passengers?.[0]

  const statusClass = {
    confirmed: 'badge-confirmed',
    rescheduled: 'badge-rescheduled',
    cancelled: 'badge-cancelled',
  }[booking.status] || 'badge-confirmed'

  async function handleCancel() {
    setLoading(true)
    setError('')
    const supabase = createClient()
    const { error } = await supabase.rpc('cancel_booking', { p_booking_id: booking.id })
    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      setShowCancelDialog(false)
      router.refresh()
    }
  }

  async function openReschedule() {
    setShowRescheduleModal(true)
    const supabase = createClient()
    const { data } = await supabase
      .from('flights')
      .select('*')
      .eq('origin', flight.origin)
      .eq('destination', flight.destination)
      .neq('id', flight.id)
      .neq('status', 'cancelled')
      .order('departs_at')
    setAltFlights((data || []) as Flight[])
  }

  async function handleReschedule(newFlight: Flight) {
    setLoading(true)
    setError('')
    const supabase = createClient()
    const feeDiff = Math.max(0, newFlight.base_price - flight.base_price)
    const { error } = await supabase.from('reschedules').insert({
      booking_id: booking.id,
      old_flight_id: flight.id,
      new_flight_id: newFlight.id,
      fee_charged: feeDiff,
    })
    if (!error) {
      await supabase.from('bookings').update({
        flight_id: newFlight.id,
        status: 'rescheduled',
        total_price: booking.total_price + feeDiff,
      }).eq('id', booking.id)
    }
    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      setShowRescheduleModal(false)
      router.refresh()
    }
  }

  const isCancellable = booking.status !== 'cancelled'
  const isReschedulable = booking.status === 'confirmed'

  return (
    <div className="card overflow-hidden">
      {/* Main row */}
      <div className="p-5">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center flex-shrink-0">
            <Plane className="w-5 h-5 text-brand-600" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-display font-bold text-slate-900">
                {flight?.origin} → {flight?.destination}
              </span>
              <span className={cn('badge', statusClass)}>{booking.status}</span>
            </div>
            <div className="text-sm text-slate-500 mt-1">
              {flight && formatDateTime(flight.departs_at)} · Seat {seat?.seat_number} ({seat?.class})
            </div>
            <div className="text-xs text-slate-400 mt-0.5">
              PNR: <span className="font-mono font-bold text-slate-600 tracking-wider">{booking.pnr_code}</span>
            </div>
          </div>

          <div className="text-right flex-shrink-0">
            <div className="font-bold text-slate-900">₹{booking.total_price?.toLocaleString()}</div>
            <button
              onClick={() => setExpanded(!expanded)}
              className="text-xs text-slate-400 hover:text-brand-600 flex items-center gap-0.5 mt-1 ml-auto"
            >
              Details {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>
        </div>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="border-t border-slate-100 px-5 py-4 bg-slate-50">
          {error && (
            <div className="mb-3 p-2 rounded-lg bg-red-50 border border-red-200 text-red-600 text-xs">{error}</div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm mb-4">
            <div><span className="label">Passenger</span><div className="font-medium text-slate-900">{passenger?.full_name || '—'}</div></div>
            <div><span className="label">Nationality</span><div className="font-medium text-slate-900">{passenger?.nationality || '—'}</div></div>
            <div><span className="label">Flight</span><div className="font-medium text-slate-900">{flight?.flight_no}</div></div>
            <div><span className="label">Arrives</span><div className="font-medium text-slate-900">{flight && formatTime(flight.arrives_at)}</div></div>
            <div><span className="label">Aircraft</span><div className="font-medium text-slate-900">{flight?.aircraft_type}</div></div>
            <div><span className="label">Booked</span><div className="font-medium text-slate-900">{formatDateTime(booking.booked_at)}</div></div>
          </div>

          {booking.status !== 'cancelled' && (
            <div className="flex gap-2 flex-wrap">
              {isReschedulable && (
                <button onClick={openReschedule} className="btn-secondary !py-1.5 !px-3 text-xs flex items-center gap-1.5">
                  <RefreshCw className="w-3.5 h-3.5" />
                  Reschedule
                </button>
              )}
              {isCancellable && (
                <button onClick={() => setShowCancelDialog(true)} className="text-xs text-red-600 hover:bg-red-50 border border-red-200 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5">
                  <X className="w-3.5 h-3.5" />
                  Cancel Booking
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Cancel dialog */}
      {showCancelDialog && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="font-display font-bold text-lg text-slate-900 mb-2">Cancel Booking?</h3>
            <p className="text-slate-500 text-sm mb-1">
              PNR: <span className="font-mono font-bold">{booking.pnr_code}</span>
            </p>
            <p className="text-slate-500 text-sm mb-4">
              This action cannot be undone. Note: cancellations within 2 hours of departure are not allowed.
            </p>
            {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
            <div className="flex gap-3">
              <button onClick={() => { setShowCancelDialog(false); setError('') }} className="btn-secondary flex-1">
                Keep Booking
              </button>
              <button onClick={handleCancel} disabled={loading} className="btn-danger flex-1">
                {loading ? 'Cancelling…' : 'Yes, Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reschedule modal */}
      {showRescheduleModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-2xl max-h-[80vh] overflow-y-auto">
            <h3 className="font-display font-bold text-lg text-slate-900 mb-4">Choose New Flight</h3>
            <p className="text-sm text-slate-500 mb-4">
              Route: {flight?.origin} → {flight?.destination}
            </p>
            {altFlights.length === 0 ? (
              <p className="text-slate-400 text-sm">No alternative flights available on this route.</p>
            ) : (
              <div className="space-y-3">
                {altFlights.map(f => {
                  const feeDiff = Math.max(0, f.base_price - flight.base_price)
                  return (
                    <div key={f.id} className="border border-slate-200 rounded-xl p-4 hover:border-brand-300 hover:bg-brand-50 transition-all">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-bold text-slate-900">{f.flight_no}</div>
                          <div className="text-sm text-slate-500">{formatDateTime(f.departs_at)}</div>
                          <div className="text-sm font-medium text-slate-700">₹{f.base_price.toLocaleString()}</div>
                        </div>
                        <div className="text-right">
                          {feeDiff > 0 && <div className="text-xs text-amber-600 mb-1">+₹{feeDiff.toLocaleString()} fee</div>}
                          <button
                            onClick={() => handleReschedule(f)}
                            disabled={loading}
                            className="btn-primary !py-1.5 !px-3 text-xs"
                          >
                            Select
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
            <button onClick={() => setShowRescheduleModal(false)} className="btn-secondary w-full mt-4 text-sm">
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
