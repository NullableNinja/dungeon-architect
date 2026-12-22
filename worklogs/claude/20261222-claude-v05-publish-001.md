# 20261222-claude-v05-publish-001

- Change ID: 20261222-claude-v05-publish-001
- Date/time (timezone): 2026-12-22 14:37 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: V05-RAID-BOARD (DEC-038); gh-pages
- Base commit: e924667 (previous deployment)
- Status: published

## Work performed
- Replaced the static site with the v0.5.0 build of 8ad4277 (index.html, assets/, docs, worklogs, scripts, root docs) and wrote playtest-build.json and README.md.

## Evidence & reproducible steps
- git worktree add --detach <dir> 8ad4277; npm ci; npm run build (OK); npx vitest run (31 files, 332 tests passed).

## Outstanding decisions / defects / handoff
- Known gap: dungeons 2–5 clear faster than the design targets (see design §14).

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-v05-publish-001 -->`
