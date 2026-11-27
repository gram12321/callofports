# Documentation Workflow

Use this index to put each project fact in one authoritative place. Link to the owner from other documents instead of repeating the fact.

## Document ownership

| Document | Owns |
|---|---|
| [readme.md](../../readme.md) | Project entry point and basic setup commands. |
| [AGENTS.md](../../AGENTS.md) | Repository-wide agent rules and skill routing. |
| [CONTEXT.md](CONTEXT.md) | Agreed terms and naming only. |
| [design.md](design.md) | Approved product decisions and open product questions. |
| [gameflow.md](gameflow.md) | Source-confirmed gameplay rules, state ownership, save behavior, and limitations. |
| [PROJECT_INFO.md](PROJECT_INFO.md) | Verified repository inventory, stack, module ownership, supplementary commands, and implementation status. |
| [versionlog.md](versionlog.md) | Historical record of meaningful reviewed, committed changes; its own instructions govern when and how entries are written. |
| [research/](research) | Dated comparative evidence and recommendations; never current project authority. |
| [plans/](plans) | Task-specific plans and completion records; do not treat old plans as current state. |

## Update process

1. Identify the fact type and read its owner plus the smallest relevant source.
2. Keep approved decisions, open questions, implemented behavior, and historical evidence clearly separated.
3. Update only the owning page. Add a link elsewhere when navigation needs it; do not duplicate the fact.
4. Remove stale material when it has no current owner or historical value. Preserve useful records as explicitly historical.
5. Check claims against current source, then check changed links, terminology, stale references, and `git diff --check` when available.

Use [design.md](design.md) for the save policy and [gameflow.md](gameflow.md) for what the current save code does. The agent rules may enforce a product decision, but other guides should link to its owner rather than restate it.
