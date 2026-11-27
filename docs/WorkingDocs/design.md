# Product Direction

This document records confirmed direction and open questions. It does not specify unapproved gameplay or claim implementation.

## Confirmed direction

- Build a mobile-first, local-first, single-player Android ship transport economy simulation.
- Design the portrait-phone experience first.
- Use Expo, React Native, TypeScript, Expo Router, React Native Paper, Zustand, and Expo SQLite.
- Keep presentation, deterministic game rules, in-memory state, and database access in separate ownership areas.
- Defer backend services, accounts, cloud sync, iOS, and web release unless explicitly approved.
- Use browser/device-local storage for the current player's save; do not add login, accounts, or a security/identity layer for now. Provide a reset game action that deletes the local save.
- Deliberately version changed persisted shapes; older saves may be discarded unless a migration is explicitly approved.
- Use a stylized browser world map with PixiJS and automatic water routing, supplemented by manually defined narrow passages where necessary. Gameplay voyages use the route distance and player-controlled game clock. Port connections are approximate, with exceptions where needed; use kilometres and km/h, and exclude cargo below 5 km. This prototype does not establish a web release or resolve the eventual Android integration.

## Open design questions

The player loop, ports and ships, cargo, gameplay routes, time progression, economy rules, progression, save boundaries, and interruption/resume behavior have not been established here. Define and approve those choices before describing them as product decisions or implementation requirements.
