import {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  type ReactNode,
} from 'react'
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native'
import { colors } from '../theme/colors'

type ToastVariant = 'success' | 'error' | 'warning'

interface ToastContextValue {
  show: (message: string, variant?: ToastVariant) => void
}

const ToastContext = createContext<ToastContextValue>({ show: () => {} })

export function useToast(): ToastContextValue {
  return useContext(ToastContext)
}

interface ToastState {
  message: string
  variant: ToastVariant
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null)
  const translateY = useRef(new Animated.Value(80)).current
  const opacity = useRef(new Animated.Value(0)).current
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const hide = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 80,
        duration: 220,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(opacity, { toValue: 0, duration: 180, useNativeDriver: true }),
    ]).start(() => setToast(null))
  }, [translateY, opacity])

  const show = useCallback(
    (message: string, variant: ToastVariant = 'success') => {
      if (timerRef.current) clearTimeout(timerRef.current)
      translateY.setValue(80)
      opacity.setValue(0)
      setToast({ message, variant })
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
          damping: 16,
          stiffness: 200,
        }),
        Animated.timing(opacity, { toValue: 1, duration: 150, useNativeDriver: true }),
      ]).start()
      timerRef.current = setTimeout(hide, 3000)
    },
    [hide, translateY, opacity]
  )

  return (
    <ToastContext.Provider value={{ show }}>
      <View style={{ flex: 1 }}>
        {children}
        <View style={styles.wrapper} pointerEvents="box-none">
          {toast !== null && (
            <Pressable onPress={hide} style={styles.pressable}>
              <Animated.View
                style={[
                  styles.toast,
                  toast.variant === 'error'
                    ? styles.toastError
                    : toast.variant === 'warning'
                      ? styles.toastWarning
                      : styles.toastSuccess,
                  { transform: [{ translateY }], opacity },
                ]}
              >
                <Text
                  style={[styles.icon, toast.variant === 'warning' && styles.iconDark]}
                >
                  {toast.variant === 'success' ? '✓' : toast.variant === 'warning' ? '⚠' : '✕'}
                </Text>
                <Text
                  style={[styles.message, toast.variant === 'warning' && styles.messageDark]}
                  numberOfLines={2}
                >
                  {toast.message}
                </Text>
              </Animated.View>
            </Pressable>
          )}
        </View>
      </View>
    </ToastContext.Provider>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: 88, // clears the tab bar (~56px) + safe area
    left: 16,
    right: 16,
    alignItems: 'center',
  },
  pressable: {
    width: '100%',
    alignItems: 'center',
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 14,
    gap: 10,
    maxWidth: 380,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 8,
  },
  toastSuccess: {
    backgroundColor: colors.success,
  },
  toastError: {
    backgroundColor: colors.error,
  },
  toastWarning: {
    backgroundColor: colors.warning,
  },
  icon: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  iconDark: {
    color: colors.text,
  },
  message: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '500',
    flex: 1,
  },
  messageDark: {
    color: colors.text,
  },
})
