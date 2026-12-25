# 20261225-claude-pkgA-build-006

- Change ID: 20261225-claude-pkgA-build-006
- Date/time (timezone): 2026-12-25, UTC
- Actor / role: Claude (game systems engineer sub-agent, Package A)
- Task ID and branch: re-tune Package A on the merged v0.18 tree (the Crew economy on); worktree branch `worktree-agent-af214cab416c0f72e`
- Base commit / target branch: `-005` (the merge of 8d2d865); target `claude/focused-ptolemy-0g8hln`
- Status: built and measured; for the lead's review. Not pushed.

## Work performed
- `engine/projects.ts`: `opensAt` 4 → **6** (the lead's lever (a)). Overtime `soulsPerFloor` 4 → **1** and `payStepPct` 8 → **0** (the same pay on every floor). `playTakeover` and `playOvertime` count the simulator's time (5 s a turn, 6 s a floor); `takeProjectSeconds()` hands it to the drivers.
- `engine/simulate.ts` (`simulatePacing`) and `tools/sim/marcus.ts` (`drive`): reset the project clock at the start, then add the project seconds after each raid.
- `ui/results/Projects.tsx`: the Takeover board is now `BoardStage`, the raid's renderer (the Diorama, or Classic if Settings › Board says so). It was the flat `FloorPlan`, whose boss sticky clipped at the left edge.
- Tests: the project suites use the 20 h golden save, the first one past the Dungeon 6 clear; the 8 h company is in Dungeon 6. The unlock copy now reads Dungeon 6. The floor-pay test asserts the same pay on every floor. The milestone test trims the stockroom below the 200-item cap, so its exact gold check stays exact (at the cap, a crate sells old junk for gold). The e2e Takeover test seeds the 20 h save.
- Docs: doc 44 §9.4 (the re-tune, the lever results, the 4-seed table before and after), and a decision row in doc 43.

## Decisions and reasons
- Levers (b) (Takeover 10/25/50% pay souls and bones) and (c) (fewer Overtime crates) were built and measured, then left out: neither brought the band down. Turning one source off at a time on 12 fresh seeds pointed at the Overtime souls; doc 44 §9.4 has the numbers. Overtime pay is a Package A lever. The Crew economy's levers were not touched.
- A first time charge also counted 22 s for each fight. The project screens show results, not battles, so that charged time no person spends. It also broke clears/h 30–40 ÷ 8–12 (1.28). It now charges per tap.

## Evidence & reproducible steps
- `npx tsc --noEmit` clean. `npx vitest run --maxWorkers=2`: 2079 passed, 1 failed, 78 skipped. The failure is the `v092-saves-safety` storage-event timing test under load (machine load ~22); it passes alone (29/29) and is known from before.
- `LONG_GUARDS=1 npx vitest run tests/v10-balance.test.ts tests/pkgA-balance.test.ts --maxWorkers=2`: 55 passed. The Package A report: Petty Cash 1.4% of raid gold, souls 35.1%, gear 21.8%.
- `npm run build` OK. All 13 `art-source/*/validate.py` PASS; `tests/test_art_processor.py` and `tools/bake-paper-outline.py --check` pass. character-pilot's validator rewrites `compare.webp`; that change was reverted.
- Phone suite on a local config (webServer `npx vite preview --port 4829 --strictPort`, baseURL :4829, `--retries=1`, `--trace off`, chromium `/opt/pw-browsers/chromium`), whole suite:
  - Before the BoardStage swap: 82 passed, 1 flaky (`tabs.e2e.mjs` 8 h on small, passed on retry).
  - On the final tree, with the machine's load average at 70–90 (other agents' runs): 74 passed, 7 flaky, 2 failed. The failures were 2-minute timeouts: `tabs.e2e.mjs` state-division on phone and `first-session.e2e.mjs` on small. Re-run at load ~25, `tabs.e2e.mjs` and `first-session.e2e.mjs`: 39 passed, 1 flaky (raid-memo on small, passed on retry).
  - `pkga.e2e.mjs` and `results.e2e.mjs` after the swap: 10 passed. The Big Call test is the tip's, and it passes.
  - Screenshots: `tests/e2e/out/{phone,small}/pkga-07-takeover.png` (390×844 and 360×640).
- 4-seed study: `ECON_STUDY=1 ECON_FLAG=on ECON_PARTS=real,real-idle,real-env-greedy,real-idle-env-greedy,real-dedicated,real-idle-dedicated,dedicated npx vitest run --config tools/sim/vitest.config.ts tools/sim/econ.sim.ts`, on the tip (8d2d865, extracted with `git archive`) and on this tree.

## Remaining issues
- Petty Cash pays 1.4% of raid gold; 2–3% was expected.
- Classic board (Settings › Board › Classic): FloorPlan's boss sticky note clips at the board's left edge (tip code, not Package A).
- The 8–12 h rate swings 3–5 points between configurations that differ by one source, so the band was checked on 12 fresh seeds as well as the 4 guard seeds.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261225-claude-pkgA-build-006 -->`
- Commit message contains the change ID; hash recorded externally.
