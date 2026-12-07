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

## Version unversioned - Document offer generation balance
**Date:** 2026-12-08 | **Commit(s):** planned `Document offer generation balance` | **Stats:** +4 / -3 (excluding log changes)

### Summary
- Record why the wealth multiplier is kept and clarify that halving market volume remains an unresolved balance decision.
- Explain the daily-rate interpretation and the current Rotterdam example in the gameplay rules.

### Changes
- `docs/WorkingDocs/design.md` - preserve the intended wealth baseline and record the open offer-volume balance question.
- `docs/WorkingDocs/gameflow.md` - document the current formula, exponential arrival schedule, and example rate.

## Version 0.0016 - Vessel operations and Shippedia
**Date:** 2026-12-08 | **Commit(s):** `6202dfb`; merge source `agents/lets-give-the-vessels-a-need-for-fuel` | **Stats:** +2,180 / -599 (excluding this log entry)

### Summary
- Expanded vessel operations with weight-aware sailing, fuel use and paid refuelling, mayday recovery, and condition-based maintenance.
- Added Shippedia as an in-game guide to current rules and reorganized core logic around domain ownership.

### Changes
- `game/core/vessel/`, `game/core/voyage/`, `game/core/fuel/`, `game/core/simulation/`, `game/persistence/gameSave.ts`, and `game/state/useGameStore.ts` - implement vessel weight, speed and fuel calculations, fuel pricing, voyage progress, mayday recovery, wear, and maintenance state.
- `app/vessels.tsx`, `ui/TopBar.tsx`, and `app/_layout.tsx` - expose vessel operations, finance navigation, and Shippedia navigation.
- **NEW FILE:** `app/shippedia.tsx` - add a searchable, expandable in-game reference.
- **NEW FILE:** `ui/shippediaContent.ts` - derive Shippedia explanations and game figures from current constants.
- **NEW FILE:** `game/core/vessel/vesselWear.ts` - calculate sailing wear and structural condition.
- **NEW FILE:** `game/core/vessel/maintenanceOperations.ts` and `game/core/vessel/maintenanceConstants.ts` - calculate affordable repair costs and apply vessel maintenance.
- `game/core/`, `tests/`, `docs/WorkingDocs/design.md`, and `docs/WorkingDocs/gameflow.md` - organize domain modules and tests, and record the implemented rules.

### Notes
- Android layout and interaction have not been verified on a device or emulator.

## Version unversioned - Clean up documentation ownership
**Date:** 2026-11-28 | **Commit(s):** planned `Clean up documentation ownership` | **Stats:** +57 / -74 (excluding log changes)

### Summary
- Clarify which documents own project decisions, implemented behavior, repository inventory, and historical evidence.
- Remove duplicated and stale current-state descriptions so readers can follow the documentation index to one source of truth.

### Changes
- `readme.md`, `docs/WorkingDocs/documentation-workflow.md`, and `docs/WorkingDocs/PROJECT_INFO.md` - make the workflow the documentation index and keep the project inventory focused on current repository facts.
- `docs/WorkingDocs/CONTEXT.md` and `skills/mobilegamedev-gram/SKILL.md` - remove stale glossary statements and direct product decisions to their approved owner.
- `docs/WorkingDocs/versionlog.md` - replace historical branch labels with verified commit hashes.

### Notes
- Documentation links and anchors plus `git diff --check` were checked; app tests were not run for this documentation-only change.

## Version unversioned - Merge finance foundation
**Date:** 2026-11-27 | **Commit(s):** `c52d6e3334ffaab1b36c4d13f3c4ea8e0ab82e22` | **Stats:** +194 / -8 (excluding log changes)

### Summary
- Integrated finance reporting and vessel depreciation with the continuous cargo market and bundled routes.

### Changes
- `app/_layout.tsx` and `app/finance.tsx` - add finance navigation alongside the cargo board and show finance statements.
- **NEW FILE:** `game/core/financeCalculations.ts` (29 lines) - derives period income and depreciation outside the UI.
- **NEW FILE:** `game/core/financeCalculations.test.ts` (24 lines) - checks cash reconciliation and vessel depreciation.
- `game/core/gameRules.ts`, `game/core/gameTypes.ts`, and `game/core/gameConstants.ts` - record cash flows, including main's admin cash action, and value vessels.
- `game/persistence/gameSave.ts` and `game/state/useGameStore.ts` - save finance state while retaining main's current offer schedule and bundled routes.
- `app/vessels.tsx` - explicitly types the existing purchase selection; `docs/WorkingDocs/design.md` and `docs/WorkingDocs/gameflow.md` record the finance rules.

