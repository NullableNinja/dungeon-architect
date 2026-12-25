# 20261225-claude-qa-vera-006

- Change ID: 20261225-claude-qa-vera-006
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, QA engineer (Vera's half of doc 65 B2, round 2)
- Task ID and branch: doc 65 B2 → `claude/v1-qa-vera` (no PR)
- Base commit / target branch: a561dd6 (20261225-claude-qa-vera-005) / claude/focused-ptolemy-0g8hln
- Scope / owned paths: src/v04/engine/projects.ts (`clockOut`, the cap in `clockIn`), tests/v022-qa-vera-03.test.ts, PROJECT_LEDGER.md, this log
- Area owner touched: Package A (Projects: Overtime). No UI change. No value changed.
- Status: done

## Finding VQ-25 (High): Overtime's Clock out pays the bank on every call
- `clockOut` checked only that a shift existed, not that it was done. After 8 floors on the 20 h save, souls went 43 → 219 → 395 → 571 and chests 30 → 31 → 32 → 33 over three calls.
- A lost floor clocks out inside `clockIn`, so a stale Clock out afterwards paid +198 souls and +1,566 bones again and reopened the banked crates.
- In the UI (V04App's functional `act`), two activations in one React batch paid twice (220 against a bank of 110; probe PU1). Two separate taps paid once, because the button is gone after the first re-render.
- Two probe passes found it independently.

## Fix
- `clockOut` returns at once on a finished shift.
- `clockIn`'s 200-floor cap now calls `clockOut` without marking the shift done first, so the cap still pays (`clockOut` marks it done).
- The simulator's `playOvertime` loops only until `done` and never called Clock out twice, so no simulator number moves.

## Evidence
- tests/v022-qa-vera-03.test.ts: 3 tests. The two Clock-out tests failed before the fix (souls 395 vs 219; 439 vs 241); the cap test passed before and after.
- The existing Projects suites with it: 5 files, 52 tests pass. tsc 0.
- `tests/e2e/pkga.e2e.mjs` on preview port 4863 (`--retries=1 --trace off`): 6/6 (none of them covers Overtime).
- `npx vitest run --maxWorkers=2` with the fix: 166 files passed, 25 skipped; 2,380 tests passed, 161 skipped, 0 failed. `LONG_GUARDS` at the tip: in -007.
