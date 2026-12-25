# Package C: the real-simulator pass (proposal §12 step 7)

**Change:** `20261225-claude-pkgC-build-002` · **Base:** `claude/focused-ptolemy-0g8hln` 4c8f199 + `20261225-claude-pkgC-build-001` · **Author:** Claude (Package C build) · **Status:** measured. Rules batch 1 is built behind a switch and tested, and is **not switched on**: one keep metric fails (§3).

## 1. How it was measured

- **Engine and players.** Every number comes from the real simulator (`tools/sim/marcus.ts` `drive` over `src/v04/engine/simulate.ts`), not the C2 surrogate. The players are `REAL_PLAYER` (the rollout respected, Directors seated) with **roaming** crews (the realistic player) and **dedicated** crews (every open dungeon keeps a full crew). Each plays **continuous** (40 h straight) and **idle** (3 × 20 min a day, 35 real days). Seeds `pace-a` to `pace-d`, 40 h of play. Runner: `tools/sim/empire.sim.ts` (one process per seed), guards in `tools/sim/empire.ts`.
- **"Before"** is today's game with today's simulated player (supervisor levels that pay back within 2 h). **"C2"** switches on rules batch 1 (`EMPIRE_RULES.branches`): Branch Offices takings 3 × 1.42^(n−1) × L × 2^(milestones + grade), levels ×1.06, three promotions at 25 / 100 / 200 (×2, 45 min of takings), no staff, the **30-minute in-tray**, the Interim at a level-25 branch. The player is the proposal's branch spender (§2.3): "Level all, best value first" inside a 1 h window from the wallet, then up to 40% of the wallet on anything that pays back within 8 h. Souls and gear dust keep today's per-supervisor rates (read at min(level, 20)).
- **Sellers** sell whenever the offer at least doubles what they hold. Payback is the time until the 15-minute gold-in rate is back to the rate before the sale. The Silent Partners formula is rules batch 2 and not built, so sellers sell on **today's shares**.
- Reproduce: `EMPIRE_STUDY=1 EMPIRE_POLICIES=real,real-idle,real-c2,real-idle-c2,… EMPIRE_SEEDS=pace-a EMPIRE_OUT=dir npx vitest run --config tools/sim/vitest.config.ts tools/sim/empire.sim.ts` (one seed a process), then `EMPIRE_MERGE=dir … empire.sim.ts`. The merged table is [sim/2026-12-25-guard-table.md](sim/2026-12-25-guard-table.md) and the numbers are in [sim/2026-12-25-guards.json](sim/2026-12-25-guards.json).

## 2. The guards, before and after (4 seeds, 40 h)

| Guard (§2.3) | Roaming, today | Roaming, C2 | Dedicated, today | Dedicated, C2 |
|---|---|---|---|---|
| **Keep:** frontier win at 30–40 h ≤ 80% (continuous) | 68.5% ✓ | 79.4% ✓ (edge) | 58.3% ✓ | 63.0% ✓ |
| **Keep:** clears/h 30–40 h ≤ 1.2× the 8–12 h rate | 0.93× ✓ | 0.95× ✓ | 0.96× ✓ | 0.80× ✓ |
| **Keep:** idle frontier win at 30–40 h ≤ 80% | 65.5% ✓ | 66.4% ✓ | 68.2% ✓ | 79.4% ✓ (edge) |
| **Keep:** idle depth at 40 h ≤ 1.5× continuous | 1.42× ✓ (D39 ÷ D27.5) | **1.21×** ✓ (D44 ÷ D36.5) | **1.58× ✗** (D38 ÷ D24) | **1.25×** ✓ (D33 ÷ D26.5) |
| **Keep:** idle gold < 10¹² by day 35, ≥ 30 days | 4.5 × 10⁹ ✓ | 3.1 × 10¹¹ ✓ | 3.9 × 10⁹ ✓ | 4.0 × 10⁹ ✓ |
| **Added:** idle layer reaches the crew at 8–20 h ≥ 50%, continuous | **−3.3% ✗** (64% of gold) | **55.3%** ✓ | 21.8% ✗ | 62.8% ✓ |
| **Added:** the same, idle | 43.6% ✗ | **70.3%** ✓ | 44.4% ✗ | 81.9% ✓ |
| **Added:** an unstaffed branch pays as a staffed one | ✗ (×(1 + 0.1 × staff)) | ✓ (unit test) | | |
| **Re-rule:** rank 3 inside 1–3.5 h (the Forge at rank 4 waits for reviews) | 2.9–3.8 h | 2.1–2.7 h ✓ | | 2.3–3.1 h ✓ |
| **doc 41 metric:** frontier win at 10–12 h in 55–70% | 71.4% (1 pt over) | **90.0% ✗** | 53.9% | **78.2% ✗** |
| Best depth at 10 / 20 / 30 / 40 h (median) | D6 / 13 / 21 / 27.5 | D8 / 17.5 / 27 / **36.5** | D6 / 13 / 18.5 / 24 | D6.5 / 14 / 20 / 26.5 |
| Idle best depth at 10 / 20 / 30 / 40 h | D9.5 / 22 / 32 / 39 | D11 / 24.5 / 36.5 / 44 | D9.5 / 20.5 / 30 / 38 | D8 / 16 / 24 / 33 |
| D5 clear (continuous, per seed) | 6.7–8.0 h | 5.8–6.4 h | | 6.5–7.6 h |

