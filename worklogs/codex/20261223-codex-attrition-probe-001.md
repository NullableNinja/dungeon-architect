# 20261223-codex-attrition-probe-001

- Change ID: 20261223-codex-attrition-probe-001
- Date/time (timezone): 2026-12-23 UTC
- Actor / role: Codex independent balance QA
- Task ID and branch: Doc 33 C3, `codex/v08-attrition-probe`
- Base commit / target branch: Engine measured at `e36457fab3e9d6209e5185d833e4152f7ef10530`. Topic synchronized to `1913026073d02d7ecc6da0bb4b1381e02bb9c3f6` on `claude/focused-ptolemy-0g8hln`. Its changes were limited to the ledger and a work log.
- Scope / owned paths: `tools/sim/**`, plus ledger and this work log.
- Status: verified, ready for review.

## Work performed

- Added the isolated probe runner, public-engine stepping, paired fork policies and deterministic Markdown/JSON reporting. Captured six seeds, two ages, six trials per seed/age and two policies, for 144 completed raids.
- Measured all gate arrivals (including unstaffed ones), board HP loss and healing, room-fight attrition, turns and endings. Added a bounded first-clear simulation per seed for dungeon 1 champion attempt counts.
- Preserved the before-retune observations in [e36457f.json](../../tools/sim/baselines/e36457f.json).

## Evidence & reproducible steps

- `npx vitest run --config tools/sim/vitest.config.ts` exited 0 twice, 1/1 both runs (10.12 s and 8.98 s). `cmp` between the emitted JSONs exited 0. Baseline SHA-256 `cab924fde5d7e9f2870e9b298cca51395ea505909319dc9fd34c4453e9b3dc8c`.
- `npx tsc --noEmit -p tools/sim/tsconfig.json` exited 0.
- `npm test -- --maxWorkers=2` exited 0. 61 test files passed and one skipped. 797 tests passed and two skipped.
- WP-15 median champion attempts was 3. Both policy results at both ages exceeded the target 35–50% final-gate HP range. Only the 3h landing group reached the board healing cap. Landing win rate was 11.11 points lower at 1h and equal at 3h. [Full table](../../PROJECT_LEDGER.md#20261223-codex-attrition-probe-001--qa-repeatable-board-attrition-probe).

## Outstanding decisions / defects / handoff

- The same seed/dungeon/raid number keeps the same Headquarters party roster on the current engine. Trial counters vary routing and combat without changing that roster. Future stages without a probe handler fail explicitly.
- Claude owns the WP-01 retune, follow-up baseline and device playtest. This probe reports measured values and does not enforce them as gameplay gates.

## Commit record

- PROJECT_LEDGER.md change marker: `<!-- change: 20261223-codex-attrition-probe-001 -->`
- Commit message contains the same change ID. The revision is recorded in the PR.