### Notes
- Older saves require a reset. Typecheck and focused finance and cargo-market tests passed; native UI was not verified.

## Version unversioned - Finance foundation
**Date:** 2026-11-27 | **Commit(s):** `5b0636d` | **Stats:** +149 / -6 (excluding this log entry)

### Summary
- Added finance statements, recorded cash movements, and linear vessel depreciation.

### Changes
- **NEW FILE:** `app/finance.tsx` (112 lines) - displays income, balance, and cash flow.
- `app/_layout.tsx` - adds finance navigation.
- `game/core/gameConstants.ts`, `game/core/gameTypes.ts`, and `game/core/gameRules.ts` - define vessel useful lives, finance history, and valuation.
- `game/persistence/gameSave.ts` and `game/state/useGameStore.ts` - validate and save the new state.

### Notes
- Existing saves require a reset. Typechecking was blocked by missing dependencies.

## Version Unversioned - Merge SeaRoute and cargo market
**Date:** 2026-11-27 | **Commit(s):** `e345ce185c13e109db4a5edaeb25627e1097b2ec` | **Stats:** +808 / -128

### Summary
- Merge the SeaRoute network and continuous cargo market into the updated main UI.

### Changes
- `game/navigation/`, `scripts/`, and `third_party/searoute/` - add network-based bundled routes and their source and licence.
- `game/core/`, `game/persistence/gameSave.ts`, and `game/state/useGameStore.ts` - add per-port offer scheduling and save the current market state.
- `ui/HomeScreen.tsx` - retain reset recovery on a load error.

## Version 0.0013 - Continuous cargo market and combined UI
**Date:** 2026-11-27 | **Commit(s):** `0c9c182a66ee26cb4473809f1d0f7cfd16d337cf` | **Stats:** +440 / -142 (excluding log changes)

### Summary
- Generate cargo offers at seeded per-port event times using port and country import/export values, preserving the smooth distance preference.
- Combine main's updated UI with the SeaRoute branch and retain reset recovery for incompatible saves.

### Changes
- `game/core/cargoEconomy.ts`, `game/core/gameConstants.ts`, and `game/core/gameRules.ts` - schedule offer arrivals chronologically, update market ratios, and reschedule when economy rates change.
- `game/core/gameTypes.ts`, `game/state/useGameStore.ts`, and `game/persistence/gameSave.ts` - persist the current per-port event schedule; incompatible older saves require a reset.
- **NEW FILE:** `game/core/cargoEconomy.test.ts` (120 lines) - report offer availability and turnover and check deterministic time advancement.
- `game/navigation/generatedPortRoutes.json` - refresh the source fingerprint after port economy values changed.
- `ui/HomeScreen.tsx`, `ui/TopBar.tsx`, and `map/GameplayMap.web.tsx` - incorporate main's compact header and map presentation while keeping save-error recovery.
- `docs/WorkingDocs/gameflow.md` - record the market timing and destination rules.

### Notes
- Target distance proportions describe the smooth sampling curve; available routes affect actual offers.

## Version 0.0012 - UI update
**Date:** 2026-11-27 | **Commit(s):** `69bbad1` | **Stats:** +157 / -74

### Summary
- Updated the top bar and simplified the home screen and map presentation.

### Changes
- `ui/TopBar.tsx`, `ui/HomeScreen.tsx`, and `map/GameplayMap.web.tsx` - revise navigation, time controls, and layout.
- `docs/WorkingDocs/versionlog.md` - restore missing historical entries.

## Version 0.0011 - SeaRoute network
**Date:** 2026-11-27 | **Commit(s):** `33676b7` | **Stats:** +503 / -49

### Summary
- Build bundled port routes from the Eurostat SeaRoute maritime network and reconstruct route geometry from shared segments.

### Changes
- `game/navigation/bundledPortRoutes.ts` and `game/navigation/generatedPortRoutes.json` - load distances and reconstruct shared route geometry on demand.
- **NEW FILE:** `scripts/evaluate-searoute.ts` (128 lines) and **NEW FILE:** `scripts/extract-searoute-network.py` (51 lines) - prepare the maritime network and connect ports.
- `scripts/generate-port-routes.ts`, `map/gameplay.test.ts`, and `map/routePreparation.test.ts` - regenerate and check the bundled routes.
- **NEW FILE:** `third_party/searoute/NOTICE.md` (27 lines), **NEW FILE:** `third_party/searoute/LICENSE` (190 lines), **NEW FILE:** `third_party/searoute/license.json` (1 line), and **NEW FILE:** `third_party/searoute/marnet_plus_20km.gpkg` (binary) - include source and licensing information.
- `app/profile.tsx` and `docs/WorkingDocs/gameflow.md` - expose the route licence and describe the routing limitations.

