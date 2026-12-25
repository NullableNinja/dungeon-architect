# 20261225-claude-qa-vera-008

- Change ID: 20261225-claude-qa-vera-008
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, QA engineer (Vera's half of doc 65 B2, round 2)
- Task ID and branch: doc 65 B2 → `claude/v1-qa-vera` (no PR). The lead asked for VQ-28 to be fixed here (one commit and a test) and deferred VQ-26 and VQ-29 (save-code rerolls) past v1.0.
- Base commit / target branch: 9fb9b73 (20261225-claude-qa-vera-007) / claude/focused-ptolemy-0g8hln
- Scope / owned paths: src/v04/engine/projects.ts (`OvertimeRun.crew`, `TakeoverRun.crew`, `projectFight`'s `shift`, `crewStamina`, the starts, save repair), tests/v022-qa-vera-04.test.ts, docs/audits/2026-12-25-v022-qa-vera.md (VQ-28 fixed; VQ-26/29 deferred), PROJECT_LEDGER.md, this log
- Area owner touched: Package A (Projects). Engine only; no value changed.
- Status: done

## Finding VQ-28 (Medium): a mid-run re-posting refreshed the crew
- Overtime and Hostile Takeover keep crew HP per monster uid, and a missing entry means full HP. A monster posted after the run started fought at 100%. In the probe, stamina went 97% → 100% after the boss crew was swapped.

## Fix
- A run records the crew stationed in its dungeon when it starts (`crew`), and only they fight. A crew member moved between posts keeps its HP, and a fresh monster posted mid-run sits it out. The stamina meter reads the same crew.
- Takeover gets the same rule (the same hole; the lead asked for Overtime, and Takeover's fix is the same line).
- Saves: `crew` is kept as unique short strings. A run saved before this change has no list and keeps the old rule.
- The simulator never re-posts during a run, so simulator numbers can't move.

## Evidence
- tests/v022-qa-vera-04.test.ts: 3 tests, all 3 failed before the fix, pass after. The fresh crew fights without the list and is kept out with it, the stamina meter stays under 100%, the list survives a reload, a legacy run has none, and Takeover records it.
- The Projects suites and v022-qa-vera-01…04: 9 files, 60 tests pass. Probes pkg-a-results / projects / projects-ui: 25/25. tsc 0.
- `npx vitest run --maxWorkers=2`: 167 files passed, 25 skipped; 2,383 tests passed, 0 failed. `LONG_GUARDS=1`: 54/54. `npm run build`: OK (sw a7764e93d9fd). `pkga.e2e.mjs` (preview port 4863, `--retries=1 --trace off`): 6/6.
