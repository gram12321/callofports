# Product Direction

This document records confirmed direction and open questions. It does not specify unapproved gameplay or claim implementation.

## Confirmed direction

- Build a mobile-first, local-first, single-player Android ship transport economy simulation.
- Design the portrait-phone experience first.
- Use Expo, React Native, TypeScript, Expo Router, React Native Paper, Zustand, and Expo SQLite.
- Keep presentation, deterministic game rules, in-memory state, and database access in separate ownership areas.
- Defer backend services, accounts, cloud sync, iOS, and web release unless explicitly approved.
- Deliberately version changed persisted shapes; older saves may be discarded unless a migration is explicitly approved.

## Open design questions

The player loop, ports and ships, cargo, routes, time progression, economy rules, progression, visual direction, save boundaries, and interruption/resume behavior have not been established here. Define and approve those choices before describing them as product decisions or implementation requirements.