## Version 0.00101 - Vessel management and admin tools
**Date:** 2026-11-27 | **Commit(s):** `1289b1afc0e1ebe5139e2f591c1b00f4352cacc9` | **Stats:** +150 / -39 (excluding log changes)

### Summary
- Improved vessel purchase and voyage interactions with a selectable purchase flow.
- Added a development-only local web admin dashboard for adjusting the player balance.
- Refined the top bar to combine time controls, player menu, and compact status badges.

### Changes
- `app/vessels.tsx` and `game/core/gameRules.ts` - update vessel purchase and sailing interactions and rules.
- **NEW FILE:** `app/admin.tsx` (32 lines) - development balance dashboard.
- **NEW FILE:** `ui/adminAccess.ts` (7 lines) - restrict dashboard access to local web development.
- `ui/TopBar.tsx`, `game/state/useGameStore.ts`, and `app/_layout.tsx` - connect the updated controls, store action, and hidden admin route.

### Notes
- Resolved `app/index.tsx` by retaining the new `HomeScreen` route introduced by the first merge.
## Version 0.0010 - Gameplay and cargo board refresh
**Date:** 2026-11-27 | **Commit(s):** 3c60fe7db613597789fc21cb221e37473643b060 | **Stats:** +133 / -85

### Summary
- Split the home and cargo board into dedicated navigation routes.
- Connected cargo selection and filters to map previews for offer origins, destinations, and routes.

### Changes
- `app/_layout.tsx` and `app/index.tsx` - add a Cargo Board tab and route Home through its screen module.
- **NEW FILE:** `app/cargo-board.tsx` (1 line) - register the Cargo Board screen route.
- **NEW FILE:** `ui/HomeScreen.tsx` (66 lines) - own the main gameplay screen.
- **NEW FILE:** `ui/CargoBoardScreen.tsx` (43 lines) - own the cargo board route and its shared selection/filter state.
- `ui/CargoBoard.tsx` - coordinate offer selection, filtering, and acceptance across the screens.
- `map/GameplayMap.web.tsx` and `map/WorldMapScene.web.ts` - preview selected offer endpoints and route.

## Version 0.0009 - Bundled port route calculations
**Date:** 2026-11-27 | **Commit(s):** e7203340f141ec9331cf0ab01e9c7d5c18f19486 | **Stats:** +188 / -74

### Summary
- Added generated bundled port-route data and a check that detects stale generated routes.
- Added route data validation to the Android APK workflow and connected offer selection to map previews.

### Changes
- **NEW FILE:** `scripts/generate-port-routes.ts` (43 lines) - generate or check the bundled port-route catalog.
- **NEW FILE:** `game/navigation/bundledPortRoutes.ts` (13 lines) and `game/navigation/generatedPortRoutes.json` (1 line) - provide generated route data to the app.
- `.github/workflows/android-apk.yml`, `package.json`, and `game/navigation/navigationConstants.ts` - validate route data and expose its generation/check commands.
- `app/index.tsx`, `map/GameplayMap.tsx`, `map/GameplayMap.web.tsx`, `map/WorldMapScene.web.ts`, and `game/state/useGameStore.ts` - integrate bundled route state and offer previews.

### Notes
- Commit subject: `0.0009 More ports, prebuild route calculations`.

## Version 0.0008 - Company profile, fleet, and economy
**Date:** 2026-11-27 | **Commit(s):** cd4ffd6583b17317de0a83608240cd7528cd8c66 | **Stats:** +731 / -265

### Summary
- Added first-launch company and home-port setup, plus profile management.
- Expanded vessel ownership and cargo handling and updated economy and route behavior for the fleet.

### Changes
- **NEW FILE:** `app/welcome.tsx` (36 lines) and `app/profile.tsx` (48 lines) - collect and manage company identity and home port.
- **NEW FILE:** `ui/HomePortPicker.tsx` (51 lines) - select the player home port.
- **NEW FILE:** `map/routePreparation.test.ts` (15 lines) - cover route preparation.
- `game/core/gameRules.ts`, `game/core/gameTypes.ts`, `game/core/gameConstants.ts`, and `game/core/voyageCalculations.ts` - support vessel types, fleet commands, and related game rules.
- `game/state/useGameStore.ts` and `game/persistence/gameSave.ts` - track and persist profile and fleet state.
- `game/navigation/`, `map/`, `ui/CargoBoard.tsx`, and `ui/TopBar.tsx` - update route behavior and fleet-facing screens.

