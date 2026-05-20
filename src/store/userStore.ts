import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { Booking } from '@/types'
import type { Session } from '@supabase/supabase-js'

interface UserStore {
  session: Session | null
  cachedBookings: Booking[]

  setSession: (s: Session | null) => void
  setCachedBookings: (bookings: Booking[]) => void
  reset: () => void
}

export const useUserStore = create<UserStore>()(
  persist(
    (set) => ({
      session: null,
      cachedBookings: [],

      setSession: (s) => set({ session: s }),
      setCachedBookings: (bookings) => set({ cachedBookings: bookings }),
      reset: () => set({ session: null, cachedBookings: [] }),
    }),
    {
      name: 'user-store',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        // Only persist the session token, not full bookings
        session: state.session
          ? { access_token: state.session.access_token, refresh_token: state.session.refresh_token }
          : null,
      }),
    }
  )
)
