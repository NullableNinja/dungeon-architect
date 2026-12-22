# 20261222-claude-v04-cleanup-001

- Change ID: 20261222-claude-v04-cleanup-001
- Date/time (timezone): 2026-12-21 22:08 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: HERO-ROUTE (DEC-036); claude/focused-ptolemy-0g8hln
- Base commit: 365fbfc
- Status: see ledger entry

## Work performed
- Playwright screenshots written to shots/ inside the integration worktree were swept into the integration commit by git add -A. Removed from the repo (kept in Claude's scratch space). Pages artifact unaffected (it copies only index.html, assets, docs, worklogs, scripts and root docs).

## Evidence & reproducible steps
- git ls-files shots → 0 after this commit.

## Outstanding decisions / defects / handoff
- None.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-v04-cleanup-001 -->`
