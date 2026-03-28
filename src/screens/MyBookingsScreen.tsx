import { useEffect, useMemo } from 'react'
import { View, FlatList, Alert, ActivityIndicator, Pressable } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { EmptyState } from '../components/EmptyState'
import { useNavigation } from '@react-navigation/native'
import type { NavigationProp } from '@react-navigation/native'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import {
  loadBookings,
  cancelBooking,
  selectAllBookings,
  selectHydrated,
} from '../store/bookingsSlice'
import { useToast } from '../context/ToastContext'
import { BookingCard } from '../components/BookingCard'
import type { Booking } from '../types'
import type { RootStackParamList } from '../types/navigation'
import { colors } from '../theme/colors'
import { toUtcMs } from '../utils/dateHelpers'

export function MyBookingsScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>()
  const dispatch = useAppDispatch()
  const { show: showToast } = useToast()
  const bookings = useAppSelector(selectAllBookings)
  const hydrated = useAppSelector(selectHydrated)

  const upcomingBookings = useMemo(() => {
    const now = Date.now()
    return [...bookings]
      .filter((b) => toUtcMs(b.date, b.endTime, b.timezone) > now)
      .sort(
        (a, b) =>
          toUtcMs(a.date, a.startTime, a.timezone) - toUtcMs(b.date, b.startTime, b.timezone)
      )
  }, [bookings])

  useEffect(() => {
    if (!hydrated) {
      dispatch(loadBookings())
    }
  }, [dispatch, hydrated])

  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable
          onPress={() => navigation.navigate('PastBookings')}
          hitSlop={12}
          style={{ paddingRight: 12 }}
        >
          <Ionicons name="time-outline" size={22} color={colors.primary} />
        </Pressable>
      ),
    })
  }, [navigation])

  function handleCancel(bookingId: string) {
    Alert.alert('Cancel Booking', 'Are you sure you want to cancel this appointment?', [
      { text: 'Keep', style: 'cancel' },
      {
        text: 'Cancel Booking',
        style: 'destructive',
        onPress: () => {
          dispatch(cancelBooking(bookingId))
          showToast('Booking cancelled')
        },
      },
    ])
  }

  if (!hydrated) {
    return (
      <View className="flex-1 items-center justify-center bg-surface">
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    )
  }

  return (
    <FlatList<Booking>
      data={upcomingBookings}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <BookingCard booking={item} onCancel={handleCancel} />}
      contentContainerStyle={
        upcomingBookings.length === 0
          ? { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }
          : { padding: 16, paddingBottom: 32 }
      }
      style={{ flex: 1, backgroundColor: colors.surface }}
      ListEmptyComponent={
        <EmptyState
          message="No bookings yet"
          subMessage="Browse doctors and book your first appointment"
          ctaLabel="Book Appointment"
          onCta={() => navigation.navigate('Tabs', { screen: 'Home' })}
        />
      }
    />
  )
}
