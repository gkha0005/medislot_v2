import type { TimeSlot, WeeklyWindow } from '../types'

function minutesToTime(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60)
  const m = totalMinutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function generateSlots(
  windows: WeeklyWindow[],
  targetDate: string,
  doctorId: string,
  bookedSlotKeys?: Set<string>
): TimeSlot[] {
  const [year, month, day] = targetDate.split('-').map(Number)
  const dayOfWeek = new Date(year, month - 1, day).getDay() // 0=Sun…6=Sat

  const matchingWindows = windows.filter((w) => w.dayOfWeek === dayOfWeek)
  const slots: TimeSlot[] = []

  for (const window of matchingWindows) {
    const [startHour, startMin] = window.startTime.split(':').map(Number)
    const [endHour, endMin] = window.endTime.split(':').map(Number)

    let currentMinutes = startHour * 60 + startMin
    const endTotalMinutes = endHour * 60 + endMin

    while (currentMinutes + 30 <= endTotalMinutes) {
      const slotStart = minutesToTime(currentMinutes)
      const slotEnd = minutesToTime(currentMinutes + 30)
      const key = `${doctorId}_${targetDate}_${slotStart}`

      slots.push({
        key,
        doctorId,
        date: targetDate,
        startTime: slotStart,
        endTime: slotEnd,
        isBooked: bookedSlotKeys?.has(key) ?? false,
      })

      currentMinutes += 30
    }
  }

  return slots
}
