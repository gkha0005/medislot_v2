import { createContext, useContext } from 'react'
import type { TimeSlot, Doctor } from '../types'

export type SlotContextValue = {
  tabSlots: { morning: TimeSlot[]; afternoon: TimeSlot[]; evening: TimeSlot[] }
  doctor: Doctor
  handleSelectSlot: (slot: TimeSlot) => void
  isDifferentTz: boolean
}

export const SlotContext = createContext<SlotContextValue | null>(null)

export function useSlotContext(): SlotContextValue {
  const ctx = useContext(SlotContext)
  if (!ctx) throw new Error('useSlotContext must be used within SlotContext.Provider')
  return ctx
}
