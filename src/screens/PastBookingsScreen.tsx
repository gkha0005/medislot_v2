import { useMemo } from 'react'
import { FlatList } from 'react-native'
import { EmptyState } from '../components/EmptyState'
import { BookingCard } from '../components/BookingCard'
import { useAppSelector } from '../store/hooks'
import { selectAllBookings } from '../store/bookingsSlice'
import type { Booking } from '../types'
import { colors } from '../theme/colors'
import { toUtcMs } from '../utils/dateHelpers'

export function PastBookingsScreen() {
  const bookings = useAppSelector(selectAllBookings)

  const pastBookings = useMemo(() => {
    const now = Date.now()
    return [...bookings]
      .filter((b) => toUtcMs(b.date, b.endTime, b.timezone) <= now)
      .sort((a, b) => toUtcMs(b.date, b.startTime, b.timezone) - toUtcMs(a.date, a.startTime, a.timezone))
  }, [bookings])

  return (
    <FlatList<Booking>
      data={pastBookings}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <BookingCard booking={item} />}
      contentContainerStyle={
        pastBookings.length === 0
          ? { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }
          : { padding: 16, paddingBottom: 32 }
      }
      style={{ flex: 1, backgroundColor: colors.surface }}
      ListEmptyComponent={
        <EmptyState
          message="No past appointments"
          subMessage="Completed appointments will appear here"
        />
      }
    />
  )
}
