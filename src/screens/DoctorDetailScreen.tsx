import { useMemo, useCallback, useEffect } from 'react'
import { View, Text, ScrollView, ActivityIndicator } from 'react-native'
import type { NativeStackScreenProps } from '@react-navigation/native-stack'
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs'

import type { RootStackParamList, DoctorDetailTabParamList } from '../types/navigation'
import type { TimeSlot } from '../types'
import { useDoctor } from '../api/doctorsApi'
import { generateSlots } from '../utils/slotGenerator'
import { dayjs, formatLocation, isDifferentTimezone, nowInTimezone } from '../utils/dateHelpers'
import { getInitials, getAvatarColor } from '../utils/avatarUtils'
import { useAppSelector } from '../store/hooks'
import type { RootState } from '../store'
import { colors } from '../theme/colors'
import { SlotContext, useSlotContext } from '../context/SlotContext'
import { SlotCard } from '../components/SlotCard'
import { TimezoneBanner } from '../components/TimezoneBanner'

type Props = NativeStackScreenProps<RootStackParamList, 'DoctorDetail'>

function SlotList({ slots }: { slots: TimeSlot[] }) {
  if (slots.length === 0) {
    return (
      <View className="flex-1 items-center justify-center p-8 bg-surface">
        <Text className="text-text-muted text-[15px] text-center">No slots available</Text>
      </View>
    )
  }
  return (
    <ScrollView
      className="flex-1 bg-surface"
      contentContainerStyle={{ paddingVertical: 8, paddingBottom: 32 }}
    >
      {slots.map((slot) => (
        <SlotCard key={slot.key} slot={slot} />
      ))}
    </ScrollView>
  )
}

function MorningScreen() {
  const { tabSlots } = useSlotContext()
  return <SlotList slots={tabSlots.morning} />
}

function AfternoonScreen() {
  const { tabSlots } = useSlotContext()
  return <SlotList slots={tabSlots.afternoon} />
}

function EveningScreen() {
  const { tabSlots } = useSlotContext()
  return <SlotList slots={tabSlots.evening} />
}

const TopTab = createMaterialTopTabNavigator<DoctorDetailTabParamList>()

export function DoctorDetailScreen({ route, navigation }: Props) {
  const { doctorId, date } = route.params
  const { data: doctor, isLoading, isError } = useDoctor(doctorId)

  const allBookings = useAppSelector((state: RootState) => state.bookings.bookings)
  const bookedKeys = useMemo(
    () =>
      new Set(
        allBookings
          .filter((b) => b.doctorId === doctorId)
          .map((b) => `${b.doctorId}_${b.date}_${b.startTime}`)
      ),
    [allBookings, doctorId]
  )

  const slots = useMemo(() => {
    if (!doctor) return [] as TimeSlot[]
    const allSlots = generateSlots(doctor.schedules, date, doctor.id, bookedKeys)
    const today = dayjs().format('YYYY-MM-DD')
    if (date !== today) return allSlots
    // Today: hide unbooked slots whose start time has already passed (in doctor's timezone)
    const nowStr = nowInTimezone(doctor.timezone)
    return allSlots.filter((s) => s.isBooked || s.startTime >= nowStr)
  }, [doctor, date, bookedKeys])

  const tabSlots = useMemo(
    () => ({
      morning: slots.filter((s) => s.startTime < '12:00'),
      afternoon: slots.filter((s) => s.startTime >= '12:00' && s.startTime < '17:00'),
      evening: slots.filter((s) => s.startTime >= '17:00'),
    }),
    [slots]
  )

  const handleSelectSlot = useCallback(
    (slot: TimeSlot) => {
      if (!doctor) return
      navigation.navigate('BookingConfirm', {
        doctorId: doctor.id,
        doctorName: doctor.name,
        doctorTimezone: doctor.timezone,
        date: slot.date,
        startTime: slot.startTime,
        endTime: slot.endTime,
      })
    },
    [doctor, navigation]
  )

  const isDifferentTz = useMemo(() => {
    return doctor ? isDifferentTimezone(doctor.timezone) : false
  }, [doctor?.timezone])

  const contextValue = useMemo(
    () => ({ tabSlots, doctor: doctor!, handleSelectSlot, isDifferentTz }),
    [tabSlots, doctor, handleSelectSlot, isDifferentTz]
  )

  useEffect(() => {
    if (doctor) navigation.setOptions({ title: doctor.name })
  }, [doctor, navigation])

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-surface">
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    )
  }

  if (isError || !doctor) {
    return (
      <View className="flex-1 items-center justify-center bg-surface px-6">
        <Text className="text-text font-semibold text-base text-center mb-1.5">
          {isError ? 'Failed to load doctor' : 'Doctor not found'}
        </Text>
        <Text className="text-text-muted text-sm text-center">Please go back and try again</Text>
      </View>
    )
  }

  return (
    <SlotContext.Provider value={contextValue}>
      <View className="flex-1 bg-surface">
        {/* Timezone disclaimer */}
        {isDifferentTz && <TimezoneBanner doctorLocation={formatLocation(doctor.timezone)} />}

        {/* Doctor header */}
        <View className="flex-row items-center bg-white px-4 py-3 border-b border-border gap-3">
          <View
            className="w-11 h-11 rounded-full items-center justify-center"
            style={{ backgroundColor: getAvatarColor(doctor.id) }}
          >
            <Text className="text-white font-bold text-sm">{getInitials(doctor.name)}</Text>
          </View>
          <View className="flex-1">
            <Text className="text-text font-semibold text-base mb-0.5">{doctor.name}</Text>
            <Text className="text-text-muted text-[13px]">
              {formatLocation(doctor.timezone)} · {dayjs(date).format('ddd, D MMM YYYY')}
            </Text>
          </View>
        </View>

        {slots.length === 0 ? (
          <View className="flex-1 items-center justify-center p-8">
            <Text className="text-text-muted text-[15px] text-center">
              No appointments available on this date
            </Text>
          </View>
        ) : (
          <TopTab.Navigator
            screenOptions={{
              tabBarStyle: {
                backgroundColor: colors.white,
                elevation: 0,
                shadowOpacity: 0,
                borderBottomWidth: 1,
                borderBottomColor: colors.border,
              },
              tabBarIndicatorStyle: {
                backgroundColor: colors.primary,
                height: 2,
              },
              tabBarLabelStyle: {
                fontSize: 14,
                fontWeight: '600',
                textTransform: 'none',
              },
              tabBarActiveTintColor: colors.primary,
              tabBarInactiveTintColor: colors.textMuted,
              tabBarPressColor: colors.primaryLight,
            }}
          >
            <TopTab.Screen name="Morning" component={MorningScreen} />
            <TopTab.Screen name="Afternoon" component={AfternoonScreen} />
            <TopTab.Screen name="Evening" component={EveningScreen} />
          </TopTab.Navigator>
        )}
      </View>
    </SlotContext.Provider>
  )
}
