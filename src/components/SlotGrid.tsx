import { FlatList, View, Text, Pressable } from 'react-native'
import type { TimeSlot } from '../types'
import { formatSlotTime } from '../utils/dateHelpers'
import { colors } from '../theme/colors'

interface Props {
  slots: TimeSlot[]
  timezone: string
  onSelectSlot: (slot: TimeSlot) => void
}

/** Formats two 24h strings into "9:00 – 9:30 AM" */
function formatSlotRange(startTime: string, endTime: string, timezone: string): string {
  const startLabel = formatSlotTime(startTime, timezone) // "9:00 AM"
  const endLabel = formatSlotTime(endTime, timezone) // "9:30 AM"
  const startNoSuffix = startLabel.replace(/ (AM|PM)$/, '')
  return `${startNoSuffix} – ${endLabel}`
}

export function SlotGrid({ slots, timezone, onSelectSlot }: Props) {
  if (slots.length === 0) {
    return (
      <View className="items-center py-8 px-4">
        <Text className="text-text-muted text-sm">No slots available for this day</Text>
      </View>
    )
  }

  return (
    <FlatList
      horizontal
      showsHorizontalScrollIndicator={false}
      data={slots}
      keyExtractor={(item) => item.key}
      contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
      renderItem={({ item }) => {
        const label = formatSlotRange(item.startTime, item.endTime, timezone)

        if (item.isBooked) {
          return (
            <View
              className="rounded-xl px-3 py-2.5 items-center justify-center"
              style={{ backgroundColor: colors.booked, minWidth: 120 }}
            >
              <Text
                className="text-white text-xs font-medium"
                style={{ opacity: 0.9 }}
                numberOfLines={1}
              >
                {label}
              </Text>
              <Text className="text-white text-xs mt-0.5" style={{ opacity: 0.7 }}>
                Booked
              </Text>
            </View>
          )
        }

        return (
          <Pressable
            onPress={() => onSelectSlot(item)}
            style={({ pressed }) => ({
              backgroundColor: pressed ? colors.primaryDark : colors.primary,
              borderRadius: 12,
              paddingHorizontal: 12,
              paddingVertical: 10,
              alignItems: 'center',
              justifyContent: 'center',
              minWidth: 120,
            })}
          >
            <Text className="text-white text-xs font-semibold" numberOfLines={1}>
              {label}
            </Text>
          </Pressable>
        )
      }}
    />
  )
}
