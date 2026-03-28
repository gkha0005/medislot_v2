import { useState, useMemo, useCallback, useEffect } from 'react'
import { View, Text, Pressable, RefreshControl } from 'react-native'
import { FlashList } from '@shopify/flash-list'
import type { ListRenderItemInfo } from '@shopify/flash-list'
import { useNavigation } from '@react-navigation/native'
import type { NavigationProp } from '@react-navigation/native'
import { CalendarProvider, ExpandableCalendar } from 'react-native-calendars'
import { useDoctors } from '../api/doctorsApi'
import { DoctorCard } from '../components/DoctorCard'
import { SkeletonCard } from '../components/SkeletonCard'
import { EmptyState } from '../components/EmptyState'
import type { Doctor } from '../types'
import type { RootStackParamList } from '../types/navigation'
import { colors } from '../theme/colors'
import { useAppSelector, useAppDispatch } from '../store/hooks'
import type { RootState } from '../store'
import { loadBookings, selectHydrated } from '../store/bookingsSlice'
import { generateSlots } from '../utils/slotGenerator'
import { dayjs, nowInTimezone } from '../utils/dateHelpers'

const CALENDAR_THEME = {
  selectedDayBackgroundColor: colors.primary,
  selectedDayTextColor: colors.white,
  todayTextColor: colors.primary,
  dotColor: colors.primary,
  backgroundColor: colors.surface,
  calendarBackground: colors.white,
  dayTextColor: colors.text,
  textDisabledColor: colors.booked,
  monthTextColor: colors.text,
  arrowColor: colors.primary,
  textSectionTitleColor: colors.textMuted,
  disabledArrowColor: colors.border,
}

export function HomeScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>()
  const { data: doctors, isLoading, isError, error, refetch, isFetching } = useDoctors()
  const today = dayjs().format('YYYY-MM-DD')

  const dispatch = useAppDispatch()
  const hydrated = useAppSelector(selectHydrated)
  const allBookings = useAppSelector((state: RootState) => state.bookings.bookings)
  const bookedKeys = useMemo(
    () => new Set(allBookings.map((b) => `${b.doctorId}_${b.date}_${b.startTime}`)),
    [allBookings]
  )

  useEffect(() => {
    if (!hydrated) dispatch(loadBookings())
  }, [dispatch, hydrated])

  const [selectedDate, setSelectedDate] = useState(() => dayjs().format('YYYY-MM-DD'))

  const calendarMarks = useMemo(() => {
    if (!doctors) return {}
    const marks: Record<string, object> = {}
    const today = dayjs()
    for (let i = 0; i < 90; i++) {
      const d = today.add(i, 'day')
      const dateStr = d.format('YYYY-MM-DD')
      const dow = d.day()
      const anyAvailable = doctors.some((doc) => doc.schedules.some((s) => s.dayOfWeek === dow))
      if (anyAvailable) marks[dateStr] = { marked: true, dotColor: colors.primary }
    }
    return marks
  }, [doctors])

  const doctorSlotCounts = useMemo(() => {
    if (!doctors) return {} as Record<string, number>
    const today = dayjs().format('YYYY-MM-DD')
    const isToday = selectedDate === today
    const counts: Record<string, number> = {}
    doctors.forEach((doc) => {
      const slots = generateSlots(doc.schedules, selectedDate, doc.id, bookedKeys)
      if (isToday) {
        const nowStr = nowInTimezone(doc.timezone)
        counts[doc.id] = slots.filter((s) => !s.isBooked && s.startTime >= nowStr).length
      } else {
        counts[doc.id] = slots.filter((s) => !s.isBooked).length
      }
    })
    return counts
  }, [doctors, selectedDate, bookedKeys])

  const handleDateChanged = useCallback(
    (newDate: string) => {
      const today = dayjs().format('YYYY-MM-DD')
      if (newDate < today) return

      let finalDate = newDate
      if (doctors) {
        const d = dayjs(newDate)
        const dow = d.day()
        if (!doctors.some((doc) => doc.schedules.some((s) => s.dayOfWeek === dow))) {
          // No doctors on this day — find the first available day in the same ISO week
          const mondayOffset = dow === 0 ? -6 : 1 - dow
          const weekSunday = d.add(mondayOffset, 'day').add(6, 'day')
          let candidate = d
          while (!candidate.isAfter(weekSunday)) {
            if (doctors.some((doc) => doc.schedules.some((s) => s.dayOfWeek === candidate.day()))) {
              finalDate = candidate.format('YYYY-MM-DD')
              break
            }
            candidate = candidate.add(1, 'day')
          }
        }
      }

      setSelectedDate(finalDate)
    },
    [doctors]
  )

  const renderDoctorCard = useCallback(
    ({ item }: ListRenderItemInfo<Doctor>) => (
      <DoctorCard
        doctor={item}
        slotsAvailable={doctorSlotCounts[item.id] ?? 0}
        onPress={() =>
          navigation.navigate('DoctorDetail', { doctorId: item.id, date: selectedDate })
        }
      />
    ),
    [doctorSlotCounts, navigation, selectedDate]
  )

  // Doctors that have any window on the selected day-of-week, sorted by available slot count
  const filteredDoctors = useMemo(() => {
    if (!doctors) return [] as Doctor[]
    const today = dayjs().format('YYYY-MM-DD')
    if (selectedDate < today) return [] as Doctor[]
    const dow = dayjs(selectedDate).day()
    return doctors
      .filter((doc) => doc.schedules.some((s) => s.dayOfWeek === dow))
      .sort((a, b) => (doctorSlotCounts[b.id] ?? 0) - (doctorSlotCounts[a.id] ?? 0))
  }, [doctors, selectedDate, doctorSlotCounts])

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <CalendarProvider date={selectedDate} onDateChanged={handleDateChanged} style={{ flex: 1 }}>
        <ExpandableCalendar
          firstDay={1}
          minDate={today}
          pastScrollRange={0}
          // disableAllTouchEventsForDisabledDays={true}
          disableAllTouchEventsForInactiveDays={true}
          markedDates={calendarMarks}
          theme={CALENDAR_THEME}
          allowShadow={true}
        />

        {isLoading ? (
          <View style={{ padding: 16 }}>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </View>
        ) : isError ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
            <Text className="text-text font-semibold text-base text-center mb-1">
              Unable to load doctors
            </Text>
            <Text className="text-text-muted text-sm text-center mb-5">
              {error?.message ?? 'An unexpected error occurred'}
            </Text>
            <Pressable
              onPress={() => refetch()}
              style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
              className="bg-primary rounded-lg px-6 py-3"
            >
              <Text className="text-white font-semibold">Try Again</Text>
            </Pressable>
          </View>
        ) : (
          <FlashList<Doctor>
            key={selectedDate}
            data={filteredDoctors}
            keyExtractor={(item) => item.id}
            renderItem={renderDoctorCard}
            contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
            refreshControl={
              <RefreshControl
                refreshing={isFetching && !isLoading}
                onRefresh={refetch}
                tintColor={colors.primary}
                colors={[colors.primary]}
              />
            }
            ListEmptyComponent={
              <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                <EmptyState
                  message="No doctors available"
                  subMessage="There are no appointments scheduled on this date"
                />
              </View>
            }
          />
        )}
      </CalendarProvider>
    </View>
  )
}
