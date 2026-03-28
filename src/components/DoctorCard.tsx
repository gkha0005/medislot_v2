import { memo } from 'react'
import { View, Text, Pressable } from 'react-native'
import type { Doctor } from '../types'
import { formatLocation } from '../utils/dateHelpers'
import { getInitials, getAvatarColor } from '../utils/avatarUtils'
import { colors } from '../theme/colors'

interface Props {
  doctor: Doctor
  onPress: () => void
  /** When provided, shows a slot-availability badge. 0 = no slots, >0 = N slots available. */
  slotsAvailable?: number
}

export const DoctorCard = memo(function DoctorCard({ doctor, onPress, slotsAvailable }: Props) {
  const hasSlots = slotsAvailable === undefined || slotsAvailable > 0

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        opacity: pressed ? 0.75 : hasSlots ? 1 : 0.5,
      })}
      className="bg-white rounded-xl p-4 mb-3 border border-border"
    >
      <View className="flex-row items-center">
        {/* Avatar */}
        <View
          className="w-11 h-11 rounded-full items-center justify-center mr-3"
          style={{ backgroundColor: getAvatarColor(doctor.id) }}
        >
          <Text className="text-white font-bold text-sm">{getInitials(doctor.name)}</Text>
        </View>

        {/* Info */}
        <View className="flex-1">
          <View className="flex-row items-center justify-between mb-1.5">
            <Text
              className="text-text font-semibold text-base flex-1 mr-2"
              numberOfLines={1}
            >
              {doctor.name}
            </Text>
            <View
              className="rounded-full px-2 py-0.5"
              style={{ backgroundColor: colors.primaryLight }}
            >
              <Text className="text-primary text-xs font-medium">
                {formatLocation(doctor.timezone)}
              </Text>
            </View>
          </View>

          {slotsAvailable !== undefined && (
            <View
              className="rounded-full self-start px-3 py-1"
              style={{
                backgroundColor: slotsAvailable > 0 ? colors.primaryLight : colors.surfaceAlt,
              }}
            >
              <Text
                className="text-xs font-medium"
                style={{ color: slotsAvailable > 0 ? colors.primary : colors.textMuted }}
              >
                {slotsAvailable > 0 ? `${slotsAvailable} slots available` : 'No slots available'}
              </Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  )
})
