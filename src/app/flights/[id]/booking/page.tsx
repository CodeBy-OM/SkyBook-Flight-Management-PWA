import { createClient } from '@/lib/supabase/server'
import { BookingFormClient } from '@/components/booking/BookingFormClient'
import { formatTime, formatDate } from '@/lib/utils'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import type { Flight, Seat } from '@/types'
import { redirect } from 'next/navigation'

interface Props {
  params: { id: string }
  searchParams: { seat?: string; passengers?: string }
}

export default async function BookingPage({ params, searchParams }: Props) {
  const { id } = params
  const seatId = searchParams.seat
  const passengers = Number(searchParams.passengers || 1)

  if (!seatId) redirect(`/flights/${id}/seats`)

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(`/auth/login?redirectTo=/flights/${id}/booking?seat=${seatId}`)

  const [{ data: flight }, { data: seat }] = await Promise.all([
    supabase.from('flights').select('*').eq('id', id).single(),
    supabase.from('seats').select('*').eq('id', seatId).single(),
  ])

  if (!flight || !seat) redirect(`/flights/${id}/seats`)

  const totalPrice = (flight as Flight).base_price + (seat as Seat).extra_fee

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <Link href={`/flights/${id}/seats`} className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-brand-600 transition-colors mb-6">
        <ArrowLeft className="w-4 h-4" />
        Back to Seat Selection
      </Link>

      <h1 className="text-2xl font-display font-bold text-slate-900 mb-6">Passenger Details</h1>

      {/* Flight summary */}
      <div className="card p-4 mb-6">
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div>
            <div className="label">Flight</div>
            <div className="font-bold text-slate-900">{(flight as Flight).flight_no}</div>
            <div className="text-slate-500">{(flight as Flight).origin} → {(flight as Flight).destination}</div>
          </div>
          <div>
            <div className="label">Date & Time</div>
            <div className="font-bold text-slate-900">{formatTime((flight as Flight).departs_at)}</div>
            <div className="text-slate-500">{formatDate((flight as Flight).departs_at)}</div>
          </div>
          <div>
            <div className="label">Seat & Price</div>
            <div className="font-bold text-slate-900">{(seat as Seat).seat_number}</div>
            <div className="text-slate-500 capitalize">{(seat as Seat).class} · ₹{totalPrice.toLocaleString()}</div>
          </div>
        </div>
      </div>

      <BookingFormClient
        flight={flight as Flight}
        seat={seat as Seat}
        userId={user.id}
        totalPrice={totalPrice}
      />
    </div>
  )
}
