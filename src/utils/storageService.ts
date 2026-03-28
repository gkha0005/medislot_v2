import AsyncStorage from '@react-native-async-storage/async-storage'
import type { Booking } from '../types'

const BOOKINGS_KEY = 'MEDISLOT_BOOKINGS'

export async function loadBookingsFromStorage(): Promise<Booking[]> {
  const raw = await AsyncStorage.getItem(BOOKINGS_KEY)
  return raw ? (JSON.parse(raw) as Booking[]) : []
}

export async function saveBookingToStorage(booking: Booking): Promise<void> {
  const existing = await loadBookingsFromStorage()
  await AsyncStorage.setItem(BOOKINGS_KEY, JSON.stringify([...existing, booking]))
}

export async function removeBookingFromStorage(bookingId: string): Promise<void> {
  const existing = await loadBookingsFromStorage()
  await AsyncStorage.setItem(
    BOOKINGS_KEY,
    JSON.stringify(existing.filter((b) => b.id !== bookingId))
  )
}
