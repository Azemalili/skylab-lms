## Signed-in app design

Follow Abdullah Miftari’s redesign (PR #1) for new and edited screens. Use the current implementation as the reference as it evolves.

- Start with the existing layout, PageHeading, RowActions, Modal and shared controls in lms-frontend/src/components.
- Reuse styles/app/tokens.css and styles/app/parts.css under lms-frontend/src. Keep feature styles scoped to .app-shell and import them from styles/app.css. Preserve the separate sign-in styling.
- Match existing typography, spacing, menus, panels, status labels and responsive table patterns. Check keyboard navigation and narrow layouts when changing UI.

## Pull requests and shared development MySQL

- Whenever asked to accept or merge a PR, check the current GitHub main, conflicts, checks and the exact PR head. Inspect the full diff for database changes. A review or status check alone does not authorize a merge or database writes.
- Before merging, use the private backend .env.filess connection to compare the shared Filess.io development schema and migration history (when available) with the reviewed SQL. Never expose credentials or execute unreviewed PR scripts with secrets.
- Automatically apply only missing, safe, backward-compatible migrations in dependency order. Skip verified equivalents. Stop for explicit confirmation before destructive changes or possible data loss. Investigate any partial or unexpected state before proceeding.
- Verify the resulting schema and data invariants. If verification fails, pause the merge and report what changed. Recheck the head and mergeability, merge the reviewed revision and report the merge and database outcomes separately.
