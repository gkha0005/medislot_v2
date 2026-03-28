import type { Doctor, RawDoctorEntry } from '../types'
import { dayOfWeekToNumber } from '../utils/dateHelpers'

function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
}

function parseTo24h(timeStr: string): string {
  const trimmed = timeStr.trim()
  const match = trimmed.match(/^(\d{1,2}):(\d{2})(AM|PM)$/i)
  if (match) {
    let hour = parseInt(match[1], 10)
    const minute = parseInt(match[2], 10)
    const period = match[3].toUpperCase()
    if (period === 'AM' && hour === 12) hour = 0
    if (period === 'PM' && hour !== 12) hour += 12
    return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
  }
  // Already 24h — return as-is
  return trimmed
}

export function transformDoctors(raw: RawDoctorEntry[]): Doctor[] {
  const doctorMap = new Map<string, Doctor>()

  for (const entry of raw) {
    const id = slugify(entry.name)
    const dayOfWeek = dayOfWeekToNumber(entry.day_of_week)
    if (dayOfWeek === -1) continue

    const startTime = parseTo24h(entry.available_at)
    const endTime = parseTo24h(entry.available_until)

    if (!doctorMap.has(id)) {
      doctorMap.set(id, {
        id,
        name: entry.name,
        timezone: entry.timezone,
        schedules: [],
      })
    }

    doctorMap.get(id)!.schedules.push({ dayOfWeek, startTime, endTime })
  }

  return Array.from(doctorMap.values())
}
