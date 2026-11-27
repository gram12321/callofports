# Project Information

Verified checkout inventory and current project decisions. The root [readme.md](../../readme.md) defines documentation ownership.

## Current status

- The checkout contains an Expo Router application with an initial in-memory ship purchase and cargo delivery loop, project documentation, agent guidance, and skills.
- `package.json` and `package-lock.json` define the runtime dependencies. The installed versions include Expo 54.0.38, Expo Router 6.0.24, React Native 0.81.5, React Native Paper 5.15.5, Zustand 5.1.0, and Expo SQLite 16.0.10.
- The selected stack is now present in the app scaffold: Expo, React Native, TypeScript, Expo Router, React Native Paper, Zustand, and Expo SQLite.
- `app/_layout.tsx` provides an Expo Router stack with React Native Paper's provider. `app/index.tsx` renders the first ship purchase and cargo delivery loop.
- The browser gameplay screen embeds a PixiJS map driven by the active voyage. The separate route explorer remains at `/world-map`; Android map integration is not implemented.
- Expo Go on Android must be compatible with SDK 54. Expo's Android download selector is at [expo.dev/go](https://expo.dev/go); see [Expo Go version mismatch guidance](https://docs.expo.dev/troubleshooting/expo-go-version-mismatch/).
- Expo web is configured as an optional development preview, not a web release target. No Android device is currently attached for native verification.

## Commands and verification

| Command | Purpose | Status |
|---|---|---|
| `npm install` | Install locked dependencies. | Completed; 804 packages installed. |
| `npm ci` | Reproduce the locked dependency installation from `package-lock.json`. | Passed in this task. |
| `npm start` | Start the Expo development server for Expo Go. | Passed; started Metro on localhost:8081 with `CI=1`. |
| `npm run android` | Start Expo targeting an attached Android device. | Script is defined but not run; no Android device is attached. |
| `npm run web` | Start the optional web development preview. | Script is defined but not run directly. The web route was verified using the Expo server; this is a development preview, not a release target. |
| `npm run typecheck` | Run TypeScript without emitting files. | Passed. |
| `npm run test:map` | Run focused geographic routing and gameplay integration tests. | Passed. |
| `npm run generate:map` | Regenerate the Natural Earth land mask. | Added for the map prototype. |
| `npx expo install --check` | Check Expo package compatibility. | Passed. |
| `npx expo config --type public` | Resolve the public Expo configuration. | Passed. |

`npm audit` reported 17 dependency advisories (12 moderate and 5 high). One runtime-relevant high-severity path is `expo-router` → `query-string` → `decode-uri-component`. npm's recommended router fix requires a major Expo SDK change, and the safety of an override was not established, so no automatic fix or override was applied. No app fix is claimed. There is no release-build script in `package.json`.

The Android JavaScript bundle compiled 1,293 modules and returned HTTP 200. The web preview mounted one blank root with no console or page errors. These checks confirm bundle compilation and the web route only; native rendering on an Android device remains unverified because no device is attached. The Expo development server was stopped after the smoke check.

Update this page only from verified repository contents. Do not infer modules, routes, scripts, app versions, or release configuration from the stack choice.
