// Raw shape from the API endpoint
export interface RawDoctorEntry {
  name: string
  timezone: string
  day_of_week: string // "Monday", "Tuesday"…
  available_at: string // " 9:00AM" (may have leading whitespace)
  available_until: string
}

// A single weekly availability window (normalised from raw entry)
export interface WeeklyWindow {
  dayOfWeek: number // 0 = Sunday, 1 = Monday … 6 = Saturday
  startTime: string // "09:00" (24h)
  endTime: string // "17:30" (24h)
}

// Normalised doctor after transformDoctors()
export interface Doctor {
  id: string // slugified name, e.g. "christy-schumm"
  name: string
  timezone: string // IANA timezone, e.g. "Australia/Sydney"
  schedules: WeeklyWindow[]
}

// A generated 30-minute slot for a specific calendar date
export interface TimeSlot {
  key: string // unique: `${doctorId}_${date}_${startTime}`
  doctorId: string
  date: string // "YYYY-MM-DD" in doctor's local timezone
  startTime: string // "09:00"
  endTime: string // "09:30"
  isBooked: boolean
}

// A confirmed booking persisted via AsyncStorage
export interface Booking {
  id: string // UUID from expo-crypto
  doctorId: string
  doctorName: string
  date: string // "YYYY-MM-DD" in doctor's local timezone
  startTime: string // "09:00"
  endTime: string // "09:30"
  timezone: string // doctor's IANA timezone
  bookedAt: string // ISO timestamp of when the booking was made
}
