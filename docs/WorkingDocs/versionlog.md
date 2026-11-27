# Callofports Version Log

## Instructions for AI agents

This file records meaningful, reviewed Callofports changes for release history. Do not update it during routine implementation or documentation work. Before every commit or merge that a human directly requests or authorizes, update this log with the actual meaningful changes included and ensure the commit or merge includes the update. This requirement does not grant commit or merge authorization: agents must not commit or merge without a separate direct human request or authorization. The human owns commits; do not create or amend commits merely to maintain this log.

Use committed changes as evidence. Review each included commit's patch with `git show --no-color <commit>` and verify every behavior claim against the changed files. Do not infer functionality from commit subjects. Include only meaningful features, refactors, balancing changes, architecture changes, major fixes, or substantial documentation restructures. Skip routine cleanup, formatting, and minor wording changes.

Put newest entries immediately below these instructions, in reverse chronological order. Group changes only when they form one logical change and review each included patch. For a pre-commit or pre-merge update, identify the planned commit by its exact subject or the merge source because its hash does not exist yet; never invent a hash. Record the date and aggregate insertions/deletions available from the reviewed diff. Keep entries concise and factual; include file paths and why changes matter. Use `NEW FILE` and `REMOVED` markers exactly when applicable. Include actual committed or merged changes, not unrelated uncommitted work.

### Entry format

```md
## Version <tag or unversioned> - <short title>
**Date:** YYYY-MM-DD | **Commit(s):** <hash, planned commit subject, or merge source> | **Stats:** +<insertions> / -<deletions>

### Summary
- 1–3 bullets describing intent and outcome.

### Changes
- `path/to/file.ts` - what changed and why it matters.
- **NEW FILE:** `path/to/newFile.ts` (<line count> lines) - purpose.
- **REMOVED:** `path/to/oldFile.ts` - reason removed or replaced.

### Notes
- Relevant limitations or follow-up notes.
```

## Version 0.00101 - Vessel management and admin tools
**Date:** 2026-11-27 | **Commit(s):** merge `e994f2c8524a2427f04f5fc26c5b4902d068c7f9` (`0.00101 VEssel ui update`) | **Stats:** +150 / -39

### Summary
- Improved vessel purchase and voyage interactions with a selectable purchase flow.
- Added a development-only local web admin dashboard for adjusting the player balance.
- Refined the top bar to combine time controls, player menu, and compact status badges.

### Changes
- `app/vessels.tsx` and `game/core/gameRules.ts` - update vessel purchase and sailing interactions and rules.
- `app/admin.tsx` and `ui/adminAccess.ts` - add localhost-only development tools for balance adjustment.
- `ui/TopBar.tsx`, `game/state/useGameStore.ts`, and `app/_layout.tsx` - connect the updated controls, store action, and hidden admin route.

### Notes
- Resolved `app/index.tsx` by retaining the new `HomeScreen` route introduced by the first merge.
## Version 0.0010 - Gameplay and cargo board refresh
**Date:** 2026-11-27 | **Commit(s):** merge `3c60fe7db613597789fc21cb221e37473643b060` (`0.0010 Main UI update`) | **Stats:** +311 / -149

### Summary
- Added dedicated home and cargo-board routes, with shared cargo-board filters and selection state.
- Expanded map previews for cargo origins, destinations, and route selection; added bundled port-route generation and related route configuration.
- Updated route initialization and save handling alongside the new gameplay flow.

### Changes
- `app/`, `ui/`, and `map/` - split home and cargo-board screens and connect offer selection and route previews.
- `game/navigation/`, `scripts/generate-port-routes.ts`, and `game/core/gameConstants.ts` - add bundled route data and deterministic route configuration.
- `game/state/useGameStore.ts`, `game/persistence/gameSave.ts`, and `docs/WorkingDocs/gameflow.md` - adjust route state, save handling, and documented gameplay behavior.
- `.github/workflows/android-apk.yml` and `package.json` - update route-data generation workflow and command configuration.

### Notes
- Based on the reviewed branch diff and commit `0.0010 Main UI update`.
## Version 0.0006 - Offer generation
**Date:** 2026-11-27 | **Commit(s):** 4279068f2924d1a5f25caf46344eb851077885c3 | **Stats:** +421 / -107

### Summary
- Reworked cargo offers around port and country economy values, with scheduled refreshes and seeded selection.
- Added offer deadlines, expiry, and late-delivery payout reduction.

### Changes
- `game/core/cargoEconomy.ts`, `game/core/gameConstants.ts`, and `game/core/gameRules.ts` - generate economy-weighted offers and apply delivery timing and payout rules.
- `game/persistence/gameSave.ts` and `game/state/useGameStore.ts` - persist the expanded economy and offer state.
- `ui/CargoBoard.tsx` and `app/index.tsx` - show offer deadlines, quotes, and delivery status.

### Notes
- Commit subject: `0.0006 Offer generation`.

## Version 0.0005 - Refactor game rules and persistence
**Date:** 2026-11-27 | **Commit(s):** 571915ae9730212578a1dc6a4a44ae63aa49c77b | **Stats:** +145 / -48

