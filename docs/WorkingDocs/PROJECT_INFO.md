# Project Information

This page inventories the current checkout and its supplementary commands. Product decisions belong in [design.md](design.md), implemented gameplay belongs in [gameflow.md](gameflow.md), and document ownership is defined in the [documentation workflow](documentation-workflow.md).

## Repository layout

| Area | Location | Contents |
|---|---|---|
| App routes | `app/` | Expo Router screens and layout, including vessel management and Shippedia. See [gameflow.md](gameflow.md) for implemented behavior. |
| Game rules | `game/core/` | Typed game state, deterministic rules, and calculations. |
| Runtime state | `game/state/` | Zustand game store and commands. |
| Local saves | `game/persistence/` | Expo SQLite and browser localStorage adapters. |
| Navigation | `game/navigation/` | Port-route calculations and bundled route data. |
| Maps | `map/` | Gameplay and route-map rendering, plus map tests. |
| Shared UI | `ui/` | Reusable app screens and presentation components. |
| Generation tools | `scripts/` | Land-mask and port-route generation. |
| Maritime source | `third_party/searoute/` | SeaRoute network source and licence notices. |

## Supplementary commands

The root [readme.md](../../readme.md) has the basic install and start commands. These additional scripts are defined in `package.json`:

| Command | Purpose |
|---|---|
| `npm run android` | Start Expo targeting an attached Android device. |
| `npm run web` | Start the Expo web preview. |
| `npm run typecheck` | Run TypeScript without emitting files. |
| `npm run test:map` | Run the map and routing tests. |
| `npm run generate:map` | Regenerate the Natural Earth land mask. |
| `npm run generate:routes` | Regenerate bundled port routes. |
| `npm run check:routes` | Check whether bundled port routes match their inputs. |

## Android preview

The manual [`Build Callofports Android APK` workflow](../../.github/workflows/android-apk.yml) uses the EAS `preview` profile in [`eas.json`](../../eas.json) to build an internal APK with remote credentials. It checks bundled routes, reads the repository Actions secret `EXPO_TOKEN`, and uploads an artifact named `callofports-android-apk` with 30-day retention. The Expo project ID is recorded in [`app.json`](../../app.json).

See the root [readme.md](../../readme.md#android-preview-apk) for the workflow entry point and artifact download link. A configured workflow is not evidence that a hosted build, download, Android install, or launch has succeeded; record such results with their date in the task or release record that performed the check.
