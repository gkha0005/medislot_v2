import { memo } from 'react'
import { View, Text, Pressable } from 'react-native'
import type { TimeSlot } from '../types'
import { useSlotContext } from '../context/SlotContext'
import { toLocalTime, formatLocation, DEVICE_LOCATION } from '../utils/dateHelpers'
import { getInitials, getAvatarColor } from '../utils/avatarUtils'
import { colors } from '../theme/colors'

export const SlotCard = memo(function SlotCard({ slot }: { slot: TimeSlot }) {
  const { doctor, handleSelectSlot, isDifferentTz } = useSlotContext()
  const startLabel = toLocalTime(slot.date, slot.startTime, doctor.timezone)
  const endLabel = toLocalTime(slot.date, slot.endTime, doctor.timezone)
  const label = `${startLabel.replace(/ (AM|PM)$/, '')} – ${endLabel}`
  const initials = getInitials(doctor.name)

  if (slot.isBooked) {
    return (
      <View
        className="flex-row items-center rounded-xl p-3 mx-4 my-1"
        style={{ backgroundColor: colors.booked }}
      >
        <View
          className="w-9 h-9 rounded-full items-center justify-center mr-2.5 border-2"
          style={{
            backgroundColor: 'rgba(255,255,255,0.2)',
            borderColor: 'rgba(255,255,255,0.35)',
          }}
        >
          <Text className="text-white font-bold text-xs">{initials}</Text>
        </View>
        <View>
          <Text className="text-white text-[13px] font-semibold">{doctor.name}</Text>
          <Text className="text-white/85 text-xs">{label} · Booked</Text>
          <Text className="text-white/60 text-[11px]">
            {isDifferentTz
              ? `Your time · ${formatLocation(doctor.timezone)}`
              : formatLocation(doctor.timezone)}
          </Text>
        </View>
      </View>
    )
  }

  return (
    <Pressable
      onPress={() => handleSelectSlot(slot)}
      className="flex-row items-center rounded-xl p-3 mx-4 my-1 bg-primary active:bg-primary-dark"
    >
      <View
        className="w-9 h-9 rounded-full items-center justify-center mr-2.5 border-2"
        style={{
          backgroundColor: getAvatarColor(doctor.id),
          borderColor: 'rgba(255,255,255,0.35)',
        }}
      >
        <Text className="text-white font-bold text-xs">{initials}</Text>
      </View>
      <View className="gap-1">
        <Text className="text-white text-[13px] font-semibold">{doctor.name}</Text>
        <Text className="text-white/85 text-xs">{label}</Text>
        <Text className="text-white/60 text-[11px]">{DEVICE_LOCATION}</Text>
      </View>
    </Pressable>
  )
})
