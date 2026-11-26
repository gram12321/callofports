# Documentation and Tooling Practices Research

Status: comparative research and recommendations; no gameplay or implementation decision is made here.

## Current checkout

The pre-cleanup checkout had `readme.md`, root agent guidance, a skills tree, and inherited documents under `docs/`. It had no package manifest, app source, or tests. The assigned stack and product target come from the supplied project direction; there is no implementation evidence to support scripts, modules, app versions, mechanics, build workflows, or release setup.

## Reusable practices

- **One document per authority.** Keep purpose and navigation in the README, stable terms in a glossary, approved product direction in design, cross-system rules/state ownership in gameflow, and verified repository facts in project information. Link between owners instead of duplicating content.
- **Mark evidence status.** Distinguish proposals, approved decisions, and implemented behavior. Verify implementation claims against source and keep historical notes from overriding current authority.
- **Keep deterministic behavior explicit.** Put calculations outside UI components. Document command effects, ownership, ordering, and persistence only after the project has decided them.
- **Keep repository tooling factual.** Document only commands and release workflows present in the checkout; update them when verified source/configuration changes.
- **For mobile work, design for the target device.** The supplied mobile-project conventions emphasize portrait phone first, touch-friendly interaction, accessibility, interrupted play, and focused verification. These are useful workflow guardrails, not evidence that screens, saving, or background behavior exist here.

## Practices to exclude at this stage

- Domain terms, resource catalogues, formulas, routes, progression plans, and game loops from other projects.
- Claims about modules, screens, scripts, tests, dependencies, app identifiers, or APK workflows without matching files.
- Detailed persistence schema, command protocol, transaction receipts, server authority, time tick order, or offline catch-up behavior. These need Callofports-specific decisions and implementation.
- Copied plans, audits, logs, and task handoffs tied to unrelated mechanics. They are not current Callofports authority.

## Inherited-material inventory and disposition

Before cleanup, `docs/plans/` contained six game-specific proposals (achievements, markets, prestige, research gates, customer sales, and login); `docs/WorkingDocs/` contained a game glossary, design and flow records, an implementation inventory, prompts, an economy brainstorm and handoff, performance and order audits, a variable map, and active/archive logs. These described mechanics and implementation absent from this checkout. They were stale project-specific authority, not Callofports history, so the plans, prompts, brainstorm, handoff, audits, relationship map, and logs were deleted. The current `docs/WorkingDocs/plans/2026-11-26-callofports-docs-tools.md` is separately maintained. No inherited release or design record was retained because no Callofports history or mechanics are implemented.

The root `.github/` workflow inventory contained an inherited APK workflow whose required application inputs are absent; it was removed because it is not a current Callofports release process. The checkout also had no package manifest, app/test source, or standalone tools tree, so there were no runnable project commands or tool scripts to retain. Root instructions and skill text were assigned to a separate cleanup owner.

## Recommendations

1. Maintain a short README and the four small working documents linked there. Add a new owner only when a real decision or implementation creates a distinct information need.
2. When mechanics are designed, record approved player-facing direction first; add rules and ordering to gameflow only when settled. Keep proposals visibly labeled and separate from verified behavior.
3. When application code appears, inventory actual paths and scripts before expanding project information. For code changes, preserve boundaries between React Native presentation, pure deterministic rules, Zustand state, and Expo SQLite adapters.
4. Decide time progression, event ordering, save boundaries, and interruption/resume semantics explicitly before implementation. Keep persistence versioning deliberate and do not add compatibility layers unless approved.
5. Add focused checks and device workflows only when corresponding code/tooling exists. Do not retain a workflow whose required application inputs are absent.

## Evidence examined

- VisualIdle source documents: `C:\GitHub\visualidle\docs\WorkingDocs\design.md` separates durable decisions from implementation detail; `C:\GitHub\visualidle\docs\WorkingDocs\PROJECT_INFO.md` maps document ownership and warns that plans/history need source verification.
- Winemaker05 source documents: `C:\GitHub\winemaker05\winemaker05\docs\WorkingDocs\design.md` distinguishes agreements from implementation specification and open formulas; `C:\GitHub\winemaker05\winemaker05\docs\WorkingDocs\application-flow.md` records concrete verified behavior and limits; `C:\GitHub\winemaker05\winemaker05\docs\WorkingDocs\documentation-workflow.md` assigns document owners and cautions against treating old plans as current work.
- Current Callofports inventory: repository root and `docs/` listing, plus absence of a package manifest and application/test tree at the time of review.
- Mobile workflow constraints: project guidance supplied for this task. No old repository name or path is needed to apply these conventions.
