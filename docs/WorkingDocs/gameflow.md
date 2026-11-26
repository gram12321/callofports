# Rules and State Flow

No game rules or runtime state flow are currently documented as approved or implemented. Keep this page as the owner for those decisions as they are made; label each section `Proposed`, `Approved`, or `Implemented` and cite source paths for implementation claims.

Before defining behavior, establish explicit ownership for UI commands, pure deterministic rules, in-memory state, and SQLite reads/writes. Decide time advancement order and save boundaries as product/architecture choices; do not infer them from the selected libraries.
