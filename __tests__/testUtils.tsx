import React from 'react'
import { render } from '@testing-library/react-native'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import bookingsReducer from '../src/store/bookingsSlice'

export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
    },
  })
}

// Creates a fresh isolated store per call — prevents state leakage between tests
function createTestStore() {
  return configureStore({ reducer: { bookings: bookingsReducer } })
}

export function renderWithProviders(ui: React.ReactElement) {
  const testQueryClient = createTestQueryClient()
  const testStore = createTestStore()
  return render(
    <Provider store={testStore}>
      <QueryClientProvider client={testQueryClient}>{ui}</QueryClientProvider>
    </Provider>
  )
}
