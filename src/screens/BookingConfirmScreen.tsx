import { useEffect, useRef, useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Alert,
  ActivityIndicator,
  Animated,
  Easing,
  PanResponder,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { CommonActions } from '@react-navigation/native'
import type { NativeStackScreenProps } from '@react-navigation/native-stack'
import * as Crypto from 'expo-crypto'

import type { RootStackParamList } from '../types/navigation'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { addBooking, selectIsSlotBooked } from '../store/bookingsSlice'
import { useToast } from '../context/ToastContext'
import {
  dayjs,
  formatLocation,
  formatSlotRange,
  toLocalTime,
  isDifferentTimezone,
  toUtcMs,
  DEVICE_LOCATION,
} from '../utils/dateHelpers'
import { getInitials, getAvatarColor } from '../utils/avatarUtils'
import { colors } from '../theme/colors'

type Props = NativeStackScreenProps<RootStackParamList, 'BookingConfirm'>

export function BookingConfirmScreen({ route, navigation }: Props) {
  const { doctorId, doctorName, doctorTimezone, date, startTime, endTime } = route.params
  const dispatch = useAppDispatch()
  const { show: showToast } = useToast()
  const [confirming, setConfirming] = useState(false)
  const { bottom: bottomInset } = useSafeAreaInsets()

  const isAlreadyBooked = useAppSelector((state) =>
    selectIsSlotBooked(state, doctorId, date, startTime)
  )

  const hasTimeConflict = useAppSelector((state) => {
    const newStartMs = toUtcMs(date, startTime, doctorTimezone)
    const newEndMs = toUtcMs(date, endTime, doctorTimezone)
    return state.bookings.bookings.some((b) => {
      if (b.doctorId === doctorId) return false
      const existingStartMs = toUtcMs(b.date, b.startTime, b.timezone)
      const existingEndMs = toUtcMs(b.date, b.endTime, b.timezone)
      return existingStartMs < newEndMs && existingEndMs > newStartMs
    })
  })

  const formattedDate = dayjs.tz(date, 'YYYY-MM-DD', doctorTimezone).format('dddd, D MMM YYYY')
  const doctorTimeRange = formatSlotRange(startTime, endTime, doctorTimezone)
  const location = formatLocation(doctorTimezone)
  const isDifferentTz = isDifferentTimezone(doctorTimezone)
  const localStartLabel = toLocalTime(date, startTime, doctorTimezone)
  const localEndLabel = toLocalTime(date, endTime, doctorTimezone)
  const localTimeRange = `${localStartLabel.replace(/ (AM|PM)$/, '')} – ${localEndLabel}`

  const translateY = useRef(new Animated.Value(600)).current

  useEffect(() => {
    Animated.timing(translateY, {
      toValue: 0,
      duration: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start()
  }, [])

  function handleDismiss() {
    Animated.timing(translateY, {
      toValue: 600,
      duration: 220,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(() => navigation.goBack())
  }

  // PanResponder on the drag handle — swipe down to dismiss
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, { dy, dx }) => dy > 6 && Math.abs(dy) > Math.abs(dx),
      onPanResponderMove: (_, { dy }) => {
        if (dy > 0) translateY.setValue(dy)
      },
      onPanResponderRelease: (_, { dy, vy }) => {
        if (dy > 120 || vy > 0.8) {
          // crossed threshold — finish sliding down
          Animated.timing(translateY, {
            toValue: 600,
            duration: 180,
            easing: Easing.in(Easing.cubic),
            useNativeDriver: true,
          }).start(() => navigation.goBack())
        } else {
          // snap back
          Animated.timing(translateY, {
            toValue: 0,
            duration: 200,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }).start()
        }
      },
    })
  ).current

  async function handleConfirm() {
    if (hasTimeConflict || isAlreadyBooked) {
      return
    }
    setConfirming(true)
    try {
      await dispatch(
        addBooking({
          id: Crypto.randomUUID(),
          doctorId,
          doctorName,
          date,
          startTime,
          endTime,
          timezone: doctorTimezone,
          bookedAt: new Date().toISOString(),
        })
      ).unwrap()
      showToast(`Appointment with ${doctorName} confirmed!`)
      Animated.timing(translateY, {
        toValue: 600,
        duration: 220,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start(() =>
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: 'Tabs', state: { routes: [{ name: 'MyBookings' }], index: 0 } }],
          })
        )
      )
    } catch {
      Alert.alert('Booking Failed', 'Unable to save your booking. Please try again.')
    } finally {
      setConfirming(false)
    }
  }

  return (
    <View className="flex-1 justify-end">
      {/* Dimmed backdrop */}
      <Pressable
        className="absolute inset-0"
        style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}
        onPress={handleDismiss}
      />

      {/* Bottom sheet */}
      <Animated.View
        className="h-4/5 bg-surface rounded-t-[20px] overflow-hidden"
        style={{ transform: [{ translateY }] }}
      >
        {/* Drag handle + header row */}
        <View className="border-b border-border" {...panResponder.panHandlers}>
          <View className="self-center w-10 h-1 rounded-sm bg-border mt-3 mb-2" />
          <View className="flex-row items-center px-4 pb-3">
            <Text className="flex-1 text-center text-base font-semibold text-text">
              Confirm Booking
            </Text>
            <Pressable onPress={handleDismiss} className="absolute right-4 p-1" hitSlop={12}>
              <Text className="text-base text-text-muted">✕</Text>
            </Pressable>
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: bottomInset + 24 }}
        >
          {/* Doctor header */}
          <View className="bg-white px-6 py-5 items-center border-b border-border">
            <View
              className="w-15 h-15 rounded-full items-center justify-center mb-2.5"
              style={{ backgroundColor: getAvatarColor(doctorId) }}
            >
              <Text className="text-white font-bold text-lg">{getInitials(doctorName)}</Text>
            </View>
            <Text className="text-[17px] font-semibold text-text text-center">{doctorName}</Text>
            <Text className="text-[13px] text-text-muted mt-0.5">{location}</Text>
          </View>

          {/* Booking summary card */}
          <View className="mx-4 mt-4 bg-white rounded-[14px] border border-border overflow-hidden">
            <View className="px-4 py-3">
              <Text className="text-[11px] font-medium text-text-muted uppercase tracking-[0.5px] mb-0.5">
                Date
              </Text>
              <Text className="text-[15px] font-semibold text-text">{formattedDate}</Text>
            </View>
            <View className="px-4 py-3 border-y border-border">
              <Text className="text-[11px] font-medium text-text-muted uppercase tracking-[0.5px] mb-0.5">
                Time ({location})
              </Text>
              <Text className="text-[15px] font-semibold text-text">{doctorTimeRange}</Text>
            </View>
            {isDifferentTz && (
              <View className="px-4 py-3 border-y border-border">
                <Text className="text-[11px] font-medium text-text-muted uppercase tracking-[0.5px] mb-0.5">
                  local time ({DEVICE_LOCATION})
                </Text>
                <Text className="text-[15px] font-semibold text-text">{localTimeRange}</Text>
              </View>
            )}
          </View>

          {/* Time conflict warning */}
          {hasTimeConflict && (
            <View className="mx-4 mt-3 bg-[#FFFBEB] border border-[#FDE68A] rounded-xl px-4 py-2.5 flex-row items-center gap-2">
              <Text className="text-base">⚠️</Text>
              <Text className="text-[13px] font-medium flex-1" style={{ color: colors.warning }}>
                You already have a booking with another doctor at this time.
              </Text>
            </View>
          )}

          {/* Already booked warning */}
          {isAlreadyBooked && (
            <View className="mx-4 mt-3 bg-[#FEF2F2] rounded-xl px-4 py-2.5">
              <Text className="text-[13px] font-medium text-error">
                This slot has already been booked.
              </Text>
            </View>
          )}

          {/* Confirm button */}
          <View className="px-4 mt-5">
            <Pressable
              onPress={handleConfirm}
              disabled={confirming || isAlreadyBooked || hasTimeConflict}
              style={({ pressed }) => ({
                paddingVertical: 15,
                backgroundColor: isAlreadyBooked || hasTimeConflict
                  ? colors.booked
                  : pressed
                    ? colors.primaryDark
                    : colors.primary,
                opacity: confirming ? 0.7 : 1,
                borderRadius: 14,
                alignItems: 'center',
              })}
            >
              {confirming ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text className="text-white text-base font-semibold">
                  {isAlreadyBooked || hasTimeConflict ? 'Slot Unavailable' : 'Confirm Booking'}
                </Text>
              )}
            </Pressable>
          </View>
        </ScrollView>
      </Animated.View>
    </View>
  )
}
