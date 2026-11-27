---
name: mobilegamedev-gram
description: Use as the default Callofports project router for ship-transport economy game design, Android implementation, local persistence, documentation, and verification.
---

# Callofports Project Router

This router sets project boundaries and directs work to the smallest useful local skill. Callofports is a ship-transport economy game intended for local-first Android play. Keep product decisions separate from implementation facts; do not turn an idea, plan, or predecessor example into an implemented feature.

## Product and Technology Direction

| Area | Direction |
|---|---|
| Product | Ship transport and economy game; exact mechanics come from approved design decisions. |
| Target | Mobile-first native Android. |
| App stack | Expo, React Native, TypeScript, Expo Router, React Native Paper, Zustand, and Expo SQLite. |
| State | Runtime state in Zustand; deliberate local saves through Expo SQLite. |
| Cloud | No backend or cloud service by default. Supabase is deferred and requires explicit approval for a concrete need. |
| Other releases | iOS and web releases require explicit approval. |

These are target conventions, not proof that the app scaffold, dependencies, routes, scripts, source folders, or tests exist in the current checkout. Inspect the repository before naming implementation paths or commands.

## Ownership Rules

- Keep React Native UI focused on rendering and user interaction. UI sends commands and displays results; it does not own economy rules, validation, calculations, or persistence orchestration.
- Keep deterministic game rules and derived outcomes in pure TypeScript modules that can be understood and checked outside the UI.
- Keep Zustand responsible for active runtime state and Expo SQLite responsible for deliberate local persistence. Keep their adapters separate from UI and rules.
- Put code-owned domain catalogues, balance values, and deterministic configuration in the owning domain's named `*Constants.ts` module. Keep technical details local to the module that owns them.
- Current product decisions, including the save policy, are recorded in [design.md](../../docs/WorkingDocs/design.md); do not repeat those decisions here.
- Do not introduce backend, cloud sync, accounts, iOS, or web release without explicit approval.
- Do not assume routes, barrels, directories, schemas, test frameworks, or scripts before inspecting the current repository.

## Session Context and Evidence

For a task, read only the smallest relevant current context. Start with repository instructions and the project overview if present; then inspect the approved design decision, the relevant domain rules, and the implementation files that actually exist. Use a glossary or relationship map only when present and relevant. Do not require a fixed document set or treat stale documents as current authority.

When planning or reporting, distinguish:

- **Decision:** approved product behavior or constraint.
- **Plan:** intended work that is not yet implemented.
- **Implementation evidence:** behavior supported by current source, tests, or a performed device check.

List only files and commands confirmed by the checkout. Prefer explicit commands/queries, clear domain ownership, and focused verification. Do not claim a feature or verification based only on a design document.

## Mobile Interaction

- Design the portrait-phone experience first; adapt to larger screens deliberately.
- Use touch-sized controls, safe areas, readable text, accessible labels, visible feedback, and status cues that do not rely on color alone.
- Account for keyboard movement, text scaling, reduced motion, and interrupted foreground play where relevant.
- Keep repeated input responsive and avoid unnecessary rerenders or persistence writes on every tap.
- Define clock, pause/resume, and offline behavior as product decisions before implementing time progression or catch-up.
- Verify native Android behavior on an appropriate device or emulator when a meaningful UI or interaction change requires it. A web preview cannot prove native behavior.

## Specialist Routing

| Work | Skill | Trigger |
|---|---|---|
| Routine narrow task | `../toolsskills/small-steps/SKILL.md` | Default working style. |
| Product/economy/UX exploration | `../superpowers/brainstorming/SKILL.md` | The user asks for options or a product choice is unresolved. |
| Approved multi-step plan | `../superpowers/executing-plans/SKILL.md` | A written plan is approved for execution. |
| Difficult defect | `../superpowers/systematic-debugging/SKILL.md` | A bug, regression, or failed check needs diagnosis. |
| Deep/intermittent defect | `../superpowers/diagnose/SKILL.md` | The ordinary debugging loop cannot isolate it. |
| Test-first work | `../superpowers/tdd-gram/SKILL.md` | The user requests TDD or a fail-first cycle is appropriate. |
| TypeScript/game logic/state/persistence | `../best-practices/js-ts-best-practices/SKILL.md` | The change touches those implementation areas. |
| Architecture review | `../superpowers/improve-codebase-architecture/SKILL.md` | The user requests an architecture review or focused cleanup. |
| Approved Supabase work | `../best-practices/supabase-best-practices/SKILL.md` | A concrete backend need has explicit approval. |
| Skill/package conventions | `../toolsskills/writeskills-gram/SKILL.md` | Creating, editing, or verifying skills. |
| Documentation maintenance | `../toolsskills/documentation-maintenance/SKILL.md` | Creating, revising, moving, or cleaning project docs. |
| Behavior-preserving code cleanup | `../toolsskills/code-cleanup/SKILL.md` | The user requests scoped code cleanup or simplification. |

Use one matching specialist workflow unless the task genuinely needs more. Parallel work is opt-in; follow `../superpowers/dispatching-parallel-agents/SKILL.md` only when explicitly requested.

## Documentation and Verification

- Keep approved product decisions in the current design authority and implementation status in the current project/status authority, when those documents exist.
- Keep game rules, formulas, timing, state ownership, and save lifecycle with their domain authority, when present. Avoid duplicating detailed rules across documents.
- Use the smallest verification that proves the changed behavior. First confirm the relevant command or test exists; report only checks actually run.
- For documentation or skill edits, check local links and stale product references. Use `git diff --check` when appropriate; do not run broad tests for text-only changes.
- Do not commit, push, launch a development server, create a release build, or run broad verification unless explicitly requested or clearly required by the task.
