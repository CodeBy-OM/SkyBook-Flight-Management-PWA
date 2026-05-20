import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { SearchQuery, Flight, Seat, BookingStep } from '@/types'

interface PassengerFormData {
  full_name: string
  nationality: string
  dob: string
  // passport_no excluded from persist via partialize
}

interface PassengerFormDataWithPassport extends PassengerFormData {
  passport_no: string
}

interface FlightStore {
  searchQuery: SearchQuery | null
  selectedFlight: Flight | null
  selectedSeat: Seat | null
  currentStep: BookingStep['step']
  passengerData: PassengerFormDataWithPassport | null
  optimisticSeatId: string | null

  setSearchQuery: (q: SearchQuery) => void
  setSelectedFlight: (f: Flight | null) => void
  setSelectedSeat: (s: Seat | null) => void
  setOptimisticSeat: (id: string | null) => void
  setCurrentStep: (step: BookingStep['step']) => void
  setPassengerData: (data: PassengerFormDataWithPassport) => void
  reset: () => void
}

export const useFlightStore = create<FlightStore>()(
  persist(
    (set) => ({
      searchQuery: null,
      selectedFlight: null,
      selectedSeat: null,
      currentStep: 'search',
      passengerData: null,
      optimisticSeatId: null,

      setSearchQuery: (q) => set({ searchQuery: q }),
      setSelectedFlight: (f) => set({ selectedFlight: f }),
      setSelectedSeat: (s) => set({ selectedSeat: s }),
      setOptimisticSeat: (id) => set({ optimisticSeatId: id }),
      setCurrentStep: (step) => set({ currentStep: step }),
      setPassengerData: (data) => set({ passengerData: data }),
      reset: () =>
        set({
          searchQuery: null,
          selectedFlight: null,
          selectedSeat: null,
          currentStep: 'search',
          passengerData: null,
          optimisticSeatId: null,
        }),
    }),
    {
      name: 'flight-store',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        searchQuery: state.searchQuery,
        selectedFlight: state.selectedFlight,
        selectedSeat: state.selectedSeat,
        currentStep: state.currentStep,
        // Exclude passengerData entirely (contains passport_no)
      }),
    }
  )
)
