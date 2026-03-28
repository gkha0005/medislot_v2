import { configureStore } from '@reduxjs/toolkit'
import bookingsReducer, {
  loadBookings,
  addBooking,
  cancelBooking,
  selectIsSlotBooked,
} from '../../src/store/bookingsSlice'
import type { Booking } from '../../src/types'
import * as storageService from '../../src/utils/storageService'

jest.mock('../../src/utils/storageService')

const mockedLoad = storageService.loadBookingsFromStorage as jest.Mock
const mockedSave = storageService.saveBookingToStorage as jest.Mock
const mockedRemove = storageService.removeBookingFromStorage as jest.Mock

function freshStore() {
  return configureStore({ reducer: { bookings: bookingsReducer } })
}

function makeBooking(id: string, overrides?: Partial<Booking>): Booking {
  return {
    id,
    doctorId: 'dr-test',
    doctorName: 'Dr Test',
    date: '2026-03-27',
    startTime: '09:00',
    endTime: '09:30',
    timezone: 'Australia/Sydney',
    bookedAt: '2026-03-27T09:00:00.000Z',
    ...overrides,
  }
}

beforeEach(() => {
  jest.clearAllMocks()
  mockedLoad.mockResolvedValue([])
  mockedSave.mockResolvedValue(undefined)
  mockedRemove.mockResolvedValue(undefined)
})

it('loadBookings populates state and sets hydrated=true', async () => {
  mockedLoad.mockResolvedValue([makeBooking('b1')])
  const store = freshStore()
  await store.dispatch(loadBookings())
  expect(store.getState().bookings.bookings).toHaveLength(1)
  expect(store.getState().bookings.hydrated).toBe(true)
})

it('cancelBooking removes the booking optimistically before the async completes', async () => {
  mockedLoad.mockResolvedValue([makeBooking('b1')])
  const store = freshStore()
  await store.dispatch(loadBookings())

  const promise = store.dispatch(cancelBooking('b1'))
  // Still pending — but booking is already gone (optimistic update on the pending action)
  expect(store.getState().bookings.bookings).toHaveLength(0)
  await promise
})

it('selectIsSlotBooked matches on the composite doctorId + date + startTime key', async () => {
  const store = freshStore()
  await store.dispatch(
    addBooking(makeBooking('b1', { doctorId: 'dr-a', date: '2026-03-27', startTime: '09:00' }))
  )
  expect(selectIsSlotBooked(store.getState(), 'dr-a', '2026-03-27', '09:00')).toBe(true)
  expect(selectIsSlotBooked(store.getState(), 'dr-b', '2026-03-27', '09:00')).toBe(false) // different doctor
  expect(selectIsSlotBooked(store.getState(), 'dr-a', '2026-03-28', '09:00')).toBe(false) // different date
})
