import { View, Text } from 'react-native'
import { Ionicons } from '@expo/vector-icons'

interface Props {
  doctorLocation: string
}

export function TimezoneBanner({ doctorLocation }: Props) {
  return (
    <View
      className="flex-row items-start gap-2.5 px-4 py-3 border-b border-border"
      style={{ backgroundColor: '#FFFBEB' }}
    >
      <Ionicons name="warning-outline" size={16} color="#B45309" style={{ marginTop: 1 }} />
      <Text className="flex-1 text-[12px] leading-4.5" style={{ color: '#B45309' }}>
        All appointment times have been converted to your local timezone. The doctor operates from{' '}
        {doctorLocation}.
      </Text>
    </View>
  )
}
