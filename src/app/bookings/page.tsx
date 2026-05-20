import { createClient } from '@/lib/supabase/server'
import { BookingCard } from '@/components/booking/BookingCard'
import Link from 'next/link'
import { Plane } from 'lucide-react'
import type { Booking } from '@/types'

export default async function BookingsPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <p className="text-slate-500">Please sign in to view bookings.</p>
        <Link href="/auth/login" className="btn-primary mt-4 inline-flex">Sign In</Link>
      </div>
    )
  }

  const { data: bookings } = await supabase
    .from('bookings')
    .select('*, flights(*), seats(*), passengers(*)')
    .eq('user_id', user.id)
    .order('booked_at', { ascending: false })

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900">My Bookings</h1>
          <p className="text-slate-500 text-sm mt-1">{bookings?.length || 0} booking{bookings?.length !== 1 ? 's' : ''}</p>
        </div>
        <Link href="/search" className="btn-primary !py-2 !px-4 text-sm">
          + New Booking
        </Link>
      </div>

      {!bookings || bookings.length === 0 ? (
        <div className="card p-12 text-center">
          <Plane className="w-12 h-12 text-slate-200 mx-auto mb-4" />
          <h2 className="text-lg font-display font-bold text-slate-700 mb-2">No bookings yet</h2>
          <p className="text-slate-500 text-sm mb-6">Search for flights and make your first booking!</p>
          <Link href="/search" className="btn-primary inline-flex">Search Flights</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <BookingCard key={booking.id} booking={booking as unknown as Booking} />
          ))}
        </div>
      )}
    </div>
  )
}
