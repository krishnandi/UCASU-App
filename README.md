# UCA SU App

The UCA SU App is a mobile app for University for the Creative Arts (UCA) students to find societies, join them and track Students' Union (SU) events in one place. It replaces the current route of browsing the SU website, which has broken pages, missing information and no calendar for society events.

## Summary

- **Platform:** iOS, Android and web from one codebase, built with React Native and Expo.
- **Users:** three roles: student, society president and UCA staff.
- **Data:** 48 seeded societies across Farnham (41), Canterbury (6) and Epsom (1), plus seeded events and SU announcements.
- **Status:** working prototype. Login is a demo role picker and all data is stored on the device. There is no backend yet.

## The problem

Students find societies and events through the SU website. In a verbal survey, [88%] of students we asked said they prefer a mobile app to a website. Students reported broken links, empty society pages, slow ticket booking and no way to track society events in a calendar.

## Features

### Students

- Browse all active societies and filter by name with the search bar.
- Open a society page to read its info, upcoming events and latest announcements.
- Join a society and save events. The app stores these per user.
- Read SU announcements on the Home tab.

### Society presidents

- Edit their society's name, description and membership price.
- Create, edit and delete events, with a date and time picker and an optional photo.
- Post and delete announcements, with an optional photo.

### UCA staff

- Open a staff hub from the Dashboard tab.
- Manage any society's info, events and posts.
- Close membership, archive a society, restore it or delete it.
- Post, edit and delete SU announcements and SU events.
- Choose which society the demo president account manages.

Students cannot join closed societies, and archived societies are hidden from them. The Dashboard tab only appears for presidents and staff.

## Tech stack

| Area | Tool | Version |
|---|---|---|
| Framework | React Native | 0.88.2 |
| Toolchain | Expo SDK | 58 |
| Navigation | Expo Router (file-based routing) | 58.1 |
| Language | TypeScript | 6.0 |
| Local storage | AsyncStorage | 2.2.0 |
| Images | expo-image, expo-image-picker | 58.0 |
| Date input | @react-native-community/datetimepicker | 9.2.1 |

We chose React Native with Expo because one codebase covers iOS and Android, and testers can run the app in Expo Go without an app store release.

We use Expo Router because each file in `src/app/` becomes a screen, so the folder structure matches the app's navigation.

## Getting started

### Requirements

- Node.js [version]
- npm
- Expo Go on a phone, or an iOS simulator or Android emulator

### Setup

1. Clone the repository.

   ```bash
   git clone https://github.com/krishnandi/UCASU-App.git
   cd UCASU-App
   ```

2. Install dependencies.

   ```bash
   npm install
   ```

3. Start the development server.

   ```bash
   npx expo start
   ```

4. Scan the QR code with Expo Go, or press `i` for the iOS simulator or `a` for the Android emulator.

### Log in

The login screen offers three demo accounts. Pick one to enter the app in that role.

| Role | Demo user | What they can access |
|---|---|---|
| Student | Crystxl Student | Home, Clubs, Explore, Profile |
| Society President | Sam President | As above, plus the Dashboard for their society |
| UCA Staff | Jordan UCA Staff | As above, plus the staff hub |

### Reset the data

All changes save to the device. To return to the seed data, open the Dashboard as a president or staff member and tap **Reset demo data**.

## Project structure

```
src/
  app/            Screens. Each file is a route (Expo Router).
    login.tsx     Demo role picker
    (tabs)/       Home, Clubs, Explore, Dashboard and Profile tabs
  components/     Shared UI: SocietyCard, GlobalSearch, EventDateTimeField
  context/        Auth, society data and member data providers
  data/           Seed data and the AsyncStorage persistence layer
  hooks/          Theme and colour scheme hooks
  utils/          Date formatting and photo picking
assets/images/    Society logos, event images and app icons
```

## How the data works

The app keeps seed data in `src/data/` and stores every change as a patch in AsyncStorage under the key `ucasu:society-data`. On load, it applies the patches to the seed data. This keeps the seed data unchanged, so a reset only has to clear the patches.

Member data, which covers joined societies and saved events, is stored separately for each user under `ucasu:member:<userId>`.

## Development checks

Run lint and a type check before you commit.

```bash
npx expo lint
npx tsc --noEmit
```

## Limitations

- **No real login.** `loginWithDemoRole` in `src/data/auth.ts` returns a fixed demo user. It does not connect to UCA accounts.
- **No backend.** Data lives on one device. Changes do not sync between users or devices.
- **Mock data only.** Societies, events and announcements are seeded by hand. The app uses no real student data.
- **No ticket payments.** Prices are shown but students cannot buy tickets in the app.
- **Not released.** The app runs in Expo Go and has not been submitted to the App Store or Google Play.

## Open issues

- `src/context/member_context.tsx` duplicates `member-context.tsx` and is not imported anywhere.
- `join-and-save.patch` and `package.backup.json` are leftover files in the repository root.
- `LICENSE` is the default Expo template licence. It needs to be updated for this project.
- `Society.events` in `src/data/societies.ts` is deprecated. Events should link through `CampusEvent.societyId` only.
- [Add any open bugs from testing]

## Testing

[Describe who tested the app, how many testers, which tasks they did and what changed as a result.]

## Next steps

1. Replace demo login with UCA single sign-on or the SU's [membership platform] API.
2. Move data to a shared backend, such as [Supabase or Firebase], so changes reach every user.
3. Connect to live SU society and event data.
4. Add ticket booking.
5. Build with EAS and release a test version through TestFlight and Google Play internal testing.

## Team

| Name | Role | GitHub |
|---|---|---|
| Krish Nandi | [role] | [@krishnandi](https://github.com/krishnandi) |
| Miu Ebihara | Developer | [@Miupan](https://github.com/Miupan) |
| Shrey Parekh | Research and design | [@PShrey](https://github.com/PShrey12) |

Built for the FCSC5006 Career Catalyst module at UCA, December 2026.
