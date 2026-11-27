# Callofports

Callofports is a mobile-first, local-first, single-player Android ship transport economy simulation. The in-memory ship purchase and cargo delivery loop includes player-controlled time and a browser gameplay map on the home screen.

The browser gameplay map uses PixiJS and follows the active voyage. A separate route explorer remains available at `/world-map`. See [gameflow](docs/WorkingDocs/gameflow.md) for its data and limitations.

## Approved direction

- Target Android first, with portrait-phone interaction as the baseline.
- Use Expo, React Native, TypeScript, Expo Router, React Native Paper, Zustand, and Expo SQLite.
- Keep React Native presentation, deterministic game rules, in-memory state, and SQLite access in separate ownership areas.
- Keep code-owned domain catalogues, balance values, and deterministic configuration in the relevant domain's named `*Constants.ts` module.
- Defer accounts, backend services, cloud sync, iOS, and web release unless explicitly approved.
- When a persisted shape changes, version the current save deliberately; older saves may be discarded. Do not add compatibility or migration layers unless explicitly approved.

These stack and release decisions do not substitute for implementation evidence. The current implemented loop is tracked in [project status](docs/WorkingDocs/PROJECT_INFO.md) and [gameflow](docs/WorkingDocs/gameflow.md). See [design direction](docs/WorkingDocs/design.md), [shared terms](docs/WorkingDocs/CONTEXT.md), and [development research](docs/WorkingDocs/research/documentation-and-tools.md).

## Run the app

Install dependencies and start Expo:

```sh
npm ci
npm start
```

Open the QR code with Expo Go on an Android phone. This app uses Expo SDK 54, so install an Expo Go version compatible with SDK 54 if prompted; Expo provides the Android SDK 54 build at [expo.dev/go](https://expo.dev/go). See Expo's [Expo Go version mismatch guidance](https://docs.expo.dev/troubleshooting/expo-go-version-mismatch/). Native on-device rendering has not yet been checked because no Android device is attached.

For an Android device connected to the development computer, `npm run android` starts Expo targeting Android. `npm run web` starts the optional web development preview; it is for development checks and is not a web release target. Run `npm run typecheck` for the TypeScript check. Earlier web-preview and Android-bundle checks verified only the former blank screen; the gameplay screen has not yet been checked on a device or in a running preview. The `npm start` script was also run and started Metro successfully. The `npm run web` wrapper script itself has not been run directly.

## Download an Android preview APK

The manually dispatched [Build Callofports Android APK workflow](.github/workflows/android-apk.yml) builds an internal-distribution APK and uploads it as the `callofports-android-apk` Actions artifact. This is a sideloadable preview for testing, not a Play Store release.

Before dispatching it, the repository owner must create an Expo access token and add it as the repository Actions secret `EXPO_TOKEN` (Settings → Secrets and variables → Actions → New repository secret). Callofports is linked to the EAS project [`@gram123/callofports`](https://expo.dev/accounts/gram123/projects/callofports), and the preview profile uses EAS-managed Android signing credentials. The current provisional Android application ID is `com.callofports.app`. Keep owner access to the EAS project and a secure backup of the signing materials: later APKs need the same application ID and signing key to update an existing installation. Android also requires a higher `versionCode` for an update. The current workflow does not increment `versionCode`, so signing continuity alone does not guarantee that a later APK can upgrade an installed one. Losing or replacing the key can also prevent in-place upgrades. Expo explains [programmatic access and project linking](https://docs.expo.dev/accounts/programmatic-access/), [local EAS builds](https://docs.expo.dev/build-reference/local-builds/), and [Android signing credential security](https://docs.expo.dev/app-signing/security/).

After the workflow is available on GitHub, open Actions, select **Build Callofports Android APK**, choose a trusted branch, and select **Run workflow**. When it succeeds, open the run and download `callofports-android-apk`; extract the ZIP and install its `.apk` on an Android device, allowing installs from the app used to open it if Android asks. GitHub requires the downloader to be signed in with repository read access, including for a public repository; artifacts are retained for 30 days by this workflow. See GitHub's [artifact download instructions](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/download-workflow-artifacts).

The GitHub repository is public. Keep Expo tokens, keystores, and passwords out of source and logs; review workflow changes and use a trusted branch when dispatching because the workflow receives `EXPO_TOKEN`. Fork pull-request workflows do not receive repository secrets, but public workflow source and logs are visible. The repository secret has not yet been configured; no GitHub workflow run, APK download, or native installation/launch has been verified.

## Documentation ownership

| Document | Owns |
|---|---|
| [CONTEXT.md](docs/WorkingDocs/CONTEXT.md) | Confirmed shared terms. |
| [design.md](docs/WorkingDocs/design.md) | Approved product direction and open design questions. |
| [gameflow.md](docs/WorkingDocs/gameflow.md) | Designed or implemented rules, ordering, state ownership, and persistence behavior, labeled by status. |
| [PROJECT_INFO.md](docs/WorkingDocs/PROJECT_INFO.md) | Verified repository contents, stack decision, commands, and implementation status. |
| [documentation-and-tools.md](docs/WorkingDocs/research/documentation-and-tools.md) | Comparative documentation and tooling practices, evidence, and recommendations. |

Keep proposals, approved decisions, and implemented facts distinct. Verify implementation claims against source. Do not create version-history entries without a reviewed commit.
