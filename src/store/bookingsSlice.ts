import { buildCreateSlice, asyncThunkCreator, type PayloadAction } from '@reduxjs/toolkit'
import {
  loadBookingsFromStorage,
  saveBookingToStorage,
  removeBookingFromStorage,
} from '../utils/storageService'
import type { Booking } from '../types'

const createAppSlice = buildCreateSlice({
  creators: { asyncThunk: asyncThunkCreator },
})

interface BookingsState {
  bookings: Booking[]
  hydrated: boolean // true after AsyncStorage has been read on startup
}

const initialState: BookingsState = {
  bookings: [],
  hydrated: false,
}

export const bookingsSlice = createAppSlice({
  name: 'bookings',
  initialState,
  reducers: (create) => ({
    loadBookings: create.asyncThunk(
      async () => await loadBookingsFromStorage(),
      {
        fulfilled: (state, action: PayloadAction<Booking[]>) => {
          state.bookings = action.payload
          state.hydrated = true
        },
        rejected: (state) => {
          state.hydrated = true
        },
      }
    ),

    addBooking: create.asyncThunk(
      async (booking: Booking) => {
        await saveBookingToStorage(booking)
        return booking
      },
      {
        fulfilled: (state, action: PayloadAction<Booking>) => {
          state.bookings.push(action.payload)
        },
      }
    ),

    cancelBooking: create.asyncThunk(
      async (bookingId: string) => {
        await removeBookingFromStorage(bookingId)
        return bookingId
      },
      {
        pending: (state, action) => {
          state.bookings = state.bookings.filter((b) => b.id !== action.meta.arg)
        },
        rejected: (_state, action) => {
          console.error('Failed to cancel booking in storage', action.error)
        },
      }
    ),
  }),

  selectors: {
    selectAllBookings: (state) => state.bookings,
    selectHydrated: (state) => state.hydrated,
    selectIsSlotBooked: (state, doctorId: string, date: string, startTime: string) =>
      state.bookings.some(
        (b) => b.doctorId === doctorId && b.date === date && b.startTime === startTime
      ),
    selectBookingsForDoctor: (state, doctorId: string) =>
      state.bookings.filter((b) => b.doctorId === doctorId),
  },
})

export const { loadBookings, addBooking, cancelBooking } = bookingsSlice.actions
export const {
  selectAllBookings,
  selectHydrated,
  selectIsSlotBooked,
  selectBookingsForDoctor,
} = bookingsSlice.selectors
export default bookingsSlice.reducer
