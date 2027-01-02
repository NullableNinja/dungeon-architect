# M5 shared adventure Gold: wallet model, Q2, 2027-01-01

This answers the lead's request for M5, the one wallet of docs/103 L-05.

- Sim: `tools/sim/wallet.sim.ts`.
- Reproduce: `Q2_WALLET=1 Q2_SEEDS=30 npx vitest run --config tools/sim/vitest.config.ts tools/sim/wallet.sim.ts`.
- It runs through the Defense, Expedition and Guild engines with production combat, at fh-shift 99aef8cd0 as merged into v1-q2.
- The Guild runs with L-02 and L-04 patched in memory until H1's constants land: GROTTO.base 3 and ENDLESS.gold 6 + 2f. The patch is restored in a `finally`.

## Findings and recommendations

1. **Income isn't within 1.5× yet: Expedition is the outlier.** At 15 min a trip, a trip pays 4,155 Gold/h at level 5. That compares with:
   - Defense: 2,349;
   - endless: 2,130;
   - the grotto: 1,360.
   The ratio of the highest mode to the lowest is 2.6–3.1×. Without the grotto it is 1.95×.
   - The result depends on the trip length, which no engine models. At 20 minutes Expedition is 3,116 Gold/h, at 25 it is 2,493 and at 30 it is 2,078.
   - **Recommend:** measure a real trip's play time in the playtest. Until then, scale Expedition Gold by about ×0.75: `clearGold` 150 → 110, and the treasure and battle Gold ×0.75. That gives about 3,100 Gold/h, within 1.5× of endless and Defense.
2. **The grotto is the material route.** At 1,360 Gold/h it's below 1.5× of the others on Gold alone, but it also pays thread (1 a clear). Judge it with thread's Blacksmith value, not on Gold. Don't raise its Gold.
3. **The Guild runs at the same time as the active modes.** Its Gold per hour is per game hour of dispatch, so it adds to whatever the player earns in Defense or Expedition while the party is out. With L-03 (8 clears) and L-07 (10–60 min), that's bounded. Any future increase to the Guild's Gold should account for this.
4. **Hero XP lines up.** Defense pays 118–136 XP/h per member, the grotto 142–160 and endless 151–154. Level 1 → 10 takes about 3 h in each. Expedition hero XP (L-06) isn't built yet.
5. **Sinks: Blacksmith growth ×1.15 outgrows income after about level 18.** A level's value (the Gold earned while earning its XP) grows about linearly, because the XP step is linear and Gold per XP is nearly flat at 12–14. 1.15^t is exponential.
   - With the base solved so that the level-5 step's gear costs 50% of its value (base 55), gear costs 1.1× a level's value at level 20 and 3× at level 30.
   - **Recommend growth 1.10 and base ≈ 70 a piece.** Gear then costs 0.4–0.75× a level's value from level 3 to 25, and 1.0× at 30.
   - Growth 1.08 with base ≈ 75 stays at 0.34–0.63×.
   - The first tier, 1→2 (1.9× at 1.10), should come with the recruit, so the first upgrade isn't the most expensive relative to income.
