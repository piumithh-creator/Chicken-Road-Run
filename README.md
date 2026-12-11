# Chicken Road Run

## 1. Project Introduction
Chicken Road Run is an original 2D road-crossing game (inspired by the idea of Crossy Road) built with React Native Expo. It runs on Android, iOS (through Expo) and in web browsers. Players log in, cross roads and rivers, collect coins, unlock chickens and compete on a leaderboard.
Made for IJSE ITS 2127 Advanced Mobile Developer final assignment.

## 2. Project Objectives
- Build a cross-platform app with authentication, state management, navigation and full CRUD.
- Make a genuinely playable game with a responsive UI for phone, tablet, laptop and desktop.

## 3. Technologies Used
React Native, Expo, TypeScript (strict mode), Firebase Authentication, Firebase Firestore, React Context API, React Navigation (stack + tabs), AsyncStorage, Expo Vector Icons, Expo Image Picker, Expo Web.

## 4. Main Features
- Register, login, logout, saved login session, form validation
- Playable game: roads with cars, rivers with logs, grass with trees and coins, rising difficulty, pause/resume/restart
- Score, best score, coins, distance, games played
- 4 chickens, unlock with coins
- Leaderboard (top 20)
- Game history with full CRUD (add/edit a note, delete)
- Profile (change username, picture, character)
- Settings saved in AsyncStorage

## 5. Application Screens
Splash, Login, Register, Home, Game (with Pause and Game Over screens shown on top of the game), Characters (selection + shop in one screen), Leaderboard, History, Profile, Settings.

## 6. Responsive Design
`src/utils/useLayout.ts` uses `useWindowDimensions()` with breakpoints: phone < 600, tablet < 1024, laptop < 1440, desktop >= 1440.
- Pages are centered with a maximum width on big screens.
- Phones/tablets use bottom tabs; laptops/desktops use a side menu.
- The game board is sized from the window so it keeps its shape. In landscape the arrow buttons move beside the board.
- Controls: swipe or tap (touch), on-screen arrows, Arrow keys / WASD, Space to pause (web). Keys are ignored inside text inputs and page scrolling is blocked.

## 7. Project Structure
```
App.tsx           app start, wraps the Context providers
src/components    Chicken, GameBoard, Overlays, UI parts
src/screens       all screens
src/navigation    stack + tab navigation
src/contexts      Auth, Player, Game, Settings
src/firebase      Firebase setup
src/services      Firestore functions
src/game          game rules (engine.ts) and keyboard hook
src/types         shared TypeScript types (profile, game, navigation)
src/utils         theme and responsive hook
firestore.rules   Firestore security rules
```

## 8. Firebase Configuration
1. Create a project at https://console.firebase.google.com.
2. Enable **Authentication > Email/Password**.
3. Create a **Firestore Database**.
4. Add a **Web app** and copy its config values.
5. Copy `.env.example` to `.env` and fill the values.
6. In Firestore > Rules paste the content of `firestore.rules` and publish.

Collections: `users/{uid}` (private profile), `gameSessions/{id}` (private history), `leaderboard/{uid}` (public name + best score only).

## 9. Installation
```
npm install
cp .env.example .env     # then fill in your Firebase values
```

## 10. Validate changes
```
npm run typecheck
npm test
```

The game-engine tests compile the TypeScript engine into a temporary directory,
run the tests with Node's built-in test runner, and remove the temporary output.

## 11. Run on Android

```
npx expo start
```
Scan the QR code with Expo Go, or press `a` for an Android emulator.

## 12. Run on Web
```
npx expo start --web
```

## 13. Android APK Build
```
npm install -g eas-cli
eas login
eas build:configure
eas build -p android --profile preview
```
Add your `.env` values as EAS environment variables first (`eas env:create`) so the build can reach Firebase. Download the APK from the link EAS prints.

## 14. Web Build
```
npx expo export -p web
```
Upload the `dist` folder to Firebase Hosting, Netlify or Vercel (for Firebase Hosting: `firebase init hosting`, public directory `dist`, single-page app yes, then `firebase deploy`).
