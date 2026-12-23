# 20261223-claude-recruiting-econ-001

- Change ID: 20261223-claude-recruiting-econ-001
- Date/time (timezone): 2026-12-23 (UTC)
- Actor / role: Claude, economy designer (study for the lead)
- Task ID and branch: recruiting economy (Tommy's Merger and hire-cost note); worktree branch off v08-int
- Base commit: 362e9b1 (v08-int)
- Status: see ledger entry

## Work performed
- Added default-off `SimPolicy` hooks (`beforeSpend`, `hirePrice` via `hireAt`, `merge`, `afterRaid`, `onBook`) to `src/v04/engine/simulate.ts`. Merger fees now book to a new `merge` sink; they were booked as `hire`. Engine rules and tuning are unchanged.
- Built `tools/sim/recruiting.ts` (three merging habits, 13 recruiting options as policies or a restored `PROMOTE` patch) and the runner `tools/sim/recruiting.sim.ts` (skipped unless `RECRUIT_STUDY=1`). Documented both in `tools/sim/README.md`.
- Ran 37 variants × 12 seeds × 20 h. Wrote docs/36_RECRUITING_ECONOMY.md with the measured problem, the option table, the package, a list of what not to do, and the decisions for Tommy.

## Evidence & reproducible steps
- Study: `RECRUIT_STUDY=1 RECRUIT_SEEDS=pace-a,…,pace-l RECRUIT_VARIANTS=<names> RECRUIT_OUT=<file> npx vitest run --config tools/sim/vitest.config.ts tools/sim/recruiting.sim.ts`. The 8 shards (4 parallel) passed 1/1 each, in about 10–17 minutes per round.
- Key paired results (12 seeds):
  - Merger fee base 150 vs today, merge-focused player: first Epic −2.67 h (12/0), dungeon 5 −0.67 h (10/2).
  - Package (fee 150 + Exit Interview 25%, hold 3) on a non-merger: dungeon 5 −0.03 h, dungeon 8 +0.12 h (neutral).
  - Package on a keep-crews merger: dungeon 5 −0.82 h (11/1).
- `npx tsc --noEmit` exit 0. `npx tsc --noEmit -p tools/sim/tsconfig.json` exit 0. `npx vitest run --maxWorkers=2`: 980 passed, 2 skipped, including the new `tests/sim-policy-hooks.test.ts` (3/3).

## Outstanding decisions / defects / handoff
- Tommy: D1 fee base 150; D2 Exit Interview; D3 temp-to-perm (lean not now); D4 Rare/Epic timing targets (doc 36 §8).
- Lead:
  - The Daily Briefing "merge" objective counts Forge item merges, not monster Mergers (`promoteMonster` never bumps `stats.merges`).
  - The pacing policy player almost never merges. Consider the `balanced` habit as the default after D1.
- Not pushed.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261223-claude-recruiting-econ-001 -->`
