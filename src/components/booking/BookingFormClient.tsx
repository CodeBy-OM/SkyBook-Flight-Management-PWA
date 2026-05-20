'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useFlightStore } from '@/store/flightStore'
import { generatePNR } from '@/lib/utils'
import type { Flight, Seat } from '@/types'

interface Props {
  flight: Flight
  seat: Seat
  userId: string
  totalPrice: number
}

interface PassengerForm {
  full_name: string
  passport_no: string
  nationality: string
  dob: string
}

export function BookingFormClient({ flight, seat, userId, totalPrice }: Props) {
  const router = useRouter()
  const { setCurrentStep, reset } = useFlightStore()

  const [form, setForm] = useState<PassengerForm>({
    full_name: '',
    passport_no: '',
    nationality: '',
    dob: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const supabase = createClient()
    const pnrCode = generatePNR()

    // Call the seat-lock RPC to prevent double-booking
    const { data: lockData, error: lockError } = await supabase.rpc('reserve_seat', {
      p_seat_id: seat.id,
      p_flight_id: flight.id,
      p_user_id: userId,
      p_total_price: totalPrice,
      p_pnr_code: pnrCode,
    })

    if (lockError || !lockData) {
      setError(lockError?.message || 'Seat is no longer available. Please select another seat.')
      setLoading(false)
      return
    }

    const bookingId = lockData as string

    // Insert passenger record
    const { error: paxError } = await supabase.from('passengers').insert({
      booking_id: bookingId,
      full_name: form.full_name,
      passport_no: form.passport_no,
      nationality: form.nationality,
      dob: form.dob,
    })

    if (paxError) {
      setError(paxError.message)
      setLoading(false)
      return
    }

    setCurrentStep('confirmation')
    router.push(`/flights/${flight.id}/confirmation?booking=${bookingId}&pnr=${pnrCode}`)
  }

  return (
    <div className="card p-6">
      {error && (
        <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="label">Full Name (as on passport)</label>
          <input
            name="full_name"
            value={form.full_name}
            onChange={handleChange}
            placeholder="John Doe"
            className="input"
            required
          />
        </div>

        <div>
          <label className="label">Passport Number</label>
          <input
            name="passport_no"
            value={form.passport_no}
            onChange={handleChange}
            placeholder="A1234567"
            className="input uppercase"
            required
            maxLength={20}
          />
          <p className="text-xs text-slate-400 mt-1">This field is not stored in your browser for security</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Nationality</label>
            <input
              name="nationality"
              value={form.nationality}
              onChange={handleChange}
              placeholder="Indian"
              className="input"
              required
            />
          </div>
          <div>
            <label className="label">Date of Birth</label>
            <input
              type="date"
              name="dob"
              value={form.dob}
              onChange={handleChange}
              className="input"
              required
              max={new Date().toISOString().split('T')[0]}
            />
          </div>
        </div>

        {/* Price summary */}
        <div className="p-4 bg-slate-50 rounded-xl space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Base fare</span>
            <span>₹{flight.base_price.toLocaleString()}</span>
          </div>
          {seat.extra_fee > 0 && (
            <div className="flex justify-between">
              <span className="text-slate-500">Seat upgrade ({seat.class})</span>
              <span>+₹{seat.extra_fee.toLocaleString()}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-base pt-2 border-t border-slate-200">
            <span>Total Payable</span>
            <span className="text-brand-700">₹{totalPrice.toLocaleString()}</span>
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full text-base py-4">
          {loading ? 'Processing…' : `Confirm Booking · ₹${totalPrice.toLocaleString()}`}
        </button>
      </form>
    </div>
  )
}
