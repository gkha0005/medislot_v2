import { View, ActivityIndicator } from 'react-native'
import { colors } from '../theme/colors'

export function LoadingOverlay() {
  return (
    <View className="flex-1 items-center justify-center bg-surface">
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  )
}
