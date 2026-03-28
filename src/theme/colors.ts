// Design token source of truth — shared with global.css @theme
export const colors = {
  primary: '#2563EB',
  primaryDark: '#1D4ED8',
  primaryLight: '#DBEAFE',
  surface: '#F8FAFC',
  surfaceAlt: '#F1F5F9',
  text: '#0F172A',
  textMuted: '#64748B',
  border: '#E2E8F0',
  success: '#10B981',
  error: '#EF4444',
  warning: '#F59E0B',
  booked: '#94A3B8',
  white: '#FFFFFF',
} as const

export type ColorKey = keyof typeof colors
