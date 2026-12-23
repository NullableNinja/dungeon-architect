# 20261224-claude-v10-balance-001

- Change ID: 20261224-claude-v10-balance-001
- Date/time (timezone): 2026-12-23 UTC (v1.0 batch, dated 2026-12-24)
- Actor / role: Claude (systems designer-engineer sub-agent), the v0.10 balance pass (doc 43 W2)
- Task ID and branch: doc 41 §4 "v0.10" steps 1–4; worktree branch reset to local `v1-int` at 391c17d (v0.9.2 + v0.10 battle controls). Not pushed; version unchanged.
- Base commit: 391c17d
- Status: see ledger entry

## Work performed
- **Step 1, R-078 simulator realism (built first).** `REAL_PLAYER` in simulate.ts: `rollout` (Strategy Board, careers, contracts, Forge, Treasury and temps only once `isEarned`; Case Files pages claimed once open) and `directors` (seat the recommended Director in the raided dungeon, level it with souls). Marcus's driver gains `real`, `real-attentive`, `real-remodel`, `real-idle` and frontier-only win counts. New tools/sim/balance.ts and balance.sim.ts measure every doc 41 metric (`midFrontier` snapshots, crew ×2 and ÷2 probes, gold find, the D5 swap, the stance study, the 40 h runs, dead zones, the D200 finite check).
- **Step 2 (D3).** Board fatigue (`boardHit`, `fatigueFloorPctAt`: 0 before D5, +10% a dungeon, 30% from D7; board statuses and the Sewer poison floored inside fights); the fire code (`trapRows`, `fireCodeGrows`, `trapBreaksFireCode`; editor, build sites, `addTrap`, `autoRemodel`, `designSwaps`); Chain Reaction one neighbour at 25%; synergy income per kind; gold find best two + soft cap 300.
- **Hero curve (the pass's own call, §3.2 of doc 44):** `escalationCap` 60 → 4, new `lateDungeonPower` ×1.3. On the old curve any floor walls the first run at D7–D9 by 20 h.
- **Step 3 (D14), R-039.** `recommendedStance` (3 scratch seeds, 2-point margin) and `applyRecommendedStance` (Auto-continue only; `raid.autoStance`, repaired; a manual choice clears it). "Recommended" tag on the intro chips (`--v10-rec-*` tokens mapped in theme09.css).
- **D12, R-011 rollout:** Case Files D2, Item Audits at the first L100 item (`item_level`), Divisions D10 (`divisionsUnlocked` reads the rollout), Contracts at 4 wins in D3, the Board at 5 wins in D4, room levels at the D4 clear, Remodel at 4 wins in D5 (`wins`). Grandfathered through memo marks, usage signals and buyouts. docs/35 updated.
- **D13 (a), R-054:** `escapeTheft` ignores locks; worn items, this raid's loot and the audited item stay safe. Handbook theft lines corrected (help/handbook.ts, content/handbook.json: two strings).
- **Step 4:** R-082 board banking (`boardTouched` in `withStaffBanking`; `incomeTiles` milestone denominator); R-064 card shrines once per raid with a guaranteed skill, stat cards ×3 (`raid.dealt`, repaired); R-081 Directors (aura +2%/level, ×2 vs countered parties, body from the best final defender, `recommendDirector` by counters, "Best Director for this party" on the threat chip); supervisor hire growth 2.4 → 1.5.
- **UI copy:** fatigue floor in the trap and corridor drawers; "Fire code: at most 2 traps in a row." in the corridor drawer and the Remodel editor (with the 25% chain and per-kind income); the gold-find cap on the personnel file; the fatigue line in the raid log.
- **Docs:** docs/44 (new), docs/35, docs/43 W2 statuses; R-073, R-079 and R-032/R-074 recorded as todo.

## Evidence & reproducible steps
- `npx tsc --noEmit` clean; `npx tsc --noEmit -p tools/sim/tsconfig.json` clean.
- `npx vitest run --maxWorkers=2`: 96 files passed, 9 skipped; 1,419 tests passed, 53 skipped. tests/v10-balance.test.ts: 28 tests (+1 LONG_GUARDS).
- Re-ruled tests (decision changes, with comments citing this change): v08-threat-advice (×3 stat cards), v05-raid (locked item stolen), v08-franchise (per-kind income, one-neighbour chain), v08-unlocks, v09-remodel, v092-gameplay-ui, v10-int, v09-decisions, v07b-divisions, v07b-divisions-ui (rollout), v092-saves-safety (the hero curve past D4).
- `npm run build` OK.
- Phone smoke 40/40 (`npx playwright test -c local.config.mjs` in tests/e2e: imports playwright.config.mjs, chromium at /opt/pw-browsers/chromium, port 4391; not committed).
- Balance study (4 seeds × 40 h, realistic player; before = 391c17d + simulator only, after = this change):
  - 12 h company frontier win 80.2% → 60.4%; 40 h 91.3% → 67.1%; clears/h ratio 2.6× → 1.2×; designing ÷ attentive depth 2.7× → 1.04×; gold find at 20 h +2,171% → +297.5%; non-finite to D200 0 → 0; D1 median 38.8 → 39.4 min.
  - Crew ×2: D8 −7.3 → +2.1 (base 88%), D19 0 → +10.4, 12 h −1.1 → +12.5, 20 h 0 → +13.6 (target 15: partly met).
  - Stance spread at D8: ±2.6 → −3.1/+1.6 (target ±5: not met). D5 swap gain +15.6 → 0 (target +10–15: overshoot). Gaps over 75 min in the first 10 h: longest 176 → 141 min (not met).
  - Full tables and the curve sweep: docs/44 §3.

## Risks / blockers / outstanding work
- The hero curve retune (cap 4, ×1.3) is beyond Decision 3's wording: the lead should confirm it. Late pace is now D26–28 at 40 h (was D54).
- Not met: crew ×2 ≥ 15 at D8 (ceiling), stance ±5, D5 swap +10–15, no 75 min gap. Proposed next knobs are in docs/44 §3.4.
- The Handbook copy edits touch the guidance team's help/ area (two strings). No screenshot of the "Recommended" chip tag at 390×844 was taken; the smoke suite passed.

## Handoff
- Next owner/action: lead review of docs/44 §3.2 and §3.4; merge with W1/W3/W4; then Tommy's playtest of the new curve.
- Related ledger entry: 20261224-claude-v10-balance-001