### Summary
- Extracted cargo generation and voyage-duration calculations from the central game rules module.
- Added local save, load, and reset handling for web storage and Expo SQLite.

### Changes
- `game/core/cargoEconomy.ts`, `game/core/voyageCalculations.ts`, and `game/core/gameRules.ts` - separate cargo generation and voyage calculations from game commands.
- `game/persistence/gameSave.ts` and `game/state/useGameStore.ts` - persist runtime state and expose port and country economy setters.

### Notes
- Commit subject: `0.0005 Refactor gamerules and persistance`.

## Version 0.004 - UI map and playable test locations
**Date:** 2026-11-27 | **Commit(s):** 26531a8365b9aae41519b780f39067a1985a0908 | **Stats:** +1,688 / -87

### Summary
- Added water-route preparation and a browser gameplay map for the vessel and voyage.
- Expanded the playable screen with player-controlled time, voyage status, and a reusable cargo board.

### Changes
- `game/navigation/`, `map/`, and `scripts/generate-land-mask.cjs` - prepare routes over generated land/water data and render the browser map.
- `app/index.tsx`, `ui/CargoBoard.tsx`, and `ui/TopBar.tsx` - connect map, cargo, ship, and time controls to gameplay state.
- `map/gameplay.test.ts` and `map/navigation.test.ts` - cover map behavior and navigation.

### Notes
- Commit subject: `0.004. UI map, and playable testlocations`. Android gameplay-map integration remained unimplemented.

## Version 0.00031 - Time control and cargo board
**Date:** 2026-11-27 | **Commit(s):** fd9fcdde47844799edf537184a6ad73356768d49 | **Stats:** +397 / -41

### Summary
- Added player-controlled time advancement and travel that completes on arrival.
- Moved cargo offers into a filterable and sortable cargo board.

### Changes
- `game/core/gameRules.ts`, `game/core/gameTypes.ts`, and `game/state/useGameStore.ts` - track voyage progress and advance the game clock.
- `ui/CargoBoard.tsx`, `ui/TopBar.tsx`, and `app/index.tsx` - present cargo offers, ship status, and time controls.

### Notes
- Commit subject: `0.00031 timecontrol, and cargoUIelement`.

## Version 0.0003 - Initial game loop
**Date:** 2026-11-26 | **Commit(s):** f276737d90b94af0c1a29474f55541eb0a814e85 | **Stats:** +261 / -13

### Summary
- Added the first ship-purchase, cargo-acceptance, voyage, and delivery loop.
- Introduced typed game state, seeded cargo offers, and route-backed distances.

### Changes
- `game/core/gameRules.ts`, `game/core/gameTypes.ts`, and `game/state/useGameStore.ts` - define game commands and runtime state.
- `app/index.tsx` - expose the initial playable loop.
- `docs/WorkingDocs/gameflow.md` and `docs/WorkingDocs/CONTEXT.md` - record implementation and shared terms.

### Notes
- Commit subject: `0.0003 Initial game loop`.

## Version 0.0002a - Android APK workflow
**Date:** 2026-11-26 | **Commit(s):** 10fa7fa8b11ca5325ce258377377cf0db8b94928 | **Stats:** +149 / -4

### Summary
- Added a manually dispatched Android preview APK workflow and its EAS configuration.

### Changes
- `.github/workflows/android-apk.yml`, `eas.json`, and `app.json` - configure the internal Android preview build.
- `readme.md` and `docs/WorkingDocs/PROJECT_INFO.md` - document workflow setup and status.

### Notes
- Commit subject: `0.0002a apk flow`.

## Version 0.0002 - Callofports scaffold and documentation cleanup
**Date:** 2026-11-26 | **Commit(s):** 9f7a1500a35e505a204d43a2f2ed0cdf3da2f258 | **Stats:** +10,967 / -3,923

### Summary
- Replaced inherited Industri Clicker project guidance with Callofports-specific entry documentation and an Expo application scaffold.
- Removed inherited plans and working documents that were not current Callofports authority.

### Changes
- `app/`, `app.json`, `package.json`, and `package-lock.json` - establish the Callofports Expo Router application and dependencies.
- `readme.md` and `docs/WorkingDocs/` - refocus project documentation on Callofports.
- `.github/workflows/android-apk.yml` - remove the inherited Industri Clicker workflow before the Callofports workflow was added in `0.0002a`.

### Notes
- Commit subject: `0.0002 Cleaned docs`.

## Version 0.0001 - Inherited project documentation
**Date:** 2026-11-26 | **Commit(s):** e0b05f4c89f0ccd6b4213d86e27f434754760488 | **Stats:** +6,888 / -0

### Summary
- Added inherited mobile-game project guidance, working documents, plans, and reusable skills as the starting repository content.

### Changes
- `AGENTS.md`, `CLAUDE.md`, `readme.md`, `docs/WorkingDocs/`, `docs/plans/`, and `skills/` - introduce the initial project guidance and documentation set.
- `.github/workflows/android-apk.yml` - add the initial Android build workflow.

### Notes
- Commit subject: `0.0001 Inherritage docs`. The inherited material was later refocused or removed in `0.0002`.
