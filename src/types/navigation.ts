import type { NavigatorScreenParams } from '@react-navigation/native'

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList> | undefined
  DoctorDetail: { doctorId: string; date: string }
  PastBookings: undefined
  BookingConfirm: {
    doctorId: string
    doctorName: string
    doctorTimezone: string
    date: string
    startTime: string
    endTime: string
  }
}

export type TabParamList = {
  Home: undefined
  MyBookings: undefined
}

export type DoctorDetailTabParamList = {
  Morning: undefined
  Afternoon: undefined
  Evening: undefined
}
