# 20261222-claude-hero-route-publish-001

- Change ID: 20261222-claude-hero-route-publish-001
- Date/time (timezone): 2026-12-22 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: HERO-ROUTE (DEC-036); publish to gh-pages from claude/focused-ptolemy-0g8hln
- Base commit: gh-pages 262d441; source a6779da
- Status: published, live verification pending

## Work performed
- Replaced index.html and assets/ with a clean build of a6779da; synced docs, ledger, work logs and scripts; updated README and playtest-build.json provenance.

## Evidence & reproducible steps
- `git worktree add --detach <dir> a6779da && npm ci && npm run build && npm test` → build OK, 207/207 tests.

## Outstanding decisions / defects / handoff
- Verify the live URL loads, a new shift starts on the hero route, and reload resumes. Physical phone and Tommy acceptance pending.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-hero-route-publish-001 -->`
