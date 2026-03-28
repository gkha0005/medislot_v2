import { useQuery, queryOptions } from '@tanstack/react-query'
import { transformDoctors } from './transforms'
import { queryKeys } from './queryKeys'
import type { Doctor, RawDoctorEntry } from '../types'

const API_URL = process.env.EXPO_PUBLIC_API_URL!

export const doctorsQueryOptions = queryOptions({
  queryKey: queryKeys.doctors.list(),
  queryFn: async ({ signal }): Promise<Doctor[]> => {
    const response = await fetch(API_URL, { signal })
    if (!response.ok) {
      throw new Error(`Failed to fetch doctors: ${response.status}`)
    }
    const raw: RawDoctorEntry[] = await response.json()
    return transformDoctors(raw)
  },
  staleTime: 1000 * 60 * 5,
})

// Hook for the full doctors list
export function useDoctors() {
  return useQuery(doctorsQueryOptions)
}

export function useDoctor(id: string) {
  return useQuery({
    ...doctorsQueryOptions,
    select: (doctors) => doctors.find((d) => d.id === id) ?? null,
  })
}
