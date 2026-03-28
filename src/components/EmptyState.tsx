import { View, Text, Pressable } from 'react-native'

interface Props {
  message: string
  subMessage?: string
  ctaLabel?: string
  onCta?: () => void
}

export function EmptyState({ message, subMessage, ctaLabel, onCta }: Props) {
  return (
    <View className="items-center">
      <Text className="text-text font-semibold text-base mb-1 text-center">{message}</Text>
      {subMessage && (
        <Text className={`text-text-muted text-sm text-center px-8${ctaLabel ? ' mb-5' : ''}`}>
          {subMessage}
        </Text>
      )}
      {ctaLabel && onCta && (
        <Pressable
          onPress={onCta}
          style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
          className="bg-primary rounded-xl px-6 py-3"
        >
          <Text className="text-white font-semibold text-[15px]">{ctaLabel}</Text>
        </Pressable>
      )}
    </View>
  )
}
