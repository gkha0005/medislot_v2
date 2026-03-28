import React from 'react'
import { act, fireEvent } from '@testing-library/react-native'
import { Alert } from 'react-native'
import { render } from '@testing-library/react-native'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import bookingsReducer from '../../src/store/bookingsSlice'
import { MyBookingsScreen } from '../../src/screens/MyBookingsScreen'
import type { Booking } from '../../src/types'

let mockNavigate: jest.Mock

jest.mock('@expo/vector-icons/Ionicons', () => () => null)

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate, setOptions: jest.fn() }),
}))

function makeBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    id: 'booking-1',
    doctorId: 'dr-test',
    doctorName: 'Dr Test',
    date: '2026-04-01',
    startTime: '09:00',
    endTime: '09:30',
    timezone: 'UTC',
    bookedAt: new Date().toISOString(),
    ...overrides,
  }
}

function renderScreen(bookings: Booking[] = []) {
  const store = configureStore({
    reducer: { bookings: bookingsReducer },
    preloadedState: { bookings: { bookings, hydrated: true } },
  })
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  })
  return render(
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <MyBookingsScreen />
      </QueryClientProvider>
    </Provider>
  )
}

beforeEach(() => {
  mockNavigate = jest.fn()
  jest.clearAllMocks()
})

it('sorts bookings chronologically — earlier appointment appears first', async () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { Text } = require('react-native')
  const late = makeBooking({ id: 'b-late', doctorName: 'Dr Later', date: '2026-05-01', startTime: '14:00', endTime: '14:30' })
  const early = makeBooking({ id: 'b-early', doctorName: 'Dr Earlier', date: '2026-04-01', startTime: '09:00', endTime: '09:30' })
  const { UNSAFE_getAllByType } = renderScreen([late, early]) // intentionally reversed
  await act(async () => {})
  const texts = UNSAFE_getAllByType(Text).map((n: { props: { children: unknown } }) => n.props.children)
  expect(texts.indexOf('Dr Earlier')).toBeLessThan(texts.indexOf('Dr Later'))
})

it('confirming cancel removes the booking from the list', async () => {
  jest.spyOn(Alert, 'alert').mockImplementation((_title, _msg, buttons) => {
    buttons?.find((b) => b.style === 'destructive')?.onPress?.()
  })
  const { queryByText } = renderScreen([makeBooking({ doctorName: 'Dr Gone' })])
  await act(async () => {})
  fireEvent.press(queryByText('Cancel Booking')!)
  await act(async () => {})
  expect(queryByText('Dr Gone')).toBeNull()
})
