import { createClient } from '@/lib/supabase/server'
import { formatDateTime, flightDuration } from '@/lib/utils'
import Link from 'next/link'
import { CheckCircle, Plane, Download } from 'lucide-react'
import type { Booking, Flight, Seat, Passenger } from '@/types'

interface Props {
  params: { id: string }
  searchParams: { booking?: string; pnr?: string }
}

export default async function ConfirmationPage({ searchParams }: Props) {
  const { booking: bookingId, pnr } = searchParams

  if (!bookingId) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <p className="text-slate-500">Booking not found.</p>
        <Link href="/bookings" className="btn-primary mt-4 inline-flex">My Bookings</Link>
      </div>
    )
  }

  const supabase = createClient()
  const { data: booking } = await supabase
    .from('bookings')
    .select('*, flights(*), seats(*), passengers(*)')
    .eq('id', bookingId)
    .single()

  if (!booking) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <p className="text-slate-500">Booking not found.</p>
      </div>
    )
  }

  const flight = booking.flights as unknown as Flight
  const seat = booking.seats as unknown as Seat
  const passenger = (booking.passengers as unknown as Passenger[])?.[0]

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      {/* Success header */}
      <div className="text-center mb-8">
        <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-10 h-10 text-emerald-600" />
        </div>
        <h1 className="text-3xl font-display font-bold text-slate-900">Booking Confirmed!</h1>
        <p className="text-slate-500 mt-2">Your ticket has been issued successfully</p>
      </div>

      {/* PNR Card */}
      <div className="card overflow-hidden mb-6">
        {/* Blue header */}
        <div className="bg-gradient-to-r from-brand-700 to-brand-600 p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Plane className="w-5 h-5" />
              <span className="font-semibold">{flight?.flight_no}</span>
            </div>
            <span className="text-brand-200 text-sm capitalize">{seat?.class} Class</span>
          </div>
          <div className="flex items-center gap-6">
            <div>
              <div className="text-4xl font-display font-bold">{flight?.origin}</div>
              <div className="text-brand-200 text-sm mt-1">
                {flight && new Date(flight.departs_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
            <div className="flex-1 flex flex-col items-center">
              <div className="w-full flex items-center">
                <div className="flex-1 border-t border-white/30 border-dashed"></div>
                <Plane className="w-4 h-4 mx-2 text-white/60" />
                <div className="flex-1 border-t border-white/30 border-dashed"></div>
              </div>
              <span className="text-xs text-brand-200 mt-1">
                {flight && flightDuration(flight.departs_at, flight.arrives_at)}
              </span>
            </div>
            <div className="text-right">
              <div className="text-4xl font-display font-bold">{flight?.destination}</div>
              <div className="text-brand-200 text-sm mt-1">
                {flight && new Date(flight.arrives_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="p-6 grid grid-cols-2 gap-4 text-sm">
          <div>
            <div className="label">PNR Code</div>
            <div className="text-xl font-display font-bold text-slate-900 tracking-widest">
              {booking.pnr_code || pnr}
            </div>
          </div>
          <div>
            <div className="label">Seat</div>
            <div className="font-bold text-slate-900">{seat?.seat_number}</div>
          </div>
          <div>
            <div className="label">Passenger</div>
            <div className="font-semibold text-slate-900">{passenger?.full_name || '—'}</div>
          </div>
          <div>
            <div className="label">Total Paid</div>
            <div className="font-bold text-slate-900">₹{booking.total_price?.toLocaleString()}</div>
          </div>
          <div>
            <div className="label">Date</div>
            <div className="text-slate-700">{flight && formatDateTime(flight.departs_at)}</div>
          </div>
          <div>
            <div className="label">Status</div>
            <span className="badge-confirmed">Confirmed</span>
          </div>
        </div>

        {/* Dashed separator */}
        <div className="px-6 relative">
          <div className="border-t-2 border-dashed border-slate-200 -mx-6"></div>
          <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#f8faff] border border-slate-100"></div>
          <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#f8faff] border border-slate-100"></div>
        </div>

        <div className="p-4 text-center">
          <p className="text-xs text-slate-400">Show this PNR at check-in · Booked on {formatDateTime(booking.booked_at)}</p>
        </div>
      </div>

      <div className="flex gap-3">
        <Link href="/bookings" className="btn-secondary flex-1 text-center">
          My Bookings
        </Link>
        <Link href="/search" className="btn-primary flex-1 text-center">
          Book Another
        </Link>
      </div>
    </div>
  )
}