### Notes
- Commit subject: `0.0008 Profile, more vessels, cargo economy`.

## Version 0.0007a - Commit and version log workflow
**Date:** 2026-11-27 | **Commit(s):** 8c10c58febe80970ecf74fe8cae69d871ae169b2 | **Stats:** +4 / -4

### Summary
- Clarified that human authorization is required for commits and merges and that authorized changes must include an accurate version-log update.

### Changes
- `AGENTS.md` and `docs/WorkingDocs/versionlog.md` - establish the commit authorization and version-history workflow.

### Notes
- Commit subject: `0.0007a docs`.

## Version 0.0007 - Cargo amounts and partial loads
**Date:** 2026-11-27 | **Commit(s):** d9bce85e5e16a54fdc29063f3af9cf77cbe83e26 | **Stats:** +42 / -17

### Summary
- Added cargo tonnage to offers and allowed a vessel to accept the quantity it can carry.
- Changed cargo-board value comparisons from payout per distance to payout per ton.

### Changes
- `game/core/cargoEconomy.ts`, `game/core/gameConstants.ts`, `game/core/gameTypes.ts`, and `game/core/gameRules.ts` - define offer quantities and load cargo within vessel capacity.
- `ui/CargoBoard.tsx` and `app/vessels.tsx` - display and compare cargo quantities and remaining load.
- `game/persistence/gameSave.ts` and `docs/WorkingDocs/gameflow.md` - persist and document the quantity behavior.

### Notes
- Commit subject: `0.0007 Cargo amounts and partial loads`.

## Version Unversioned - Restore project documentation and save guidance
**Date:** 2026-11-27 | **Commit(s):** df2eda0b7fb9fe9e35ca6b984d5936eab382d8c1 | **Stats:** +256 / -80

### Summary
- Restored the project documentation and version history after an earlier cleanup.
- Clarified documentation ownership and current product/save guidance and updated local save handling.

### Changes
- `docs/WorkingDocs/CONTEXT.md`, `PROJECT_INFO.md`, `design.md`, and `gameflow.md` - restore and clarify current project guidance.
- **NEW FILE:** `docs/WorkingDocs/documentation-workflow.md` (27 lines) - assign documentation fact ownership and maintenance steps.
- **NEW FILE:** `docs/WorkingDocs/cleanup-review-prompt.md` (3 lines) - record the cleanup review prompt.
- **NEW FILE:** `docs/WorkingDocs/versionlog.md` (141 lines) - restore the reviewed project history.
- `readme.md` and `AGENTS.md` - align project entry guidance.
- `game/persistence/gameSave.ts` and `game/state/useGameStore.ts` - adjust current local save behavior.
- **NEW FILE:** `skills/toolsskills/code-cleanup/SKILL.md` (12 lines) and `skills/toolsskills/documentation-maintenance/SKILL.md` (10 lines) - document local cleanup and documentation workflows.
- `skills/mobilegamedev-gram/SKILL.md` - align the project router with the restored documentation.

### Notes
- Commit subject: `Restore project docs and version history`.
## Version 0.00061 - Number formatting and gameplay UI
**Date:** 2026-11-27 | **Commit(s):** 09dc2272d29a91cb565b4c2f05e13014ae65ee4b, 6b9b1187d19fbfffddf1e2228dafe2758302eb32 | **Stats:** +761 / -116

### Summary
- Added shared number, currency, and duration formatting with focused tests.
- Expanded vessel and cargo-board screens and connected map and tab navigation.

### Changes
- **NEW FILE:** `shared/numberFormat.ts` (329 lines) and `shared/numberFormat.test.ts` (40 lines) - provide and check localized number and currency presentation.
- **NEW FILE:** `shared/durationFormat.ts` (28 lines) and `shared/durationFormat.test.ts` (34 lines) - provide and check duration presentation.
- **NEW FILE:** `shared/CountryFlag.tsx` (24 lines) and `shared/countryCodes.ts` (17 lines) - render country flags from country codes.
- **NEW FILE:** `app/vessels.tsx` (83 lines) - show vessel and voyage status.
- `app/_layout.tsx`, `app/world-map.web.tsx`, `ui/CargoBoard.tsx`, and `ui/TopBar.tsx` - add vessel navigation and present gameplay values consistently.
- `game/core/gameRules.ts` - update delivery notices.

### Notes
- Commits: `0.00061 UI updates` and `0.00061a UI updates`; the second refines adaptive formatting and the related screens.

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
