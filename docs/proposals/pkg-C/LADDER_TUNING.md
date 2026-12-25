# Package C: tuning the Branch Offices ladder (ChatGPT queue item 24)

**Change:** `20261225-claude-ladder-001` · **Author:** Claude (taking ChatGPT's queue item 24, docs/63 §1) · **Base:** the v0.21.0 tree · **Status:** measured. **No values of the four ladder levers pass. Rules batch 1 stays off** (`EMPIRE_RULES.branches = false`). The blocking guard is doc 41's 10–12 h band for the roaming continuous player (≤ 70%).

## 1. How it was measured

- **Same method as [SIMULATOR_PASS.md](SIMULATOR_PASS.md).** The real simulator (`tools/sim/marcus.ts` `drive`), `REAL_PLAYER`, with roaming and dedicated crews, each continuous (40 h) and idle (3 × 20 min a day). Seeds `pace-a`…`pace-d`. The doc 44 guards are computed by `tools/sim/empire.ts`.
- **Rule switches.** With batch 1 on, every player uses the branch spender: "Level all" in a 1 h window, then 40% of the wallet on anything that pays back in 8 h.
- **The levers:** τ0 (the price of level 1 → 2 in hours of base takings), level growth (the price ×g a level), the takings scale q (takings and prices together), and the milestone ×2 spacing (`speedAt`, `takingsAt`).
- **The tree moved since SIMULATOR_PASS** (v0.19–v0.21: Package B, the board themes). So "before" and "as built" are re-measured here, not copied.
- **Two-stage search:**
  - **screen:** continuous players, 20 h, 8 seeds (`pace-a`…`pace-h`; 140–190 frontier raids in the 10–12 h window);
  - **confirm:** the full 4-player, 40 h, 4-seed table on the closest candidate.
  - **Why 8 seeds:** 4 seeds put about ±5 points of noise on the 10–12 h win, so the screen uses 8.
- **Runner:** `tools/sim/ladder.sim.ts`, with these modes:
  - `LADDER_STUDY`: drive and save, merged by `empire.sim.ts`;
  - `LADDER_SCREEN`: the screen;
  - `LADDER_CATCHUP`: the 20 h save's Level all;
  - `LADDER_DEDICATED`: Package B's 20 h dedicated guard.
- **Variants** are `{ rules?, branch? }` JSON, applied to `EMPIRE_RULES` / `BRANCH` and restored afterwards (`DriverOptions.branch` in `marcus.ts`).
- **Reproduce the table:**
  - `LADDER_STUDY=1 LADDER_VARIANTS='{"today":{},"c2":{},"g115":{"branch":{"levelGrowth":1.15}}}' LADDER_PLAYERS=real,real-idle,real-dedicated,real-idle-dedicated LADDER_SEEDS=pace-a LADDER_HOURS=40 LADDER_OUT=dir npx vitest run --config tools/sim/vitest.config.ts tools/sim/ladder.sim.ts`, one process per seed;
  - then `EMPIRE_MERGE=dir npx vitest run --config tools/sim/vitest.config.ts tools/sim/empire.sim.ts`.
  - Output: [sim/2026-12-25-ladder-guard-table.md](sim/2026-12-25-ladder-guard-table.md) and [sim/2026-12-25-ladder-guards.json](sim/2026-12-25-ladder-guards.json).

## 2. Before and after (4 seeds, 40 h)

**Before** is today's rules (batch 1 off). **As built** is batch 1 on with the proposal's ladder (τ0 0.25, growth 1.06, q 1, ×2 at 25 / 50 / 100 then 200–500). **Closest** is the best candidate found, level growth 1.15 with everything else as built.

| Guard | Roaming before | Roaming as built | Roaming closest | Dedicated before | Dedicated as built | Dedicated closest |
|---|---|---|---|---|---|---|
| **doc 41: frontier win at 10–12 h in 55–70%** (continuous) | **73.7% ✗** | **92.6% ✗** | **82.8% ✗** | 64.0% ✓ | **85.7% ✗** | **54.3% ✗** |
| frontier win at 30–40 h ≤ 80% (continuous) | 67.8% ✓ | **80.9% ✗** | 77.3% ✓ | 66.7% ✓ | 74.3% ✓ | 66.5% ✓ |
| clears/h 30–40 h ≤ 1.2× the 8–12 h rate | 0.93× ✓ | 1.00× ✓ | 1.07× ✓ | 1.04× ✓ | 0.97× ✓ | 1.04× ✓ |
| idle frontier win at 30–40 h ≤ 80% | 66.7% ✓ | 67.4% ✓ | 76.4% ✓ | 63.4% ✓ | 70.3% ✓ | 69.1% ✓ |
| idle depth at 40 h ≤ 1.5× continuous | 1.41× ✓ | 1.14× ✓ | 1.11× ✓ | **1.51× ✗** | 1.21× ✓ | 1.13× ✓ |
| idle gold < 10¹² by day 35, ≥ 30 days | 1.1 × 10¹⁰ ✓ | 3.1 × 10¹¹ ✓ | 6.0 × 10⁹ ✓ | 1.6 × 10¹⁰ ✓ | 2.0 × 10¹¹ ✓ | 4.9 × 10⁸ ✓ |
| **added: idle layer reaches the crew at 8–20 h ≥ 50% (continuous)** | −6.8% ✗ | 53.7% ✓ | **47.7% ✗** | 2.0% ✗ | 56.6% ✓ | 54.9% ✓ |
| added: the same, idle | 43.0% ✗ | 72.5% ✓ | 67.7% ✓ | 59.2% ✓ | 74.0% ✓ | 74.2% ✓ |
| the idle layer's share of all gold, 8–20 h (continuous) | 62.2% | 59.9% | **6.5%** | 81.2% | 64.2% | **8.5%** |
| 30-minute in-tray | (n/a) | kept | kept | (n/a) | kept | kept |
| best depth at 10 / 20 / 30 / 40 h | D6 / 13.5 / 21 / 28 | D8.5 / 18.5 / 28.5 / 38.5 | D7 / 15.5 / 25 / 33 | D6 / 13 / 21 / 27.5 | D7.5 / 16.5 / 25.5 / 34 | D6.5 / 13 / 20 / 26.5 |

- **Batch 1 as built gets worse on this tree.** It now also fails the 30–40 h ≤ 80% keep guard (80.9%; SIMULATOR_PASS had 79.4%).
- **The closest ladder is not a fix.** Branches there are under 10% of the gold, so most of the idle layer that Tommy asked to fund the crew is gone. It also fails the export guard for the roaming continuous player, and still misses the band on both sides.
- **The sellers' guards** (first sale, payback, seller win) need rules batch 2's Silent Partners and were not re-run. SIMULATOR_PASS §2 stands.

## 3. The screen (continuous players, 20 h, 8 seeds; frontier win at 10–12 h)

| Variant (batch 1 on unless "today") | Roaming | Dedicated | Export 8–20 h, roaming / dedicated |
|---|---|---|---|
| today (off) | 70.1% | 66.7% | −0.1% / 3.7% |
| as built (C2) | 88.8% | 87.7% | 53.7% / 56.7% |
| ×2 milestones at 50 / 100 / 200, then 300–600 | 79.5% | 69.9% | 48.6% / 57.5% |
| level growth 1.10 | 83.0% | 69.5% | 51.1% / 61.6% |
| level growth 1.12 | 78.4% | 77.4% | 50.1% / 55.1% |
| **level growth 1.15** | **79.5%** | **60.0%** | 49.3% / 54.1% |
| level growth 1.15, milestones at 50 / 100 / 200 | 82.8% | 62.7% | 38.0% / 40.6% |
| τ0 0.6 | 84.2% | 67.6% | 48.2% / 57.2% |
| τ0 0.7 | 84.7% | 65.3% | 44.9% / 53.2% |
| q 0.25 | 91.5% | – | 53.5% / – |
| q 0.5, level growth 1.10 | 85.5% | 77.8% | 54.5% / 62.3% |
| q 0.5, level growth 1.15 | 80.0% | 71.8% | 45.2% / 53.2% |
| τ0 0.5 with growth 1.10 (q 1 or 0.5) | 66.7–71.3% | 54.0% | **23–27% / 13–20%** (almost no branches hired) |
| no branch hired at all: growth ≥ 1.20, or τ0 0.5 with growth ≥ 1.15 (τ0 1 and 4 on 4 seeds: 68.4% / 50.7%) | 67.8% | **54.0%** | none |

Four-seed screens of τ0 0.35 / 0.5 and other milestone and q mixes fall in the same ranges, at 75–92% roaming.

## 4. Why no values pass

- **The levers are coupled to hiring.** A hire costs 5 × the price of level 15 (`hireMult`, `hireLevel`), so τ0 and the growth set the hire's payback (5 × τ0 × g¹⁴ hours of base takings) as well as the ladder's.
  - Above about 8 h the simulated spender stops hiring: τ0 0.5 with g 1.10 (9.5 h) hires little, and τ0 1, g 1.20 or τ0 0.5 with g 1.15 hire nothing. τ0 0.6–0.7 with g 1.06 (6.8–7.9 h) still hire, and win 84%.
  - So every slower ladder slides from "branches as built" to "no branches".
- **With branches hired, the roaming player sits at 78–92% at 10–12 h.** With none hired, the dedicated player is at 54% (below the band's 55%) and the export guard has nothing to measure. No point on the slide holds both players: roaming needs ≤ 70% and dedicated ≥ 55%.
- **The power isn't mainly branch gold.**
  - q 0.25 (takings below today's supervisor income at 8–12 h) still gives 91.5%.
  - Most of the lift comes from souls and gear dust, which batch 1 keeps at today's per-supervisor rates read at min(level, 20) (`legacyLevelCap`). Cheap levels put every branch at 20 at once: at 12 h the as-built player holds 93 souls and q 0.25's player 72, against today's 33.
  - Diagnostic only, not one of the four levers: reading souls and dust at min(level, 5) takes the as-built roaming win from 88.8% to 80.8% and q 0.25's from 91.5% to 84.9%.
  - Dropping the staff need is the other batch 1 change; it is not on the ladder.
- **The band already fails before batch 1:** today's roaming player is at 73.7% on the 4 seeds (70.1% on 8).

## 5. The 20 h save's one-time Level all (as built and growth 1.15; `pace-a`, `pace-b`)

| Seed | Gold held | Branches | Levels after the migration | Level all at 15 min / 1 h / 8 h / any | Takings gain |
|---|---|---|---|---|---|
| pace-a | 33,156 | 14 | 102–285 | nothing / 2 promotions (76% of the gold) / + 5 levels (100%) / the same | +1% |
| pace-b | 27,129 | 13 | 106–275 | nothing / 2 promotions (87%) / the same / + 2 levels (99%) | +2% |

- The migration already sets each branch at the level whose takings match today's supervisor rate, which on a 20 h save is level 100–285.
- What is left to buy is the two grades waiting at their gates. The wallet is about 1% of an hour's takings (2.5–3.3 × 10⁶ gold an hour), so the one-time catch-up buys almost nothing; the first hour's takings buy far more.
- Both ladders give the same catch-up, because the save's levels sit past either ladder's payback point.

## 6. Decision and what's left

- **Kept off:**
  - `EMPIRE_RULES.branches` stays `false` and `BRANCH` is unchanged;
  - the tests that pin today's rules are unchanged;
  - the 30-minute in-tray is untouched;
  - the Crew economy (R1–R6) and Package A's levers are untouched.
- **Blocking guard:** doc 41's 10–12 h band, roaming continuous. The as-built ladder also fails 30–40 h ≤ 80% on this tree.
- **Options outside this item's levers** (each a Package C rules change, for the lead and Tommy):
  1. **Decouple the hire price from τ0 and the growth** (`hireMult`, `hireLevel`), so a slow ladder still hires.
  2. **Re-key souls and gear dust** to the branch rules instead of min(level, 20) (`legacyLevelCap`).
  3. **Re-rule the band** for the branch empire: SIMULATOR_PASS §3's "accept a stronger 8–12 h stretch".
  4. **Batch 2's review re-key**, which moves rank-gated power by play time.
- Options 1 and 2 together are the most promising. Option 2 alone took the roaming win down 8 points, and option 1 opens the slow-ladder range to measurement.

## 7. Re-run on the merged tree (origin/claude/v1-next 39847f5, change `20261225-claude-ladder-003`)

Package A (stars, Projects, Petty Cash, the Overtime souls re-tune), the raid redesign, Package D and the new Lords and loot pools landed after §1–§6. Same method. Output: [sim/2026-12-25-ladder-guard-table-v1next.md](sim/2026-12-25-ladder-guard-table-v1next.md) and [sim/2026-12-25-ladder-guards-v1next.json](sim/2026-12-25-ladder-guards-v1next.json).

**The screen** (20 h, 8 seeds, frontier win at 10–12 h, roaming / dedicated; export 8–20 h, roaming / dedicated):

| Variant | Roaming | Dedicated | Export |
|---|---|---|---|
| today (off) | 72.1% | 75.1% | −3.6% / 5.3% |
| as built | 87.4% | 85.2% | 50.8% / 57.2% |
| growth 1.10 | 84.2% | 75.3% | 53.4% / 57.6% |
| growth 1.12 | 79.9% | 72.4% | 47.7% / 53.7% |
| growth 1.15 | 84.5% | 72.5% | 43.5% / 49.7% |
| milestones at 50 / 100 / 200 | 81.6% | 80.6% | 48.1% / 59.6% |
| τ0 0.6 | 80.4% | 77.6% | 46.2% / 54.4% |

**The 40 h table** (4 seeds; frontier win at 10–12 h unless named):

| Guard | Roaming before | Roaming as built | Roaming growth 1.15 | Dedicated before | Dedicated as built | Dedicated growth 1.15 |
|---|---|---|---|---|---|---|
| **10–12 h in 55–70%** | 59.2% ✓ | **86.7% ✗** | **78.8% ✗** | **71.6% ✗** | **88.9% ✗** | 62.9% ✓ |
| 30–40 h ≤ 80% | 69.9% ✓ | 76.5% ✓ | 79.0% ✓ | 64.6% ✓ | 76.9% ✓ | 68.0% ✓ |
| clears/h ratio ≤ 1.2× | 1.2× ✓ | 0.8× ✓ | 0.8× ✓ | 0.8× ✓ | 0.9× ✓ | **1.3× ✗** |
| idle 30–40 h ≤ 80% | 68.7% ✓ | 69.6% ✓ | 79.7% ✓ | 60.9% ✓ | 71.1% ✓ | 67.8% ✓ |
| export 8–20 h ≥ 50% (continuous) | 1.4% ✗ | **49.8% ✗** | **41.5% ✗** | 4.6% ✗ | 55.6% ✓ | **47.2% ✗** |
| export 8–20 h ≥ 50% (idle) | 47.1% ✗ | 71.8% ✓ | 66.9% ✓ | 61.1% ✓ | 74.5% ✓ | 73.6% ✓ |
| idle layer's share of gold, 8–20 h | 64.4% | 58.8% | 5.5% | 81.2% | 61.6% | 7.3% |
| best depth at 40 h (continuous / idle) | D28.5 / D38.5 | D39.5 / D43 | D34 / D36.5 | D26.5 / D39 | D33.5 / D41.5 | D26.5 / D30.5 |

- **Same conclusion: no ladder passes.** Batch 1 stays off. Wherever branches get hired, roaming at 10–12 h is 78.8–87.4%.
- **On this tree the as-built ladder also misses the continuous export** (49.8%).
- **The band is noisy on 4 seeds.** Today's roaming player reads 59.2% on the guard's 4 seeds and 72.1% on 8. Today's dedicated player reads 71.6% and 75.1%, so it now misses the band with batch 1 off.
- **The idle depth and gold guards hold for all three rule sets.** The idle run's gold stays under 10¹² by day 35, over at least 34 real days.

