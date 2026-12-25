# 20261225-claude-qa-vera-004

- Change ID: 20261225-claude-qa-vera-004
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, QA engineer (Vera's half of doc 65 B2)
- Task ID and branch: doc 65 B2 → `claude/v1-qa-vera` (no PR)
- Base commit / target branch: 8633d6b (20261225-claude-qa-vera-003) merged with origin/claude/focused-ptolemy-0g8hln at f702cb4 (v0.23.0, the raid screen redesign, and the Package D merge) / claude/focused-ptolemy-0g8hln
- Scope / owned paths: the merge; PROJECT_LEDGER.md (one conflict, append-only: upstream's entries first, then qa-vera-001…003), this log
- Status: done

## Work performed
- Merged the target branch so the two fixes are checked on the current tree. Only the ledger conflicted; both histories are kept. No other file needed a hand edit, and package.json's version (0.23.0) comes from upstream unchanged.

## Evidence (on the merge)
- `npx tsc --noEmit`: 0.
- `npx vitest run --maxWorkers=2`: 164 files passed, 20 skipped; 2,345 tests passed, 130 skipped, 0 failed (includes tests/v022-qa-vera-01/02).
- `VERA22_PROBES=1 npx vitest run tests/audit-probes/vera22/`: 52/52.
- `npm run build`: OK (sw version 9ee40dea83cc).
- `LONG_GUARDS=1 npx vitest run tests/v10-balance.test.ts`: 54/54.
- `site-visit.e2e.mjs` (preview port 4863, Chromium /opt/pw-browsers/chromium, `--retries=1 --trace off --workers=2`): 12/12.
- The audit (docs/audits/2026-12-25-v022-qa-vera.md) was measured on v0.22.0 (3e7a5a2); v0.23.0's raid screen redesign is UI, so the engine findings and guard numbers stand. The 4-seed econ run was not repeated on v0.23.0.
