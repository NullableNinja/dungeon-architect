# 20261225-claude-pkgC-build-002

- Change ID: 20261225-claude-pkgC-build-002
- Date/time (timezone): 2026-12-25, UTC
- Actor / role: Claude (game systems engineer sub-agent, Package C: the idle empire)
- Task ID and branch: Package C build, step 7 (the real-simulator pass and the doc 44 guards re-ruled) and step 8 (rules batch 1, built behind a switch and not switched on); worktree from `claude/focused-ptolemy-0g8hln` 4c8f199 + bbfde5a
- Base commit / target branch: bbfde5a; target `claude/focused-ptolemy-0g8hln` (the lead merges; not pushed)
- Scope / owned paths: `docs/proposals/pkg-C/SIMULATOR_PASS.md`, `docs/proposals/pkg-C/sim/`; `engine/branchRules.ts`, `engine/branches.ts`; `tools/sim/empire.ts`, `tools/sim/marcus.ts`; `ui/empire/BranchOffices.tsx`, `ui/AwayGoals.tsx`, `ui/polish/headlines.ts`; hooks in `engine/company.ts`, `save.ts`, `dungeon.ts`, `simulate.ts`; `tests/pkgc-branch-rules.test.ts`
- Status: ready for review (not pushed; version unchanged; the rules switch is off)

## Work performed
- **The simulator pass** (proposal §2.3), on the real simulator: `REAL_PLAYER` with roaming and dedicated crews, continuous and idle, 4 seeds × 40 h, today's rules against rules batch 1 with the branch spender. Also a seller (every doubling, today's shares), the 1 h tray (the generous option) and the knob C2 names (q at half, `EMPIRE_RULES.takingsScale` 0.5). There were 52 driver runs, sharded one process per seed and merged by `tools/sim/empire.ts`. The tables and the decisions are in `docs/proposals/pkg-C/SIMULATOR_PASS.md`; the merged numbers are in `docs/proposals/pkg-C/sim/`.
- **Guard table additions** (`tools/sim/empire.ts`): the doc 41 12 h band (frontier win at 10–12 h in 55–70%) beside the doc 44 keep guards and the added ones.
- **Rules batch 1, behind `EMPIRE_RULES.branches`**:
  - supervisor promotions (`promoteBranch`, Level all buys them, levels wait at a gate);
  - the save migration (`migrateBranches`: the closest takings at or above today's, at most +10% on the golden saves, run once on load and marked `branchRules: 1`, a marker new companies carry);
  - the Interim at a level-25 branch, kept by "Make it permanent";
  - the in-tray copy (bar, "Nothing is lost", the Away line), the C-12 headline past the tray;
  - Promote, grade names and "Staff: none needed" on Branch Offices;
  - every simulated player under the rules uses the branch spender.
- Hire price rounding matches C2 (D8 hire 99).

## Evidence & reproducible steps
- The guard table (before → C2, roaming / dedicated): 30–40 h win 68.5 → 79.4% / 58.3 → 63.0% (≤ 80 ✓); ratio 0.93 → 0.95× / 0.96 → 0.80× ✓; idle win 65.5 → 66.4% / 68.2 → 79.4% ✓; idle ÷ continuous 1.42 → 1.21× / **1.58 ✗ → 1.25× ✓**; idle gold by day 35 4.5 × 10⁹ → 3.1 × 10¹¹ / 3.9 × 10⁹ → 4.0 × 10⁹ ✓; idle layer to the crew at 8–20 h **−3.3 → 55.3%** (continuous) and 43.6 → 70.3% (idle) ✓; rank 3 at 2.1–2.7 h ✓; **10–12 h frontier win 71.4 → 90.0% ✗** (dedicated 53.9 → 78.2%). Depth at 40 h D27.5 → D36.5. 1 h tray: idle gold 1.2 × 10¹² by day 35 ✗. q × 0.5: 10–12 h 79.1% ✗. Sellers on today's shares: first sale +3 at D5, payback 7–9 h, 99.8% frontier wins: all three added seller guards fail until batch 2.
- `tests/pkgc-branch-rules.test.ts` (8): the C2 numbers on the D8 ladder (C2 §3.2), the milestone and grade doublings, promotions at their gates (levels wait), Level all buying a promotion as a 45-minute payback, an unstaffed branch paying as a staffed one, the tray (min(away, 30 min), monotone, bounded, present time in full, often = once), the migration on every golden save (never less, at most +10%, once) and a new company never migrated.
- A dry run with the switch on: 12 failures among the 262 tests of the affected files, all the expected rule changes (listed in the doc); the golden saves load and migrate; `v05-economy` pacing holds.
- Screenshots with the rules on (a separate build): `/tmp/claude-0/s/497567161513/scratchpad/pkgC-build/shots-c2/` (14 the welcome-back in-tray, 15 Branch Offices on the migrated 20 h save with promotions waiting, 16 after Level all).
- `npx tsc --noEmit` 0. `npx vitest run --maxWorkers=2 --testTimeout=120000`: 114 files, 1771 passed / 75 skipped; `v08-threat-advice` (its 30 ms wall-clock test) alone at low load: 17 passed. `LONG_GUARDS=1 npx vitest run tests/v10-balance.test.ts --maxWorkers=2`: 53 passed (763 s). `npm run build` OK; all art validators, `tests/test_art_processor.py` and the bake check pass.
- Phone smoke (local config importing `playwright.config.mjs`, `/opt/pw-browsers/chromium`, `--trace off`, port 4799, load average ~11): **56 passed** (7.0 min). The away-sheet failures in `-001` came from the machine's load (40–54), not the change.

## Outstanding decisions / defects / handoff
- **For the lead / Tommy:** the 12 h company wins 90% of its frontier raids under batch 1 (band 55–70%; today 71%). Accept it and re-rule the band, or tune the branch ladder (τ0 or the level growth) before switching batch 1 on. Halving q does not fix it.
- On the migrated 20 h save, Level all offers 16 waiting promotions (389K gold, takings 225K → 857K/h). This is the promotion rule doing what it does at a gate, but it is a one-time windfall on update.
- Batch 2 (the Silent Partners formula, fast-track, the review ladder, titles, re-keyed rank gates) and step 10 (Bylaws, the Grand Opening, the perk deck) are not built.
- Files outside Package C's ownership: `company.ts` (the optional `branchRules` marker), `save.ts` (one migration call), `dungeon.ts` (Interim level, two lines), `simulate.ts` (the spender under the rules).

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261225-claude-pkgC-build-002 -->`
