# Dungeon Enterprise economy (M3) · Q2's model and recommended constants

Q2 · 2027-01-01 · for H1's engine and the lead. Design: PR #179 (DA-058 exponential Enterprise growth; DA-059/DA-060 investor prestige restarts the businesses only; Revenue separate from adventure Gold, no exchange). Reference curve: the PoC engine (codex/poc-four-modes-1230 `play/engine.js`), retuned so the early game is slower (docs/99) and the first investor restart pays at 45–90 minutes of active play.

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
| offline | Supervised businesses at 100% for up to 8 h; a manual batch in progress finishes once | Transparent, settled once |
| investorAt | 30M Revenue earned this run for the first investor | |
| investors | floor((earned / (30M × multiplier^0.5))^0.5) | Square-root growth; the threshold rises with the multiplier already held |
| investorPct | +10% profits per investor, for good | As the PoC |
| Restart rule (player-facing recommendation) | Restart when the offer at least doubles profits | The offer panel can say "×2 profits: worth restarting" |

Eight businesses (the PoC's first eight, re-priced):

| Business | Price to open | Payout / batch / level | Batch (s) | Supervisor | Partner |
|---|---:|---:|---:|---:|---|
| Slime Farm | 4 | 1 | 2 | 60 | Mushroom Grove |
| Mushroom Grove | 60 | 16 | 4 | 900 | Potion Distillery |
| Potion Distillery | 1.2K | 240 | 8 | 15K | Slime Farm |
| Mimic Workshop | 30K | 4.5K | 12 | 400K | Goblin Mine |
| Goblin Mine | 900K | 100K | 18 | 12M | Infernal Foundry |
| Infernal Foundry | 36M | 3M | 30 | 500M | Mimic Workshop |
| Trap Works | 1.5B | 90M | 45 | 25B | Infernal Foundry |
| Dragon Bank | 70B | 3B | 60 | 1.2T | Trap Works |

## How the numbers are measured

- **The player.** They look in every 3 s (the "active" style). Each look, they tap every idle manual business, then buy by payback: the affordable level, opening or supervisor that recovers its price soonest, within 1.5× of the best payback of any option; otherwise they save for the better one. A supervisor is worth at least half of the business's nonstop rate to them, because it earns offline and frees taps. Deterministic.
- **When to restart.** Two rules are reported:
  - **double** (the policy used for runs in a row): accept when the offer at least doubles profits;
  - **pays**: accept when, 30 minutes after restarting, the restarted company earns more per second than the one that kept going.
  With **double**, run 1 lands at 72–74 min for players who look in every 2–6 s, and at 93 min for an idle player (every 15 s). **pays** is stricter: 90–95 min for active styles.
- **Guards** (economy.test.ts, fast):
  - run 1's restart is at 45–90 min;
  - each of the next five runs is faster;
  - Slime Farm is under level 30 at 2 min (the PoC reached 41 in about 30 s);
  - the first supervisor comes after 30 s;
  - the model imports nothing outside `src/enterprise/sim` (Revenue isolation).

## Report

Dungeon Enterprise economy (M3) · active player looks every 3 s · restart when the offer doubles profits
openingCash 20, growth 1.12, milestones ×2 at 25/50/100/150/200/250…, speed-ups at 25/100, partner +25%, offline 100% up to 8 h, investors: first at 30.0M earned, 1×(earned/(at×mult^0.5))^0.5, +10% each

**Runs in a row**
| Run | Restart at (min) | First offer (min) | Investors gained | Profits before → after | Earned this run | Revenue/s at restart |
|---|---|---|---|---|---|---|
| 1 | 73 | 25 | 10 | ×1.0 → ×2.0 | 3.21B | 4.21M |
| 2 | 50 | 15 | 20 | ×2.0 → ×4.0 | 18.2B | 39.5M |
| 3 | 39 | 8.6 | 41 | ×4.0 → ×8.1 | 103B | 363M |
| 4 | 26 | 4.7 | 81 | ×8.1 → ×16.2 | 560B | 2.87B |
| 5 | 19 | 3.0 | 175 | ×16.2 → ×33.7 | 3.73T | 18.6B |
| 6 | 15 | 2.0 | 418 | ×33.7 → ×75.5 | 30.6T | 276B |
| 7 | 11 | 1.3 | 853 | ×75.5 → ×160.8 | 190T | 1.99T |
| 8 | 10 | 0.9 | 1832 | ×160.8 → ×344.0 | 1.28Qa | 5.65T |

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

**Opening and automation**
| Business | Run 1: opened (min) | Run 1: supervisor (min) | Run 2: opened (min) | Run 2: supervisor (min) | Run 3: opened (min) | Run 3: supervisor (min) |
|---|---|---|---|---|---|---|
| Slime Farm | 0.0 | 0.8 | 0.0 | 0.5 | 0.0 | 0.3 |
| Mushroom Grove | 0.7 | 2.5 | 0.3 | 1.4 | 0.2 | 0.8 |
| Potion Distillery | 2.3 | 4.8 | 1.1 | 2.5 | 0.7 | 1.4 |
| Mimic Workshop | 5.8 | 13 | 2.9 | 6.7 | 1.7 | 3.6 |
| Goblin Mine | 12 | 33 | 6.1 | 17 | 3.3 | 8.6 |
| Infernal Foundry | 31 | 55 | 16 | 28 | 8.1 | 15 |
| Trap Works | 71 | — | 36 | — | 19 | — |
| Dragon Bank | — | — | — | — | 39 | — |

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
| attentive | 2 s | double | 72 | 50 | 39 |
| attentive | 2 s | pays | 90 | 49 | 25 |
| active | 3 s | double | 73 | 50 | 39 |
| active | 3 s | pays | 91 | 50 | 24 |
| casual | 6 s | double | 74 | 51 | 41 |
| casual | 6 s | pays | 95 | 53 | 28 |
| idle | 15 s | double | 93 | 61 | 44 |
| idle | 15 s | pays | 123 | 48 | 28 |

## Notes for H1 and the lead

- **Numbers.** JavaScript doubles reach about 1e308. Run 8 earns about 1.3Qa in about 10 minutes. M3 stays far below the limit, but M7's regions and long play will need a big-number plan (log-space or a mantissa/exponent type) before about 1e300, as PR #179 asks.
- **Later runs.** They get short (run 8: 10 min, at ×344). That's intended for "each loop faster", but the one-district street runs out of content there. M7's regions, or a ninth-plus business, should land before runs go under about 10 min.
- **Offline is a top-up, not a substitute.** Eight hours away adds 6× what run 1 has earned by 30 min, and 15× at the restart point. An hour played actively still earns far more, which keeps active play worthwhile. The 8 h cap is the main lever if Tommy wants more idle value.
- **Supervisors.** The active player automates Slime at about 1 min, Grove at about 2.5, Distillery at about 5, Mimic at about 13, Mine at about 33 and Foundry at about 55 in run 1. Trap Works and Dragon Bank aren't automated before the first restart.
- **Not modelled:** regions and markets (M7), rival purchases, research, the painted-district interaction cost (taps are free here), and any save or clock edge cases (the engine's job).
