import AsyncStorage from '@react-native-async-storage/async-storage'
import { QueryClient } from '@tanstack/react-query'
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Doctors list is static JSON — treat as fresh for 5 minutes
      staleTime: 1000 * 60 * 5,
      // Keep in cache for 24 hours (must be >= persister maxAge)
      gcTime: 1000 * 60 * 60 * 24,
      // Don't refetch when app returns to foreground
      refetchOnWindowFocus: false,
      // Retry once on network failure before showing error
      retry: 1,
      // Offline-first: serve from persisted cache immediately, no expo-network needed
      networkMode: 'offlineFirst',
    },
  },
})

export const asyncStoragePersister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: 'MEDISLOT_QUERY_CACHE_V3', // bumped to bust stale in-memory cache
})
