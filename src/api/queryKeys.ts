export const queryKeys = {
  doctors: {
    all: ['doctors'] as const,
    list: () => [...queryKeys.doctors.all, 'list'] as const,
    detail: (id: string) => [...queryKeys.doctors.all, 'detail', id] as const,
  },
} as const
