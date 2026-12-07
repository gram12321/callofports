# Product Direction

This document records confirmed direction and open questions. It does not specify unapproved gameplay or claim implementation.

## Confirmed direction

- Build a mobile-first, local-first, single-player Android ship transport economy simulation.
- Design the portrait-phone experience first.
- Use Expo, React Native, TypeScript, Expo Router, React Native Paper, Zustand, and Expo SQLite.
- Keep presentation, deterministic game rules, in-memory state, and database access in separate ownership areas.
- Defer backend services, accounts, cloud sync, iOS, and web release unless explicitly approved.
- Keep the current player's save on the device/browser. Do not add login, accounts, or a security/identity layer. Provide a reset action that deletes the local save.
- The game is early development and not live. Do not version saves or preserve compatibility with earlier save shapes, tables, or keys; no migration or legacy fallback is wanted, and data loss is acceptable. Incompatible or malformed stored data must fail visibly or be deliberately reset, never silently replaced with defaults.
- On first launch, introduce the game and ask the player for a company name and home port. Keep the home port out of the main gameplay UI; manage it from the player profile. Changing it affects future vessel purchases and does not relocate vessels already owned. See [implemented fleet and profile rules](gameflow.md) for vessel stats, cargo handling, and shared-clock behavior.
- Resetting game progress keeps the company name and home port, and does not repeat first-launch onboarding on that device.
- Finance reports use 30-day months and 360-day years. Vessels depreciate linearly over their configured useful life.
- Vessel condition reduces maximum speed and wears only while sailing. Wear is faster near full condition, relatively steady in the middle, accelerates at low condition, and increases above the common cruise speed. Structural condition gradually limits the maximum attainable condition, deteriorating faster when a vessel is poorly maintained; show the attainable maximum without exposing the underlying structural value. All ports offer maintenance toward a player-selected automatic target, limited by available cash. Warn about low condition and maintenance shortfalls. Prestige, cargo restrictions, breakdowns, and dry docks are future possibilities, not current features.
- Offer-generation wealth scaling is intentional: `2 * country.wealth` makes wealth `0.5` neutral, `1` double the offer rate, and `0` stop generation. Preserve this meaning; removing the factor of two would change the agreed wealth baseline. A separate base offer-generation multiplier is not wanted.

## Code ownership boundaries

- Organize gameplay by domain. Executable business logic, including calculations, eligibility checks, validation and state transitions, belongs in deterministic domain operations and queries. Cross-domain time progression coordinates their ordering rather than owning their detailed rules.
- UI owns rendering, interaction, presentation formatting and presentation state. It consumes domain results and sends commands; it does not implement game calculations or business validation. Presentation-only sorting, layout and input handling can remain in UI.
- Zustand and application coordination own runtime state, command dispatch and save lifecycle orchestration. Persistence adapters own serialization, stored-data validation and storage reads and writes. Domain operations do not access persistence or UI.
- Domain `*Constants.ts` files hold runtime catalogues, balance values and declarative configuration. `*Types.ts` files hold type declarations. `*Rules.ts` files, if used, contain declarative rule definitions only. None of these files contains executable business operations, UI or persistence.
- Types describe catalogue entries; the corresponding constants provide their runtime values. Definitions provide initial economy values, while changing economies belong to game state.

## Open design questions

Automatic port and country economy progression and Android map integration remain open. Reducing the current offer volume to roughly half is also unresolved: the existing dimensionless port, wealth, and trade-share values are interpreted as an offers-per-day rate, and no new balance change has been approved. Any tuning should preserve the wealth meaning above. Current behavior is recorded in [gameflow.md](gameflow.md).
