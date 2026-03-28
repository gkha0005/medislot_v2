import { View } from 'react-native'
import { colors } from '../theme/colors'

export function SkeletonCard() {
  return (
    <View className="bg-white rounded-xl p-4 mb-3 border border-border">
      <View className="flex-row items-start justify-between mb-3">
        <View className="h-4 w-36 rounded" style={{ backgroundColor: colors.surfaceAlt }} />
        <View className="h-5 w-20 rounded-full" style={{ backgroundColor: colors.surfaceAlt }} />
      </View>
      <View className="flex-row" style={{ gap: 4 }}>
        <View className="h-5 w-9 rounded" style={{ backgroundColor: colors.surfaceAlt }} />
        <View className="h-5 w-9 rounded" style={{ backgroundColor: colors.surfaceAlt }} />
        <View className="h-5 w-9 rounded" style={{ backgroundColor: colors.surfaceAlt }} />
      </View>
    </View>
  )
}
