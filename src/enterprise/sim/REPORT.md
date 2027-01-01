# Dungeon Enterprise economy (M3) · Q2's model and recommended constants

Q2 · 2027-01-01 (revised with the lead's decisions: the doubling rule, the 8 h cap, 12 businesses, role-based ids, one formatter) · for H1's engine and the lead. Design: PR #179 (DA-058 exponential Enterprise growth; DA-059/DA-060 investor prestige restarts the businesses only; Revenue separate from adventure Gold, no exchange). Reference curve: the PoC engine (codex/poc-four-modes-1230 `play/engine.js`), retuned so the early game is slower (docs/99) and the first investor restart pays at 45–90 minutes of active play.

**Code.**
- `economy.ts`: every constant (`ENTERPRISE`) and pure function (buy, supervise, time, offline, investors, restart).
- `player.ts`: the simulated player and the restart rules.
- `report.ts`: these tables.
- `economy.test.ts`: invariants plus the pacing guards.
- Re-run: `npm run sim:enterprise` (about 10 s). The tables below are its output.

## Recommended constants (the proposal)

| Constant | Value | What it does |
|---|---|---|
| openingCash | 20 | Revenue at the start of every run |
| growth | 1.12 | Level L+1 costs base × 1.12^L (the PoC's 1.105 made the start too fast) |
| milestones | ×2 payout at 25, 50, 100, then every 50 to 400, then every 100 to 1000 | The big "next goal" jumps |
| speedups | Batch time halves at 25 and 100 | As the PoC |
| partnerBonus | +25% while the partner business is open | DA-051's optional supply link, simplified |
| offline (the lead, approved) | The online rule (`advance`) for up to 8 h away: supervised businesses run every batch; a manual batch in progress finishes once | One rule online and away (H1's engine settles the same way); settled once |
| investorAt | 30M Revenue earned this run for the first investor | |
| investors | floor((earned / (30M × multiplier²))^0.5) | Square-root growth; the threshold rises with the square of the multiplier already held, so later runs shorten gradually (above 20 min through run 8) |
| investorPct | +10% profits per investor, for good | As the PoC |
| Restart rule (the lead, approved) | "Worth restarting when it doubles profits" | Shown on the offer panel |

Twelve businesses. Ids are role-based (`biz1` … `biz12`). **Names are provisional** (the PoC's), held in one table (`PROVISIONAL_NAMES`) for the design to replace.

| Id | Provisional name | Price to open | Payout / batch / level | Batch (s) | Supervisor | Partner |
|---|---|---:|---:|---:|---:|---|
| biz1 | Slime Farm | 4 | 1 | 2 | 60 | biz2 |
| biz2 | Mushroom Grove | 60 | 16 | 4 | 900 | biz3 |
| biz3 | Potion Distillery | 1.2K | 240 | 8 | 15K | biz1 |
| biz4 | Mimic Workshop | 30K | 4.5K | 12 | 400K | biz5 |
| biz5 | Goblin Mine | 900K | 100K | 18 | 12M | biz6 |
| biz6 | Infernal Foundry | 36M | 3M | 30 | 500M | biz4 |
| biz7 | Trap Works | 1.5B | 90M | 45 | 25B | biz6 |
| biz8 | Dragon Bank | 70B | 3B | 60 | 1.2T | biz7 |
| biz9 | Haunted Lumber | 3.5T | 120B | 75 | 60T | biz10 |
| biz10 | Screaming Tavern | 180T | 5T | 90 | 3Qa | biz11 |
| biz11 | Enchantment Emporium | 9Qa | 200T | 120 | 150Qa | biz12 |
| biz12 | Portal Freight | 450Qa | 8Qa | 150 | 7.5Qi | biz9 |

**One formatter.** Every Revenue amount is typed `Revenue` (a double for now) and displayed through `formatRevenue`. The report and action refusals use it, and a test checks that. A big-number type drops in at that one place.

## How the numbers are measured

- **The player.** They look in every 3 s (the "active" style). Each look, they tap every idle manual business, then buy by payback: the affordable level, opening or supervisor that recovers its price soonest, within 1.5× of the best payback of any option; otherwise they save for the better one. A supervisor is worth at least half of the business's nonstop rate to them, because it earns offline and frees taps. Deterministic.
- **When to restart.** Two rules are reported:
  - **double** (the policy used for runs in a row): accept when the offer at least doubles profits;
  - **pays**: accept when, 30 minutes after restarting, the restarted company earns more per second than the one that kept going.
  With **double**, run 1 lands at 72–74 min for players who look in every 2–6 s, and at 93 min for an idle player (every 15 s). **pays** is stricter: 90–95 min for active styles.
- **Guards** (economy.test.ts, fast):
  - run 1's restart is at 45–90 min;
  - each later run is faster through run 8, and every run stays above 20 min;
  - biz1 is under level 30 at 2 min (the PoC reached 41 in about 30 s);
  - the first supervisor comes after 30 s;
  - the model imports nothing outside `src/enterprise/sim` (Revenue isolation).

## Report

Dungeon Enterprise economy (M3) · business names are PROVISIONAL (PoC names) · active player looks every 3 s · restart when the offer doubles profits
openingCash 20, growth 1.12, milestones ×2 at 25/50/100/150/200/250…, speed-ups at 25/100, partner +25%, offline: the online rule up to 8 h, investors: first at 30.0M earned, 1×(earned/(at×mult^2))^0.5, +10% each

**Runs in a row**
| Run | Restart at (min) | First offer (min) | Investors gained | Profits before → after | Earned this run | Revenue/s at restart |
|---|---|---|---|---|---|---|
| 1 | 73 | 25 | 10 | ×1.0 → ×2.0 | 3.21B | 4.21M |
| 2 | 61 | 19 | 20 | ×2.0 → ×4.0 | 52.2B | 54.5M |
| 3 | 54 | 12 | 42 | ×4.0 → ×8.2 | 859B | 1.92B |
| 4 | 48 | 8.6 | 87 | ×8.2 → ×16.9 | 15.6T | 46.6B |
| 5 | 45 | 6.8 | 197 | ×16.9 → ×36.6 | 336T | 1.33T |
| 6 | 32 | 4.1 | 376 | ×36.6 → ×74.2 | 5.70Qa | 17.3T |
| 7 | 26 | 4.0 | 742 | ×74.2 → ×148.4 | 91.0Qa | 806T |
| 8 | 23 | 2.9 | 1949 | ×148.4 → ×343.3 | 2.51Qi | 43.2Qa |

**Run 1 revenue curve** (restart pays by the 30-minute comparison at 91 min)
| Minute | Revenue/s | Earned this run | Cash |
|---|---|---|---|
| 1 | 11.4 | 244 | 18.2 |
| 2 | 29.9 | 1.65K | 787 |
| 5 | 653 | 55.8K | 3.28K |
| 10 | 4.92K | 894K | 326K |
| 15 | 19.4K | 4.02M | 577K |
| 30 | 54.4K | 47.4M | 34.3M |
| 45 | 1.07M | 435M | 1.28M |
| 60 | 1.58M | 1.75B | 427M |

**Opening and automation** (runs 1, 4 and 8)
| Business | Run 1: opened (min) | Run 1: supervisor (min) | Run 4: opened (min) | Run 4: supervisor (min) | Run 8: opened (min) | Run 8: supervisor (min) |
|---|---|---|---|---|---|---|
| Slime Farm | 0.0 | 0.8 | 0.0 | 0.1 | 0.0 | 0.1 |
| Mushroom Grove | 0.7 | 2.5 | 0.1 | 0.4 | 0.1 | 0.1 |
| Potion Distillery | 2.3 | 4.8 | 0.3 | 0.8 | 0.1 | 0.2 |
| Mimic Workshop | 5.8 | 13 | 0.9 | 1.9 | 0.3 | 0.4 |
| Goblin Mine | 12 | 33 | 1.7 | 4.6 | 0.3 | 0.7 |
| Infernal Foundry | 31 | 55 | 4.1 | 7.6 | 0.7 | 1.1 |
| Trap Works | 71 | — | 9.6 | 20 | 1.1 | 2.6 |
| Dragon Bank | — | — | 19 | 42 | 1.9 | 3.9 |
| Haunted Lumber | — | — | 40 | — | 3.9 | 8.9 |
| Screaming Tavern | — | — | — | — | 7.7 | 14 |
| Enchantment Emporium | — | — | — | — | 12 | 23 |
| Portal Freight | — | — | — | — | 20 | — |

**Prices**
| Business | Batch (s) | Level 1 | Level 10 | Level 25 | Level 50 | Level 100 | Level 200 | Supervisor |
|---|---|---|---|---|---|---|---|---|
| Slime Farm | 2 | 4.00 | 11.1 | 60.7 | 1.03K | 298K | 24.9B | 60.0 |
| Mushroom Grove | 4 | 60.0 | 166 | 911 | 15.5K | 4.47M | 374B | 900 |
| Potion Distillery | 8 | 1.20K | 3.33K | 18.2K | 310K | 89.5M | 7.47T | 15.0K |
| Mimic Workshop | 12 | 30.0K | 83.2K | 455K | 7.74M | 2.24B | 187T | 400K |
| Goblin Mine | 18 | 900K | 2.50M | 13.7M | 232M | 67.1B | 5.61Qa | 12.0M |
| Infernal Foundry | 30 | 36.0M | 99.8M | 546M | 9.29B | 2.68T | 224Qa | 500M |
| Trap Works | 45 | 1.50B | 4.16B | 22.8B | 387B | 112T | 9.34Qi | 25.0B |
| Dragon Bank | 60 | 70.0B | 194B | 1.06T | 18.1T | 5.22Qa | 436Qi | 1.20T |
| Haunted Lumber | 75 | 3.50T | 9.71T | 53.1T | 903T | 261Qa | 21.8Sx | 60.0T |
| Screaming Tavern | 90 | 180T | 499T | 2.73Qa | 46.4Qa | 13.4Qi | 1.12Sp | 3.00Qa |
| Enchantment Emporium | 120 | 9.00Qa | 25.0Qa | 137Qa | 2.32Qi | 671Qi | 56.1Sp | 150Qa |
| Portal Freight | 150 | 450Qa | 1.25Qi | 6.83Qi | 116Qi | 33.6Sx | 2.80Oc | 7.50Qi |

**Offline, 30 min into run 1** (4 supervisors, 54.4K/s active, 9.99K/s supervised)
| Away | Earned while away | Counted | × this run so far | Same time played actively |
|---|---|---|---|---|
| 15 min | 9.79M | 0.25 h | ×0.21 | 388M |
| 1 h | 36.8M | 1.00 h | ×0.78 | 10.6B |
| 4 h | 145M | 4.00 h | ×3.05 | (over an hour: not simulated) |
| 8 h | 289M | 8.00 h | ×6.08 | (over an hour: not simulated) |
| 24 h | 289M | 8.00 h (cap) | ×6.08 | (over an hour: not simulated) |

**Offline, at run 1's restart** (6 supervisors, 4.21M/s active, 1.71M/s supervised)
| Away | Earned while away | Counted | × this run so far | Same time played actively |
|---|---|---|---|---|
| 15 min | 1.65B | 0.25 h | ×0.51 | 5.80B |
| 1 h | 6.27B | 1.00 h | ×1.95 | 69.2B |
| 4 h | 24.7B | 4.00 h | ×7.70 | (over an hour: not simulated) |
| 8 h | 49.4B | 8.00 h | ×15.37 | (over an hour: not simulated) |
| 24 h | 49.4B | 8.00 h (cap) | ×15.37 | (over an hour: not simulated) |

**Player styles**
| Player | Looks every | Accepts when | Run 1 (min) | Run 2 (min) | Run 3 (min) |
|---|---|---|---|---|---|
| attentive | 2 s | double | 72 | 61 | 53 |
| attentive | 2 s | pays | 90 | 67 | 51 |
| active | 3 s | double | 73 | 61 | 54 |
| active | 3 s | pays | 91 | 66 | 52 |
| casual | 6 s | double | 74 | 63 | 55 |
| casual | 6 s | pays | 95 | 67 | 52 |
| idle | 15 s | double | 93 | 71 | 60 |
| idle | 15 s | pays | 123 | 79 | 53 |


## Notes for H1 and the lead

- **Numbers.** Doubles reach about 1e308; run 8 earns about 2.5Qi (2.5e18). Stay on doubles for M3 (the lead), with every display through `formatRevenue`. Plan the big-number type before about 1e300.
- **Later runs.** 73 → 61 → 54 → 48 → 45 → 32 → 26 → 23 min, all above 20 through run 8. Past run 8 the one-district street runs out. M7's regions should land by then.
- **All twelve businesses matter.** By run 8, biz12 opens at about 20 min. In run 1 the player reaches biz7, at 71 min.
- **Offline is a top-up, not a substitute.** Eight hours away adds 6× what run 1 has earned by 30 min, and 15× at the restart point. An hour played actively still earns far more.
- **Not modelled:** regions and markets (M7), rival purchases, research, the painted-district interaction cost (taps are free here), and save or clock edge cases (the engine's job).
