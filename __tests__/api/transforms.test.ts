import { transformDoctors } from '../../src/api/transforms'
import type { RawDoctorEntry } from '../../src/types'

function entry(overrides: Partial<RawDoctorEntry> = {}): RawDoctorEntry {
  return {
    name: 'Dr. Default',
    timezone: 'Australia/Sydney',
    day_of_week: 'Monday',
    available_at: ' 9:00AM',
    available_until: ' 5:00PM',
    ...overrides,
  }
}

it('groups multiple rows for the same doctor into one record with all their schedules', () => {
  const raw = [
    entry({ name: 'Dr. A', day_of_week: 'Monday' }),
    entry({ name: 'Dr. A', day_of_week: 'Tuesday' }),
    entry({ name: 'Dr. A', day_of_week: 'Friday' }),
  ]
  const doctors = transformDoctors(raw)
  expect(doctors).toHaveLength(1)
  expect(doctors[0].schedules).toHaveLength(3)
})

it('trims leading whitespace from time strings (known quirk in the API response)', () => {
  const doctors = transformDoctors([entry({ available_at: '  9:00AM', available_until: '  5:00PM' })])
  expect(doctors[0].schedules[0].startTime).toBe('09:00')
  expect(doctors[0].schedules[0].endTime).toBe('17:00')
})

it.each([
  [' 9:00AM', '09:00'],
  ['12:00PM', '12:00'], // noon stays 12
  ['12:00AM', '00:00'], // midnight → 00
  [' 5:30PM', '17:30'],
])('converts "%s" to 24h "%s"', (rawTime, expected) => {
  const doctors = transformDoctors([entry({ available_at: rawTime })])
  expect(doctors[0].schedules[0].startTime).toBe(expected)
})
