# MediSlot

A React Native (Expo) app for browsing doctors and booking 30-minute appointments.

---

## Setup & Usage

### Prerequisites

- Node.js 18+
- Expo Go app on a physical device, **or** iOS Simulator (Mac) / Android Emulator

### Install & Run

```bash
npm install
cp .env.example .env   # API URL is already set — no edits needed
npx expo start
```

Press `i` to open in iOS Simulator, `a` for Android, or scan the QR code with Expo Go.

> **Environment variables** — the app reads `EXPO_PUBLIC_API_URL` from `.env` at build time (Expo SDK 49+ native support). The `.env.example` file contains the correct value; just copy it.

### Run Tests

```bash
npm test              # all tests
npm run test:coverage # with coverage report
npm run typecheck     # TypeScript check only
```

### App Flow

1. **Doctors tab** — expandable calendar at top; tap a date to see available doctors and slot counts for that day.
2. **Doctor detail** — tap a doctor card to see morning / afternoon / evening slot tabs.
3. **Booking confirmation** — tap a slot, review the details, and press **Confirm Booking**. The booking is saved locally and the app navigates to My Bookings.
4. **My Bookings tab** — lists upcoming appointments sorted chronologically. Tap **Cancel Booking** to remove one. Tap the clock icon (top right) to view past/completed appointments.

---

## Architecture

### Tech Stack

| Library | Version | Role |
|---|---|---|
| Expo SDK | 54 | Managed React Native workflow |
| React Native | 0.81.5 | Core framework |
| React Navigation v7 | — | Stack + Bottom Tabs + Material Top Tabs |
| TanStack Query v5 | — | Server state — doctors data, offline-first caching |
| Redux Toolkit v2 | — | Client state — bookings only |
| NativeWind v5 | preview | Tailwind CSS utility classes |
| @shopify/flash-list v2 | — | Performant virtualized list |
| dayjs | — | Date manipulation (UTC / timezone plugins) |
| AsyncStorage v2 | — | Booking persistence + TanStack cache persister |

### State Management Split

| Concern | Solution | Reason |
|---|---|---|
| Doctors (server data) | TanStack Query | Built-in caching, background refetch, offline persistence via `PersistQueryClientProvider` |
| Bookings (user actions) | Redux Toolkit | Local mutations, optimistic cancel, AsyncStorage sync via async thunks |

A `doctorsSlice` was deliberately not created — TanStack Query fully replaces it with zero boilerplate.

---

## Assumptions & Design Decisions

### Timezone Strategy

Doctor schedules are stored as weekly recurring windows in the doctor's local timezone (IANA strings). All times on screen are shown in **both** the doctor's timezone and the device's local timezone when they differ.

Timezone conversion uses `Intl.DateTimeFormat.formatToParts()` instead of `dayjs.tz()`. The dayjs timezone plugin produces incorrect UTC offsets on React Native / Hermes due to its reliance on `Intl` in ways that differ from Node.js. The `Intl` API is available natively on both iOS and Android and is always accurate.

### Weekly Recurrence Model

The API expresses availability as weekly windows (e.g. "Mondays 9 AM – 5 PM"). The app expands these into individual 30-minute slots across a **90-day forward horizon**. There are no per-date exceptions or blocked individual days in the API contract.

### Non-Authenticated Experience

The app is single-device and single-user. There is no login or account system. Bookings are stored in AsyncStorage and scoped to the device.

### UUID Generation

`expo-crypto.randomUUID()` is used for booking IDs — cryptographically random, available in all Expo SDK 54 environments, zero additional install.

### FlashList over FlatList

`@shopify/flash-list` v2 replaces `FlatList` for the doctor list. FlatList produced blank cells and scroll jitter when the date changed (because recycled cells retained stale layouts). FlashList's `key={selectedDate}` forces a full remount on date change, eliminating the issue.

### Past Slot Filtering

When the selected date is today, slots whose `startTime` has already passed (in the **doctor's** timezone) are hidden. `nowInTimezone(ianaTimezone)` computes the current wall-clock time in any IANA zone using `Intl.DateTimeFormat.formatToParts()`.

### loadBookings Hydration

`loadBookings()` (the AsyncStorage read thunk) is dispatched in **HomeScreen** — the first-mounted tab — so slot counts are accurate from the moment the app opens. The `!hydrated` guard ensures it fires only once; MyBookingsScreen's identical effect is a no-op if HomeScreen got there first.

---

## Known Limitations

- **Single device** — bookings are not synced to a backend or across devices.
- **No multi-device conflict detection** — two users on different devices could both book the same slot; the app cannot detect this without a backend. Same-device double-booking across different doctors is detected and surfaced as a warning at booking confirmation time.
- **Static API** — doctor data is a fixed JSON file. Any change to the API (new fields, renamed keys, different time format) requires a client update.
- **90-day horizon** — slots are only generated up to 90 days ahead.
- **No rescheduling** — cancel-and-rebook is the only way to change an appointment.
- **No offline booking** — `addBooking` writes through to AsyncStorage synchronously; a network-backed version would need a queue.

---

## Considerations & Trade-offs

### What Was Prioritised

- **Correct timezone handling over simplicity.** Using `Intl.DateTimeFormat` rather than dayjs plugins adds a small amount of arithmetic code but is the only approach that gives accurate results on Hermes with DST transitions.
- **Offline-first.** `networkMode: 'offlineFirst'` and `PersistQueryClientProvider` mean the doctors list is available instantly on every launch after the first, with no loading state unless the cache is cold.
- **Test coverage on business logic.** Tests across unit, slice, API contract, and screen layers — critical paths involving slot generation, booking state, and API transformation are covered.
- **Minimal dependencies.** No toast library (custom `ToastProvider`), no UUID library (`expo-crypto`), no date-picker library (react-native-calendars already in stack). Extra packages add bundle size and maintenance surface.

### If I Had More Time — Build & Distribution

- **EAS Build.** Replace `npx expo start` with [Expo Application Services](https://docs.expo.dev/build/introduction/) to produce signed `.ipa` / `.apk` binaries without a local Xcode or Android Studio setup. EAS handles code-signing, environment secrets, and OTA updates via `eas update` — removing the "works on my machine" gap between development and TestFlight / Play Store distribution.
- **Local builds or ejecting.** For full native module control (custom push notification entitlements, background modes, in-app purchases), eject to a bare workflow with `npx expo prebuild` and manage the `ios/` and `android/` directories directly. This trades the simplicity of managed Expo for complete native customisation — worth it once the app outgrows what the managed runtime provides.

### If I Had More Time — Architecture

- **Backend bookings.** Replace AsyncStorage with a REST or GraphQL API so bookings are tied to a user account, not a device, and real-time availability conflicts are impossible.
- **Push notifications.** Alert the patient before their appointment and notify the doctor of new bookings.
- **Authentication.** Patient identity so the My Bookings view is device-independent.
- **WebSocket or polling.** Real-time slot availability to surface bookings made by other users without a page reload.

### If I Had More Time — Features

- **Search and filter.** By doctor name, specialty, timezone, or earliest availability.
- **Reschedule.** Modify an existing booking without cancel-and-rebook.
- **Recurring appointments.** Auto-book the same slot every week.
- **Reminders.** Push notification X minutes before the appointment.
- **Doctor profiles.** Photo, specialty, bio, and average wait time.