**Sellers** (sell at every doubling; today's shares):

| Guard (added) | Today's rules | C2 branches, today's shares |
|---|---|---|
| first-sale value ≥ 50 partners | **✗** +3 shares at D5 (6.7–8.0 h) on every seed | **✗** +3 at D5 (5.8–6.4 h) |
| worst income payback before 75 h ≤ 1.0 h | **✗** 7.1–9.0 h | **✗** 3.2–4.2 h |
| frontier win at 30–40 h ≤ 90% | **✗** 99.8% | **✗** 91.9% |
| best depth at 40 h | D34.5 (never-seller D27.5) | D56.5 |

These three need the Silent Partners formula (batch 2). Today's numbers are the honest case for it: the first offer is worth +6% and takes 7–9 h to pay back, and a seller steamrolls the late game (99.8%).

## 3. What held, and what didn't

- **The 30-minute in-tray holds** (lead decision). With a **1 h tray** (the generous option) the idle player banks **1.2 × 10¹² gold by day 35 (guard ✗)**, reaches D47 at 40 h, and wins 98.9% of its frontier raids at 8–12 h. The 30-minute tray keeps every idle guard green with room to spare (1.21× against the 1.5× guard; 3.1 × 10¹¹ against 10¹²).
- **Branch Offices do what Tommy asked.** The idle layer's income now reaches the crew (−3% → 55% continuous, 44% → 70% idle). The continuous player is 9 dungeons deeper at 40 h (D36.5 against D27.5; C2's model said D32.7). Dedicated crews stop failing the idle guard (1.58× → 1.25×), because a branch no longer pays for its staff.
- **One metric fails: the 12 h company wins too much.** The frontier win at 10–12 h goes from 71% to **90%** (roaming) and from 54% to 78% (dedicated). Doc 41's band is 55–70%. This is headroom in the mid game. The extra gold buys more training and gear than the dungeons at 8–12 h ask for, which C2's surrogate (win rates read only through headroom, which it found to be 0) could not see. The 30–40 h band holds, at 79.4%, with almost no margin.
- **The named knob, tried:** C2's q at half (`takingsScale` 0.5: takings and prices halved together, so every payback is unchanged) gives 10–12 h **79.1%** (still ✗), 30–40 h 78.6%, D35 at 40 h, idle 1.19×, export 61% / 75%. It does not close the gap. The knob that would is in the mid game's prices, not the idle layer's: a slower branch ladder (τ0 or the level growth), or the review re-key of batch 2 that moves the rank-gated power by play time.
- **Decision for the lead / Tommy:** either accept a stronger 8–12 h stretch as the price of "the idle dungeons fund my staff" (and re-rule the doc 41 band), or tune the branch ladder before batch 1 ships. Batch 1 is not switched on in this build.

## 4. Rules batch 1 as built (behind `EMPIRE_RULES.branches`)

- `engine/branchRules.ts`: the numbers (C2 §8) and the in-tray. `engine/branches.ts`: rows, Level all (hires, levels and promotions, never outside the window), `promoteBranch`, and the save migration `migrateBranches`. The migration picks the branch level and grade whose takings are closest at or above today's supervisor rate (never below, at most +10% on the golden saves; a grade not yet bought waits as a promotion). It runs once on load (`save.ts`) and is marked with `branchRules: 1`, which new companies carry from the start.
- Hooks: `data05.ts` (`managerCost`, `managerLevelCost`), `dungeon.ts` (`pendingIncome`: the takings, the tray, souls and gear at min(level, 20), and the Interim's level-25 branch; `hireManager`'s "Make it permanent" keeps level 25), and `simulate.ts` (every simulated player uses the branch spender under the rules).
- The screens follow the switch: Promote at a gate, the grade names, "Staff: none needed", the in-tray bar and line on the welcome-back sheet ("In-tray: 30 min of takings · full, waiting for you … Nothing is lost").
- With the switch on, these existing tests change by rule and would be re-ruled with this table: `v06-forge` (+25% / +15% a level and ×2 every 10th), `v10-balance` (hire growth 1.5, the taper's overnight banking), `v08-first-session` (the Interim's level-1 pay), `v08-franchise` (synergy on today's formula), `v09-remodel` (banking at the old staffing: branches have none). A dry run with the switch on (12 of 262 tests in the affected files) found nothing else: the golden saves load and migrate (`save-corpus`, `save`), and the pacing guards in `v05-economy` hold. The batch's own tests are in `tests/pkgc-branch-rules.test.ts` (they switch the rules on and restore them).
