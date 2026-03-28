import './global.css'

import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { Provider } from 'react-redux'
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { StatusBar } from 'expo-status-bar'
import Ionicons from '@expo/vector-icons/Ionicons'

import { store } from './src/store'
import { queryClient, asyncStoragePersister } from './src/lib/queryClient'
import { HomeScreen } from './src/screens/HomeScreen'
import { MyBookingsScreen } from './src/screens/MyBookingsScreen'
import { DoctorDetailScreen } from './src/screens/DoctorDetailScreen'
import { PastBookingsScreen } from './src/screens/PastBookingsScreen'
import { BookingConfirmScreen } from './src/screens/BookingConfirmScreen'
import { colors } from './src/theme/colors'
import type { RootStackParamList, TabParamList } from './src/types/navigation'
import { ToastProvider } from './src/context/ToastContext'

const Stack = createNativeStackNavigator<RootStackParamList>()
const Tab = createBottomTabNavigator<TabParamList>()

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        headerStyle: { backgroundColor: colors.white },
        headerTitleStyle: { fontWeight: '600', color: colors.text },
        headerShadowVisible: false,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: 'Appointments',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? 'people' : 'people-outline'} size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="MyBookings"
        component={MyBookingsScreen}
        options={{
          title: 'My Bookings',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? 'calendar' : 'calendar-outline'} size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  )
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <PersistQueryClientProvider
          client={queryClient}
          persistOptions={{
            persister: asyncStoragePersister,
            maxAge: 1000 * 60 * 60 * 24, // 24 hours
          }}
        >
          <ToastProvider>
            <NavigationContainer>
              <Stack.Navigator
                screenOptions={{
                  headerTintColor: colors.primary,
                  headerTitleStyle: { fontWeight: '600' },
                  headerBackButtonDisplayMode: 'minimal',
                }}
              >
                <Stack.Screen
                  name="Tabs"
                  component={TabNavigator}
                  options={{ headerShown: false }}
                />
                <Stack.Screen
                  name="DoctorDetail"
                  component={DoctorDetailScreen}
                  options={{ title: 'Availability' }}
                />
                <Stack.Screen
                  name="PastBookings"
                  component={PastBookingsScreen}
                  options={{ title: 'Past Appointments' }}
                />
                <Stack.Screen
                  name="BookingConfirm"
                  component={BookingConfirmScreen}
                  options={{
                    headerShown: false,
                    presentation: 'transparentModal',
                    animation: 'none', // custom spring handled inside BookingConfirmScreen
                  }}
                />
              </Stack.Navigator>
            </NavigationContainer>
          </ToastProvider>
          <StatusBar style="auto" />
        </PersistQueryClientProvider>
      </Provider>
    </SafeAreaProvider>
  )
}
