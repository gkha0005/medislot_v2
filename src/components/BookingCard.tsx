import { View, Text, Pressable } from 'react-native'
import type { Booking } from '../types'
import {
  dayjs,
  formatLocation,
  formatSlotTime,
  toLocalTime,
  isDifferentTimezone,
  DEVICE_LOCATION,
} from '../utils/dateHelpers'
import { colors } from '../theme/colors'

const AVATAR_COLORS = ['#2563EB', '#7C3AED', '#DB2777', '#059669', '#D97706', '#0891B2']

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return name.slice(0, 2).toUpperCase()
}

function getAvatarColor(id: string): string {
  const hash = id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
  return AVATAR_COLORS[hash % AVATAR_COLORS.length]
}

function formatSlotRange(startTime: string, endTime: string, tz: string): string {
  const startLabel = formatSlotTime(startTime, tz)
  const endLabel = formatSlotTime(endTime, tz)
  const startNoSuffix = startLabel.replace(/ (AM|PM)$/, '')
  return `${startNoSuffix} – ${endLabel}`
}

interface Props {
  booking: Booking
  onCancel?: (bookingId: string) => void
}

export function BookingCard({ booking, onCancel }: Props) {
  const formattedDate = dayjs
    .tz(booking.date, 'YYYY-MM-DD', booking.timezone)
    .format('ddd, D MMM YYYY')
  const timeRange = formatSlotRange(booking.startTime, booking.endTime, booking.timezone)
  const location = formatLocation(booking.timezone)
  const isDifferentTz = isDifferentTimezone(booking.timezone)
  const localStart = toLocalTime(booking.date, booking.startTime, booking.timezone)
  const localEnd = toLocalTime(booking.date, booking.endTime, booking.timezone)
  const localTimeRange = `${localStart.replace(/ (AM|PM)$/, '')} – ${localEnd}`

  return (
    <View className="bg-white rounded-xl p-4 mb-3 border border-border">
      {/* Doctor row */}
      <View className="flex-row items-center mb-3">
        <View
          className="w-10 h-10 rounded-full items-center justify-center mr-3"
          style={{ backgroundColor: getAvatarColor(booking.doctorId) }}
        >
          <Text className="text-white font-bold text-xs">{getInitials(booking.doctorName)}</Text>
        </View>
        <View className="flex-1">
          <Text className="text-text font-semibold text-base" numberOfLines={1}>
            {booking.doctorName}
          </Text>
          <Text className="text-text-muted text-xs mt-0.5">{location}</Text>
        </View>
      </View>

      {/* Date + time */}
      <View
        className="rounded-lg px-3 py-2.5 mb-3"
        style={{ backgroundColor: colors.surface }}
      >
        <Text className="text-text text-sm font-medium">{formattedDate}</Text>
        <Text className="text-text-muted text-xs mt-0.5">
          {timeRange} · {location}
        </Text>
        {isDifferentTz && (
          <Text className="text-text-muted text-xs mt-0.5">
            {localTimeRange} · {DEVICE_LOCATION}
          </Text>
        )}
      </View>

      {/* Cancel */}
      {onCancel && (
        <Pressable
          onPress={() => onCancel(booking.id)}
          style={({ pressed }) => ({
            borderColor: colors.error,
            borderWidth: 1,
            borderRadius: 8,
            paddingVertical: 8,
            alignItems: 'center',
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <Text className="text-sm font-medium" style={{ color: colors.error }}>
            Cancel Booking
          </Text>
        </Pressable>
      )}
    </View>
  )
}
