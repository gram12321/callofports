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

## Documentation ownership

| Document | Owns |
|---|---|
| [CONTEXT.md](docs/WorkingDocs/CONTEXT.md) | Confirmed shared terms. |
| [design.md](docs/WorkingDocs/design.md) | Approved product direction and open design questions. |
| [gameflow.md](docs/WorkingDocs/gameflow.md) | Designed or implemented rules, ordering, state ownership, and persistence behavior, labeled by status. |
| [PROJECT_INFO.md](docs/WorkingDocs/PROJECT_INFO.md) | Verified repository contents, stack decision, commands, and implementation status. |
| [documentation-and-tools.md](docs/WorkingDocs/research/documentation-and-tools.md) | Comparative documentation and tooling practices, evidence, and recommendations. |

Keep proposals, approved decisions, and implemented facts distinct. Verify implementation claims against source. Do not create version-history entries without a reviewed commit.
