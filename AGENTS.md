# Callofports Agent Instructions

This is the sole canonical cross-environment project authority for Callofports.

## Agent Workflow

Start repository work with `skills/mobilegamedev-gram/SKILL.md`. It is the default Callofports router and project-convention authority.

Use `skills/toolsskills/small-steps/SKILL.md` as the default working style. Select another local specialist skill under `skills/` only when the user explicitly requests it or the task clearly requires that discipline.

## Project Rules

- Callofports is a local-first, single-player, mobile-first Android ship transport economy game.
- The approved stack is Expo, React Native, TypeScript, Expo Router, React Native Paper, Zustand, and Expo SQLite.
- Keep React Native UI, pure domain logic, Zustand state, and Expo SQLite adapters separate.
- Keep domain rules and formulas deterministic, typed, named, and testable outside UI components.
- As code is organized, put code-owned domain catalogues, balance values, and deterministic game configuration in that domain's named `*Constants.ts` module. Keep technical implementation details, such as numerical tolerances and SQLite identifiers, local to their owning module.
- As public module surfaces are established, use `game/core/index.ts`, `game/index.ts`, and `ui/index.ts` as public barrel surfaces. Prefer wildcard re-exports there; keep internal leaf imports when a barrel would create a dependency cycle.
- Cloud/backend services, accounts, web release, and iOS release are deferred. Do not add them without explicit approval.
- Do not add backward-compatibility layers for code, local-save shapes, tables, or persistence keys. When a persisted shape changes, deliberately version it and allow older saves to be discarded unless the user explicitly approves a migration.
- Do not commit, push, launch a development server, create a release build, or run broad verification unless the user explicitly asks or the task clearly justifies it.
- Choose verification by impact: run focused tests for the files or behavior changed. Do not run the full test suite for every change; reserve it for cross-cutting work, changes affecting many domains, or an integration/release checkpoint.
- Use focused verification and report only checks that actually ran.

## Documentation

Read the smallest relevant context from `readme.md` and `docs/WorkingDocs/`. `docs/WorkingDocs/CONTEXT.md` is the canonical domain glossary.
