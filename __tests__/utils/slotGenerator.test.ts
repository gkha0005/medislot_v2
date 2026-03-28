import { generateSlots } from '../../src/utils/slotGenerator'
import type { WeeklyWindow } from '../../src/types'

// 2026-03-23 is a Monday (day 1)
const MONDAY = '2026-03-23'
const DOCTOR_ID = 'dr-test'

function win(dayOfWeek: number, startTime: string, endTime: string): WeeklyWindow {
  return { dayOfWeek, startTime, endTime }
}

describe('generateSlots', () => {
  it('generates 30-min slots within the window', () => {
    const slots = generateSlots([win(1, '09:00', '10:00')], MONDAY, DOCTOR_ID)
    expect(slots).toHaveLength(2)
    expect(slots[0]).toMatchObject({ startTime: '09:00', endTime: '09:30', isBooked: false })
    expect(slots[1]).toMatchObject({ startTime: '09:30', endTime: '10:00', isBooked: false })
  })

  it('excludes partial last slot when window does not align to 30 min', () => {
    // 09:00–10:15 → only 2 slots; 10:00+30=10:30 > 10:15 so the third slot is excluded
    const slots = generateSlots([win(1, '09:00', '10:15')], MONDAY, DOCTOR_ID)
    expect(slots).toHaveLength(2)
    expect(slots[1].endTime).toBe('10:00')
  })

  it('marks only the matching slot key as booked', () => {
    const bookedKeys = new Set([`${DOCTOR_ID}_${MONDAY}_09:00`])
    const slots = generateSlots([win(1, '09:00', '10:00')], MONDAY, DOCTOR_ID, bookedKeys)
    expect(slots[0].isBooked).toBe(true)
    expect(slots[1].isBooked).toBe(false)
  })

  it('returns empty array when no window matches the date day-of-week', () => {
    // Window is Tuesday (2), date is Monday (1)
    expect(generateSlots([win(2, '09:00', '10:00')], MONDAY, DOCTOR_ID)).toHaveLength(0)
  })
})