6. **Training at 20% of the level value** costs 24 Gold for the 1→2 step, 132 for 5→6, 284 for 10→11 and about 715 for 30→31. It stays affordable and proportional. Keep it.
7. **Break-even.** The Gold per hour the sinks can take without the wallet piling up: about 1,860 at level 1, 2,420 at L3, 2,500 at L5, 2,580 at L8 and 2,640 at L10 (the mean of the modes). Gear (about 50%) plus training (20%) takes about 70% of that in the L5–L15 band. That leaves about 30% for recruitment fees.
   - **Recommend recruits, flat by rarity, set by hours of break-even income:** common 0 (free, like the live game's ruling); uncommon ≈ 1,200 (half an hour at L5); rare ≈ 2,500 (one hour); epic ≈ 5,000 (two hours).

Caveats:
- Gold per XP beyond level 10 is held at level 10's value, because the engines' content doesn't scale past it yet.
- Defense's income is flat from level 3: its board pays by lap, not by level.

### Gold per hour by mode (30 seeds; Defense and Expedition at 15 min a run; Guild per game hour of dispatch, first-clear prizes excluded; docs/103 L-02/L-04 applied)

| mode | L1 | L3 | L5 | L8 | L10 |
|---|---|---|---|---|---|
| Defense | 1976 | 2329 | 2349 | 2349 | 2349 |
| Expedition | 2670 | 3956 | 4155 | 4258 | 4258 |
| Guild grotto | 1032 | 1351 | 1360 | 1360 | 1360 |
| Guild endless | 1771 | 2034 | 2130 | 2358 | 2596 |
| **max ÷ min** | **2.59** | **2.93** | **3.06** | **3.13** | **3.13** |

### Hero XP per hour per member (shared curve 10·n(n−1)/2)

| mode | L1 | L3 | L5 | L8 | L10 | hours L1→L10 at the L5 rate |
|---|---|---|---|---|---|---|
| Defense | 118 | 135 | 136 | 136 | 136 | 3.3 |
| Expedition | – | – | – | – | – | – |
| Guild grotto | 142 | 159 | 160 | 160 | 160 | 2.8 |
| Guild endless | 151 | 152 | 153 | 154 | 154 | 2.9 |

### Sink solve (per hero, per level step)

Mean Gold per XP across the modes that pay hero XP: L1 11.9, L3 13, L5 13.2, L8 13.7, L10 14.2. The level value is that × the step's XP.

Blacksmith: 3 pieces a hero, one tier a level, the level-5 step's upgrades at 50% of its level value, gives **smithBase ≈ 55** (tier t costs 55 × 1.15^t).

| level step | XP | level value (Gold) | training at 20% | gear (3 pieces, tier = level) | gear ÷ level value |
|---|---|---|---|---|---|
| 1→2 | 10 | 119 | 24 | 189 | 1.59 |
| 2→3 | 20 | 249 | 50 | 217 | 0.87 |
| 3→4 | 30 | 390 | 78 | 250 | 0.64 |
| 5→6 | 50 | 661 | 132 | 331 | 0.5 |
| 8→9 | 80 | 1096 | 219 | 503 | 0.46 |
| 10→11 | 100 | 1419 | 284 | 665 | 0.47 |
| 15→16 | 150 | 1788 | 358 | 1338 | 0.75 |
| 20→21 | 200 | 2384 | 477 | 2691 | 1.13 |
| 30→31 | 300 | 3576 | 715 | 10887 | 3.04 |

| growth per tier | base | gear ÷ value 1→2 | gear ÷ value 3→4 | gear ÷ value 5→6 | gear ÷ value 8→9 | gear ÷ value 10→11 | gear ÷ value 15→16 | gear ÷ value 20→21 | gear ÷ value 25→26 | gear ÷ value 30→31 |
|---|---|---|---|---|---|---|---|---|---|---|
| 1.15 | 55 | 1.59 | 0.64 | 0.5 | 0.46 | 0.47 | 0.75 | 1.13 | 1.82 | 3.04 |
| 1.12 | 63 | 1.76 | 0.68 | 0.5 | 0.42 | 0.41 | 0.57 | 0.76 | 1.07 | 1.57 |
| 1.1 | 68 | 1.9 | 0.7 | 0.5 | 0.4 | 0.38 | 0.48 | 0.58 | 0.75 | 1 |
| 1.08 | 75 | 2.04 | 0.73 | 0.5 | 0.38 | 0.34 | 0.4 | 0.44 | 0.52 | 0.63 |
| 1.06 | 82 | 2.2 | 0.75 | 0.5 | 0.36 | 0.31 | 0.33 | 0.33 | 0.36 | 0.4 |

Expedition Gold/h at L5 by trip length: 15 min 4155, 20 min 3116, 25 min 2493, 30 min 2078.

### Break-even sink rate (Gold per hour the sinks may take so the wallet neither piles up nor starves)

L1: 1862 Gold/h on average (1032–2670 by mode); L3: 2417 Gold/h on average (1351–3956 by mode); L5: 2499 Gold/h on average (1360–4155 by mode); L8: 2581 Gold/h on average (1360–4258 by mode); L10: 2640 Gold/h on average (1360–4258 by mode).

(3 s)

## Rerun on fh-shift fad0b172c (endless 8 + 3f, L-08 and the roster prices are in the engines)

- Gold/h without the grotto is within 1.5× at every level (the guard, tests/crossMode-balance.test.ts, is green on fh-shift at L5, 1.36×).
- Hero XP for Expedition (4 shared XP per mastery point in src/roster) is about 3.3× the other modes: 1 per point is recommended to the lead.
- L-10 training as built (0.2 × a level value per +1% upgrade) costs 13.1k for cycle 1 and 51.9k for cycle 2, per faction: re-rule pending with the lead.

### Gold per hour by mode (30 seeds; Defense and Expedition at 15 min a run; Guild per game hour of dispatch, first-clear prizes excluded; the engines' own values)

| mode | L1 | L3 | L5 | L8 | L10 |
|---|---|---|---|---|---|
| Defense | 1976 | 2329 | 2349 | 2349 | 2349 |
| Expedition | 2005 | 2965 | 3115 | 3191 | 3191 |
| Guild grotto | 807 | 1019 | 1020 | 1020 | 1020 |
| Guild endless | 1911 | 2231 | 2331 | 2580 | 2877 |
| **max ÷ min** | **2.48** | **2.91** | **3.05** | **3.13** | **3.13** |
| **max ÷ min without the grotto** (the guard's view) | **1.05** | **1.33** | **1.34** | **1.36** | **1.36** |

### Hero XP per hour per member (shared curve 10·n(n−1)/2)

| mode | L1 | L3 | L5 | L8 | L10 | hours L1→L10 at the L5 rate |
|---|---|---|---|---|---|---|
| Defense | 118 | 135 | 136 | 136 | 136 | 3.3 |
| Expedition | – | – | – | – | – | – |
| Guild grotto | 108 | 120 | 120 | 120 | 120 | 3.8 |
| Guild endless | 113 | 114 | 114 | 115 | 116 | 3.9 |

### Sink solve (per hero, per level step)

Mean Gold per XP across the modes that pay hero XP: L1 13.7, L3 15.1, L5 15.4, L8 16, L10 16.9. The level value is that × the step's XP.

Blacksmith: 3 pieces a hero, one tier a level, the level-5 step's upgrades at 50% of its level value, gives **smithBase ≈ 64** (tier t costs 64 × 1.15^t).

| level step | XP | level value (Gold) | training at 20% | gear (3 pieces, tier = level) | gear ÷ level value |
|---|---|---|---|---|---|
| 1→2 | 10 | 137 | 27 | 220 | 1.6 |
| 2→3 | 20 | 288 | 58 | 253 | 0.88 |
| 3→4 | 30 | 452 | 90 | 290 | 0.64 |
| 5→6 | 50 | 768 | 154 | 384 | 0.5 |
| 8→9 | 80 | 1284 | 257 | 584 | 0.45 |
| 10→11 | 100 | 1687 | 337 | 773 | 0.46 |
| 15→16 | 150 | 2056 | 411 | 1554 | 0.76 |
| 20→21 | 200 | 2742 | 548 | 3125 | 1.14 |
| 30→31 | 300 | 4112 | 822 | 12644 | 3.07 |

| growth per tier | base | gear ÷ value 1→2 | gear ÷ value 3→4 | gear ÷ value 5→6 | gear ÷ value 8→9 | gear ÷ value 10→11 | gear ÷ value 15→16 | gear ÷ value 20→21 | gear ÷ value 25→26 | gear ÷ value 30→31 |
|---|---|---|---|---|---|---|---|---|---|---|
| 1.15 | 64 | 1.6 | 0.64 | 0.5 | 0.45 | 0.46 | 0.76 | 1.14 | 1.83 | 3.07 |
| 1.12 | 73 | 1.78 | 0.68 | 0.5 | 0.42 | 0.4 | 0.58 | 0.77 | 1.08 | 1.59 |
| 1.1 | 79 | 1.91 | 0.7 | 0.5 | 0.4 | 0.37 | 0.48 | 0.59 | 0.75 | 1.01 |
| 1.08 | 87 | 2.06 | 0.73 | 0.5 | 0.38 | 0.33 | 0.4 | 0.44 | 0.52 | 0.64 |
| 1.06 | 96 | 2.22 | 0.76 | 0.5 | 0.36 | 0.3 | 0.33 | 0.34 | 0.36 | 0.4 |

Expedition Gold/h at L5 by trip length: 15 min 3115, 20 min 2336, 25 min 1869, 30 min 1557.

### Break-even sink rate (Gold per hour the sinks may take so the wallet neither piles up nor starves)

L1: 1675 Gold/h on average (807–2005 by mode); L3: 2136 Gold/h on average (1019–2965 by mode); L5: 2203 Gold/h on average (1020–3115 by mode); L8: 2285 Gold/h on average (1020–3191 by mode); L10: 2359 Gold/h on average (1020–3191 by mode).

(5 s)
