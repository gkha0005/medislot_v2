import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import timezone from 'dayjs/plugin/timezone'
import customParseFormat from 'dayjs/plugin/customParseFormat'

dayjs.extend(utc)
dayjs.extend(timezone)
dayjs.extend(customParseFormat)

export { dayjs }

const DAY_MAP: Record<string, number> = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
}

const REGION_ABBR: Record<string, string> = {
  Australia: 'Aus',
  America: 'USA',
  Europe: 'EU',
  Asia: 'Asia',
  Pacific: 'Pacific',
  Africa: 'Africa',
  Atlantic: 'Atlantic',
  Indian: 'Indian',
  Antarctica: 'Antarctica',
  Arctic: 'Arctic',
}

export function dayOfWeekToNumber(day: string): number {
  return DAY_MAP[day.toLowerCase()] ?? -1
}

export function parseTime(timeStr: string): { hour: number; minute: number } {
  const trimmed = timeStr.trim()

  const amPmMatch = trimmed.match(/^(\d{1,2}):(\d{2})(AM|PM)$/i)
  if (amPmMatch) {
    let hour = parseInt(amPmMatch[1], 10)
    const minute = parseInt(amPmMatch[2], 10)
    const period = amPmMatch[3].toUpperCase()
    if (period === 'AM' && hour === 12) hour = 0
    if (period === 'PM' && hour !== 12) hour += 12
    return { hour, minute }
  }

  const h24Match = trimmed.match(/^(\d{1,2}):(\d{2})$/)
  if (h24Match) {
    return {
      hour: parseInt(h24Match[1], 10),
      minute: parseInt(h24Match[2], 10),
    }
  }

  return { hour: 0, minute: 0 }
}

export function formatSlotTime(time: string, _tz?: string): string {
  const [h, m] = time.split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  const displayHour = h % 12 || 12
  return `${displayHour}:${String(m).padStart(2, '0')} ${period}`
}

function getIanaOffsetMinutes(ianaTimezone: string, refDate: Date): number {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: ianaTimezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(refDate)

    const get = (type: string) =>
      parseInt(parts.find((p) => p.type === type)?.value ?? '0', 10)

    let h = get('hour')
    if (h === 24) h = 0

    const tzAsUtcMs = Date.UTC(get('year'), get('month') - 1, get('day'), h, get('minute'))
    return (tzAsUtcMs - refDate.getTime()) / 60000
  } catch {
    return 0
  }
}

export function toLocalTime(date: string, time: string, doctorTimezone: string): string {
  const [year, month, day] = date.split('-').map(Number)
  const [hour, minute] = time.split(':').map(Number)

  const approxUtc = new Date(Date.UTC(year, month - 1, day, hour, minute))
  const doctorOffsetMin = getIanaOffsetMinutes(doctorTimezone, approxUtc)
  const utcMs = approxUtc.getTime() - doctorOffsetMin * 60000

  const local = new Date(utcMs)
  const h = local.getHours()
  const m = local.getMinutes()
  const period = h >= 12 ? 'PM' : 'AM'
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${period}`
}

export function isDifferentTimezone(doctorTimezone: string): boolean {
  const now = new Date()
  const doctorOffset = getIanaOffsetMinutes(doctorTimezone, now)
  const localOffset = -now.getTimezoneOffset()
  return doctorOffset !== localOffset
}

export function formatLocation(ianaTimezone: string): string {
  const parts = ianaTimezone.split('/')
  const region = parts[0]
  const city = parts[parts.length - 1].replace(/_/g, ' ')
  const regionDisplay = REGION_ABBR[region] ?? region
  return `${city}, ${regionDisplay}`
}

export const DEVICE_LOCATION: string = formatLocation(
  Intl.DateTimeFormat().resolvedOptions().timeZone
)

export function toUtcMs(date: string, time: string, doctorTimezone: string): number {
  const [year, month, day] = date.split('-').map(Number)
  const [hour, minute] = time.split(':').map(Number)
  const approxUtc = new Date(Date.UTC(year, month - 1, day, hour, minute))
  const doctorOffsetMin = getIanaOffsetMinutes(doctorTimezone, approxUtc)
  return approxUtc.getTime() - doctorOffsetMin * 60000
}

export function formatSlotRange(startTime: string, endTime: string, tz: string): string {
  const startLabel = formatSlotTime(startTime, tz)
  const endLabel = formatSlotTime(endTime, tz)
  return `${startLabel.replace(/ (AM|PM)$/, '')} – ${endLabel}`
}

export function nowInTimezone(ianaTimezone: string): string {
  const now = new Date()
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: ianaTimezone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now)
    let h = parseInt(parts.find((p) => p.type === 'hour')?.value ?? '0', 10)
    if (h === 24) h = 0
    const m = parseInt(parts.find((p) => p.type === 'minute')?.value ?? '0', 10)
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
  } catch {
    const h = now.getHours()
    const m = now.getMinutes()
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
  }
}
