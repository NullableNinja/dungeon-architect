# 20261225-claude-crew-econ-004

- Change ID: 20261225-claude-crew-econ-004
- Date/time (timezone): 2026-12-25 (UTC)
- Actor / role: Claude sub-agent, game systems engineer (Crew economy, Package B step 3)
- Task ID and branch: Package B "Lite + R6" behind a flag, the 4-seed guard run and the lead's delegated on/off rule; worktree branch on top of 20261225-claude-crew-econ-003
- Status: built, flag on by default, not pushed

## What was built
- `src/v04/engine/econFlag.ts` (leaf: `ECON`, `LITE_R6`, `SHIPPED`, `staffForBonus`), `econ.ts` (`setEconLiteR6`, returns the old setting).
- R1 `roster.ts` `hireCostFor` (+ `frontierDungeon`, `frontierDesks`, `backOfficeRate`); R2 `promoteMonster`; R3 `data07.ts` `EXIT_INTERVIEW` (initial value from the flag; the setter moves it); R4 `data05.ts` `RAID.soulsPerHero`; R6 `incomePerHour` through `staffForBonus`.
- Simulator: `marcus.ts` `real-dedicated`, `real-idle-dedicated`; `balance.ts` `dedicatedStudy`, `deskFill`; `econ.sim.ts` runner. `tests/v10-balance.test.ts`: the dedicated LONG_GUARDS guard.

## Tuning log (all within the proposal's levers; never the Merger stat step)
1. B2 as written (5% / 50% / +100%): dedicated 20 h longest starved 37 / 37 / 92.3 / 60.8 min: pace-c over 90 (hours 14–16 at D10, a new 28-desk dungeon). 4%: 40 / 31 / 30 / 73 min. 3%: 27–37 min. Took 4%.
2. Whole suite with the flag on: `tests/v08-board-bites` tile share 0.315 < 0.33. Probes (12 seeds, random forks): off 0.387; on 0.315; without R1 0.368; without R4 0.334; without R3 0.374; without R2 0.315; R3 50/3 0.320, 35/6 0.344, 40/6 0.346, souls 1.25 0.346. Took R3 40% / hold 6.
3. 40 h run: dedicated 8–12 h frontier win 74.3% (band 55–70%). 12 h probes (4 seeds; dedicated / roaming 8–12 h): base 74.3 / 64.8; R6 +50% 65.9 / 68.5; souls 1.25 68.3 / 69.0; R6 +70% 61.6 / 65.0, with the dedicated guard at +70%: starved ≤ 66.8 min, fill 100% / ≥ 99.3%. Took +70%.
4. Gold-find-aware auto-equip (parked E6) with the flag on: board-bites smart − random +8.33 (off +6.25), tile 0.366; but the 20 h dedicated player's desk fill at 8 h fell to 84.5% (89.3 / 86.5 on two seeds at +50% too), so it stays parked; the proposal files are untouched.

## Final 4-seed table
See doc 44 §8.2 (generated from the runner's JSON, session scratchpad `crew-build/econ/`). Every guard and band passes with the flag on; the dedicated guard fails with it off (831 min starved, 37.9% filled at 20 h).

## Tests changed
- `tests/v08-recruiting.test.ts`: `setEconLiteR6(false)` for the file, because it documents the v0.8 Exit Interview rule. Nothing else changed; no threshold moved.
- New `tests/pkgB-econ.test.ts` (R1 prices 315 → 107 and 256,922 → 6,420 at 8 h; frontier crew unchanged; R2 voucher and cap; R3/R4/R6 values and the switch back).
- `src/v04/ui/bulk/BulkControl.tsx`: size buttons lose `aria-pressed` (axe `aria-allowed-attr` on `role="radio"`).

## Evidence
- `npx tsc --noEmit` 0.
- `npx vitest run --maxWorkers=2` with the flag on by default: 1,728 passed, 76 skipped, 1 failed (`v08-threat-advice` 30 ms wall-clock bound, a 40 h simulator was running). Earlier runs on this state: the same single timing failure.
- `tests/v08-threat-advice.test.tsx` alone: 17 passed (the 30 ms bound holds; the machine's load average was ~30 from other sessions).
- `LONG_GUARDS=1 npx vitest run tests/v10-balance.test.ts` with the flag on: 54 passed (continuous and idle 40 h guards, every envelope opened, and the new dedicated-player guard), 882 s.
- `npm run build` OK (smoke web server); 12 art validators PASS; processor test and bake check OK; phone smoke 54 passed (local config, port 4793).
- Whole suite with the flag on through a setup file, before the flip (untracked `.econ-scratch/vitest.config.ts`): found the v08-recruiting old-rule tests, the board-bites share and the axe `aria-allowed-attr`; all addressed above.
