# Project Information

Verified checkout inventory and implementation status. The [documentation workflow](documentation-workflow.md) defines document ownership; the root [readme.md](../../readme.md) is the project entry point.

## Current status

- The checkout contains an Expo Router application with a local-first fleet, cargo delivery and browser gameplay-map loop, project documentation, agent guidance, and skills.
- `package.json` and `package-lock.json` define the runtime dependencies. The installed versions include Expo 54.0.38, Expo Router 6.0.24, React Native 0.81.5, React Native Paper 5.15.5, Zustand 5.1.0, and Expo SQLite 16.0.10.
- The selected stack is now present in the app scaffold: Expo, React Native, TypeScript, Expo Router, React Native Paper, Zustand, and Expo SQLite.
- `app/_layout.tsx` provides Expo Router tabs with React Native Paper's provider and gates first launch through `app/welcome.tsx`. `app/profile.tsx` manages the company name, home port, and local game reset; the player menu is in `ui/TopBar.tsx`. `app/vessels.tsx` supports purchasing three vessel types and per-vessel cargo/voyage management; `app/index.tsx` renders the cargo board and fleet map.
- The browser gameplay screen embeds a PixiJS map showing the owned fleet and its active voyages. The separate route explorer remains at `/world-map`; Android map integration is not implemented.
- `game/core` separates cargo, country, port, vessel, fuel, finance and time catalogues and types from domain operations and queries. `simulationOperations.ts` coordinates voyage progress, mayday recovery and arrivals; `useGameStore.ts` connects domain commands to runtime state and local persistence.
- Expo Go on Android must be compatible with SDK 54. Expo's Android download selector is at [expo.dev/go](https://expo.dev/go); see [Expo Go version mismatch guidance](https://docs.expo.dev/troubleshooting/expo-go-version-mismatch/).
- Expo web is configured as an optional development preview, not a web release target. No Android device is currently attached for native verification.
- The Android package identity remains the provisional `com.callofports.app`. `app.json` links the app to EAS project `@gram123/callofports` (`1b4c9985-b7a3-496a-a491-2cf7af2e8e4c`). `eas.json` defines an internal preview APK using EAS-managed remote credentials; Expo CLI reported that an Android keystore was created for this project. No credential material was copied into the repository.
- `.github/workflows/android-apk.yml` is a manual-only (`workflow_dispatch`) GitHub Actions workflow. It pins Node 20 and Java 17, checks for Android SDK/NDK, runs `npm ci`, builds locally with the EAS `preview` profile, and uploads `callofports-android-apk` with a 30-day retention. These runner checks and build steps have not run on GitHub yet. The repository Actions secret `EXPO_TOKEN` is not configured, so an owner must add it before dispatch.
- The GitHub repository is public. Workflow source and logs are visible; dispatch only from a trusted branch and do not print or commit tokens, keystores, or passwords. GitHub does not pass repository secrets to fork pull-request workflows. Artifact download requires a signed-in GitHub user with repository read access, even for a public repository.
- Preserve access to the Expo project and its managed Android signing key. The application ID and signing identity must remain consistent for future APKs to update an existing installation; losing or replacing the key can prevent in-place updates. The APK is for direct installation and is not a Play Store release.
- Signing continuity alone does not guarantee an update: Android requires the new APK's `versionCode` to be higher than the installed version. The workflow does not currently configure automatic version-code increments, so future update builds need an explicit version-code increase.

## Commands and verification

| Command | Purpose | Status |
|---|---|---|
| `npm install` | Install locked dependencies. | Completed; 804 packages installed. |
| `npm run android` | Start Expo targeting an attached Android device. | Script is defined but not run; no Android device is attached. |
| `npm run web` | Start the optional web development preview. | Script is defined but not run directly. The web route was verified using the Expo server; this is a development preview, not a release target. |
| `npm run typecheck` | Run TypeScript without emitting files. | Passed. |
| `npm run test:map` | Run focused geographic routing and gameplay integration tests. | Passed. |
| `npm run generate:map` | Regenerate the Natural Earth land mask. | Added for the map prototype. |
| `npx expo install --check` | Check Expo package compatibility. | Passed. |
| `npx expo config --type public` | Resolve the public Expo configuration. | Passed. |
| `npx eas-cli@latest project:info --non-interactive` | Confirm the linked EAS project. | Passed; project `@gram123/callofports`, ID `1b4c9985-b7a3-496a-a491-2cf7af2e8e4c`. |
| `npx eas-cli@latest config -p android -e preview --json --non-interactive` | Resolve the Android preview profile. | Passed; internal APK using remote credentials. |
| GitHub Actions `Build Callofports Android APK` | Manually build and upload a signed internal APK. | Workflow/profile are configured locally; no GitHub run yet. Requires repository secret `EXPO_TOKEN`. |

`npm audit` reported 17 dependency advisories (12 moderate and 5 high). One runtime-relevant high-severity path is `expo-router` → `query-string` → `decode-uri-component`. npm's recommended router fix requires a major Expo SDK change, and the safety of an override was not established, so no automatic fix or override was applied. No app fix is claimed. There is no release-build script in `package.json`.

The Android JavaScript bundle compiled 1,293 modules and returned HTTP 200. The web preview mounted one blank root with no console or page errors. These checks confirm bundle compilation and the web route only; native rendering on an Android device remains unverified because no device is attached. The Expo development server was stopped after the smoke check.

Expo project linking and remote Android signing credential creation were performed for the EAS project above. The GitHub `EXPO_TOKEN` secret is still absent. Independent workflow review confirmed the configured GitHub runner image has the expected Android SDK/NDK paths, and a Node YAML parser validated the manual trigger and required workflow settings. No GitHub Actions run has exercised those runner checks or produced an APK. No artifact download, Android install, or native launch has been verified. GitHub's default artifact retention can vary by repository settings, but this workflow explicitly sets 30 days. See the root [readme.md](../../readme.md#download-an-android-preview-apk) for owner setup and download steps.

Update this page only from verified repository contents. Do not infer modules, routes, scripts, app versions, or release configuration from the stack choice.
