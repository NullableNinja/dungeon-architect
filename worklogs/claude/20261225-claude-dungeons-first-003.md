# 20261225-claude-dungeons-first-003

- Change ID: 20261225-claude-dungeons-first-003
- Date/time (timezone): 2026-12-25, UTC
- Actor / role: Claude (front-end engineer sub-agent, cloud session)
- Task ID and branch: Package A prototype 03, merged with the latest `claude/v1-next` · `claude/v1-dungeons-first`
- Base commit / target branch: merge ce4cc60 (5e98889 `-002` + `origin/claude/v1-next` 39847f5) · hand-back to the lead
- Scope: `src/v04/ui/dungeons/BoardStaff.tsx` (drop Undo uses the upstream `undoStaff`).
- Status: ready for review.

## Work performed
- Merged `origin/claude/v1-next` again at the lead's request (49 new commits). Only `PROJECT_LEDGER.md` conflicted: both sides' entries kept, nothing deleted (checked with a diff against v1-next). No CSS selector lists conflicted, so `css-baseline.json` needed no regeneration (the lint test passes as merged).
- Upstream closed the staffdrag open item "Undo does not re-call a temp that a drop sent home" with `undoStaff` in `ui/drag/staffDrop.ts`. A drop on the Dungeons board now records each touched post's temps and its Undo calls `undoStaff`, so both staffing surfaces undo the same way. Best team and Upgrade posts keep `restorePosts` (they never send temps home).
- Looked at the merged build at 390×844 and 360×640 (3 h, 20 h, the tray open): Package A's rank track and Projects chip still sit as in `-001`.

## Evidence & reproducible steps (merged tree ce4cc60 + this change)
- `npx tsc --noEmit`: exit 0.
- `npx vitest run --maxWorkers=3`: 179 files passed, 25 skipped; 2449 tests passed, 161 skipped, 0 failed.
- `LONG_GUARDS=1 npx vitest run tests/v10-balance.test.ts`: 54/54.
- `npm run build`: OK. All 16 `art-source/*/validate.py`: PASS.
- Full phone e2e (local config, `npx vite preview --port 4847`, `--retries=1 --trace off`): 117 passed, 1 skipped, 0 failed, 0 flaky (6.1 min); `dungeons-first.e2e.mjs` 10/10.
- Pan probe against a build of the new v1-next tip 39847f5 (4× CPU, NOLEAN, interleaved, 2 rounds): 20 h 45 / 48 / 47 / 52 fps after vs 44 / 53 / 43 / 47 before; 3 h 46 / 50 / 48 / 48 vs 49 / 51 / 44 / 49.

## Outstanding decisions / defects / handoff
- As in `-002`: an 88 px header (the 44 px tap rule); 36–38% board share at 360×640 with the tray open; a real-phone frame check.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261225-claude-dungeons-first-003 -->`
