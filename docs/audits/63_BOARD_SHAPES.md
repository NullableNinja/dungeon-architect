# Board shapes at the frontier

The Dungeon 4 Long Run gained 2.08 percentage points over the ring, within the review threshold. Native Switchbacks won the same 40 of 96 raids as the ring and earned 9.32% less gold. Dungeon 8 had wider shape effects. At Dungeon 20, the event-only Spokes layout gained 8.33 points when forced into the comparison, and Lanes earned 12.7% less gold.

Two game-rule issues reproduced through normal actions in prepared saves. Renovate can turn a legal Twin Loops layout into a Ring layout with illegal consecutive trap rows. A low-treasury company can also end raids just after its first lobby crossing and keep part of the ticket payment.

## Game-rule findings

### Renovate can create illegal trap rows

The prepared game save uses seed **doc63-twin-renovate-8**. Import the starting save through Settings in a disposable game profile. Open Dungeon 4’s Remodel → Plans → Renovate and choose Ring. The starting Twin board has no prohibited triple. The result contains overlapping three-trap runs at engine slots 5–7 and 6–8, counted from zero. The layout validator identifies slots 5–8 as a fire-code problem, and the game can start a raid on that result after a save round trip. The prepared HQ has boards through D20 so the normal Renovate actions are available. [Starting save](63_BOARD_SHAPES_repros/renovate-fire-code-before.da-save.txt) · [Result save](63_BOARD_SHAPES_repros/renovate-fire-code-after.da-save.txt).

The setup can be rebuilt by starting from a Twin D4 under the same seed, swapping slots 3 and 4 twice to establish the Remodel baseline, and using the regular Build Trap action on slots 1, 27 and 28. They are legal on Twin. Renovate redistributes those traps and, when it cannot find a free slot that preserves the current trap-row count, uses the first free slot. The separate hit probe found the usual strongest-trap damage with built-in synergy at a junction. The verified failure concerns which layouts Renovate can create. [Reshape placement](../../src/v04/engine/reshape.ts) · [Trap rows](../../src/v04/engine/franchise.ts).

### A low treasury can retain first-lap tickets after Leave

The prepared game save uses seed **doc63-twin-laps**. Import the zero-gold fixture and start a manual raid at D4 Twin Loops. Take short forks back towards START, including **Bridge** or **Back to the lobby** when offered. After the first paid lobby crossing, use **Leave** once the current action is settled. Repeat from the resulting company state. [Starting save](63_BOARD_SHAPES_repros/twin-wallet-empty.da-save.txt).

The initial attempts retained 32, 30 and 27 gold after theft. Twelve repeats accumulated 259 gold from a zero balance. Each crossing paid 34 gold, and the theft charge rose from 2 to 21 as the balance increased. The same first-lap Leave with the funded fixture lost 324 net gold. The report covers the measured low-wallet sequence. The outcome's raid reward reads zero on an abandonment because the already-paid tickets are posted to the wallet while the raid is in progress. [Ticket payments and abandonment](../../src/v04/engine/raid.ts).

### Other route probes

- Junction trap placement and layout import correctly rejected an ordinary third trap on the directed route. Legal branching traps paid the strongest matching hit.
- The shortest D4 Twin choice sampled eight real START crossings. The closed Twin and Spokes routes paid no tickets and still reached the Heart on turn 27. Both Lane routes reached the Heart at the door on turns 27 and 30.
- Spending one Red Tape on the tested rolls opened a legitimate Big Call. The branch used the remaining step, without advancing another turn or awarding another ticket. Illegal branch choices, repeat rolls during the fork, and in-raid Remodel/Renovate were rejected. The saved fork state survived import.
- Spokes was generated as an event-style layout for the probe. The normal Renovate menu rejected it. [Opt-in probes](../../tests/audit-probes/board-shape-review.test.ts).

## Paired win and income results

For each depth and shape, four REAL_PLAYER roaming progression seeds reached the frontier. Each played the same sequence of 24 fresh raids, for 96 raids per shape and depth. A variant starts from the same company, raid counter and paid roster, uses the reshape update path, and reassigns the crew with the existing playtest arranger. The comparator relabels the seed’s frontier as Ring. Gold is the mean of raid pot, consolation, tickets and memos, minus theft and salaries. It excludes passive income. Wins below are exact counts recovered from the per-seed runs, and gold is pooled from the reported gold rounded per seed. Bold marks a strict difference above 5 percentage points in wins or above 5% in gold. [Paired trial implementation](../../tools/sim/boardShapes.ts).

D4 has 30 tiles, D8 has 38, and D13 and D20 have 40. Remodel opens after four wins at D5, so first-frontier D4 plays on native Switchbacks. Ordinary HQ geometry unlocks add Lanes by D8, Braids by D13 and Twin Loops by D20. Rivals and divisions can also unlock some layouts. Spokes is event-only. The forced pairings measure layouts that may be unavailable for the corresponding first frontier.

### Dungeon 4

The native geometry is Switchbacks.

| Shape | Wins / 96 | Win rate | Δ vs ring | Gold per raid | Δ gold |
| --- | ---: | ---: | ---: | ---: | ---: |
| Ring | 40 | 41.67% | 0.00 pp | 1,473.00 | 0.00% |
| Loop | 40 | 41.67% | 0.00 pp | 1,473.00 | 0.00% |
| Twin loops | 38 | 39.58% | -2.08 pp | 1,358.25 | **-7.79%** |
| Spokes | 42 | 43.75% | +2.08 pp | 1,393.75 | **-5.38%** |
| Long run | 42 | 43.75% | +2.08 pp | 1,424.50 | -3.29% |
| Braids | 44 | 45.83% | +4.17 pp | 1,506.25 | +2.26% |
| Switchbacks | 40 | 41.67% | 0.00 pp | 1,335.75 | **-9.32%** |
| Lanes | 43 | 44.79% | +3.12 pp | 1,500.50 | +1.87% |

### Dungeon 8

The native geometry is Lanes.

| Shape | Wins / 96 | Win rate | Δ vs ring | Gold per raid | Δ gold |
| --- | ---: | ---: | ---: | ---: | ---: |
| Ring | 62 | 64.58% | 0.00 pp | 11,998.75 | 0.00% |
| Loop | 62 | 64.58% | 0.00 pp | 11,998.75 | 0.00% |
| Twin loops | 56 | 58.33% | **-6.25 pp** | 11,685.25 | -2.61% |
| Spokes | 60 | 62.50% | -2.08 pp | 11,470.25 | -4.40% |
| Long run | 63 | 65.62% | +1.04 pp | 12,341.75 | +2.86% |
| Braids | 67 | 69.79% | **+5.21 pp** | 13,203.00 | **+10.04%** |
| Switchbacks | 68 | 70.83% | **+6.25 pp** | 13,288.00 | **+10.74%** |
| Lanes | 67 | 69.79% | **+5.21 pp** | 12,765.75 | **+6.39%** |

### Dungeon 13

The native geometry is Long run.

| Shape | Wins / 96 | Win rate | Δ vs ring | Gold per raid | Δ gold |
| --- | ---: | ---: | ---: | ---: | ---: |
| Ring | 77 | 80.21% | 0.00 pp | 108,165.00 | 0.00% |
| Loop | 77 | 80.21% | 0.00 pp | 108,165.00 | 0.00% |
| Twin loops | 78 | 81.25% | +1.04 pp | 107,221.75 | -0.87% |
| Spokes | 79 | 82.29% | +2.08 pp | 102,785.50 | -4.97% |
| Long run | 80 | 83.33% | +3.12 pp | 108,238.75 | +0.07% |
| Braids | 82 | 85.42% | **+5.21 pp** | 109,206.50 | +0.96% |
| Switchbacks | 82 | 85.42% | **+5.21 pp** | 110,101.75 | +1.79% |
| Lanes | 76 | 79.17% | -1.04 pp | 103,359.25 | -4.44% |

### Dungeon 20

The native geometry is Long run.

| Shape | Wins / 96 | Win rate | Δ vs ring | Gold per raid | Δ gold |
| --- | ---: | ---: | ---: | ---: | ---: |
| Ring | 60 | 62.50% | 0.00 pp | 1,105,037.25 | 0.00% |
| Loop | 60 | 62.50% | 0.00 pp | 1,105,037.25 | 0.00% |
| Twin loops | 63 | 65.62% | +3.12 pp | 1,112,933.25 | +0.71% |
| Spokes | 68 | 70.83% | **+8.33 pp** | 1,094,826.50 | -0.92% |
| Long run | 65 | 67.71% | **+5.21 pp** | 1,096,556.00 | -0.77% |
| Braids | 66 | 68.75% | **+6.25 pp** | 1,118,952.25 | +1.26% |
| Switchbacks | 59 | 61.46% | -1.04 pp | 1,022,522.50 | **-7.47%** |
| Lanes | 58 | 60.42% | -2.08 pp | 964,426.25 | **-12.72%** |

## Matched seed and native save-code examples

The 17 threshold differences span 14 depth/shape pairs. Each flagged pair has a matched seed and two importable save codes. The seed columns show the full 24-raid comparison for that seed. Each code pair captures the listed raid counter within that sequence and was imported and replayed through the game engine to verify it. Open the raw text for the ring and variant, then use Settings → Import save code on separate disposable profiles. Use the same input policy for both profiles.

| Depth and shape | Pooled win Δ | Pooled gold Δ | Seed | Seed wins, ring → variant | Seed gold/raid, ring → variant | Raid counter | Save codes |
| --- | ---: | ---: | --- | ---: | ---: | ---: | --- |
| D4 Twin loops | -2.08 pp | **-7.79%** | pace-c | 11 → 7 | 1,594 → 1,016 | 58 | [ring](63_BOARD_SHAPES_repros/d4-pace-c-r58-ring.da-save.txt) · [twin](63_BOARD_SHAPES_repros/d4-pace-c-r58-twin.da-save.txt) |
| D4 Spokes | +2.08 pp | **-5.38%** | pace-c | 11 → 9 | 1,594 → 1,267 | 58 | [ring](63_BOARD_SHAPES_repros/d4-pace-c-r58-ring.da-save.txt) · [spokes](63_BOARD_SHAPES_repros/d4-pace-c-r58-spokes.da-save.txt) |
| D4 Switchbacks | 0.00 pp | **-9.32%** | pace-a | 1 → 1 | 354 → 50 | 55 | [ring](63_BOARD_SHAPES_repros/d4-pace-a-r55-ring.da-save.txt) · [switchbacks](63_BOARD_SHAPES_repros/d4-pace-a-r55-switchbacks.da-save.txt) |
| D8 Twin loops | **-6.25 pp** | -2.61% | pace-c | 21 → 12 | 14,542 → 9,428 | 130 | [ring](63_BOARD_SHAPES_repros/d8-pace-c-r130-ring.da-save.txt) · [twin](63_BOARD_SHAPES_repros/d8-pace-c-r130-twin.da-save.txt) |
| D8 Braids | **+5.21 pp** | **+10.04%** | pace-a | 13 → 20 | 11,897 → 17,685 | 125 | [ring](63_BOARD_SHAPES_repros/d8-pace-a-r125-ring.da-save.txt) · [braids](63_BOARD_SHAPES_repros/d8-pace-a-r125-braids.da-save.txt) |
| D8 Switchbacks | **+6.25 pp** | **+10.74%** | pace-a | 13 → 20 | 11,897 → 18,342 | 125 | [ring](63_BOARD_SHAPES_repros/d8-pace-a-r125-ring.da-save.txt) · [switchbacks](63_BOARD_SHAPES_repros/d8-pace-a-r125-switchbacks.da-save.txt) |
| D8 Lanes | **+5.21 pp** | **+6.39%** | pace-a | 13 → 19 | 11,897 → 16,960 | 125 | [ring](63_BOARD_SHAPES_repros/d8-pace-a-r125-ring.da-save.txt) · [lanes](63_BOARD_SHAPES_repros/d8-pace-a-r125-lanes.da-save.txt) |
| D13 Braids | **+5.21 pp** | +0.96% | pace-b | 20 → 24 | 105,242 → 121,357 | 187 | [ring](63_BOARD_SHAPES_repros/d13-pace-b-r187-ring.da-save.txt) · [braids](63_BOARD_SHAPES_repros/d13-pace-b-r187-braids.da-save.txt) |
| D13 Switchbacks | **+5.21 pp** | +1.79% | pace-b | 20 → 24 | 105,242 → 123,261 | 187 | [ring](63_BOARD_SHAPES_repros/d13-pace-b-r187-ring.da-save.txt) · [switchbacks](63_BOARD_SHAPES_repros/d13-pace-b-r187-switchbacks.da-save.txt) |
| D20 Spokes | **+8.33 pp** | -0.92% | pace-b | 6 → 13 | 407,699 → 665,218 | 272 | [ring](63_BOARD_SHAPES_repros/d20-pace-b-r272-ring.da-save.txt) · [spokes](63_BOARD_SHAPES_repros/d20-pace-b-r272-spokes.da-save.txt) |
| D20 Long run | **+5.21 pp** | -0.77% | pace-b | 6 → 12 | 407,699 → 645,158 | 272 | [ring](63_BOARD_SHAPES_repros/d20-pace-b-r272-ring.da-save.txt) · [run](63_BOARD_SHAPES_repros/d20-pace-b-r272-run.da-save.txt) |
| D20 Braids | **+6.25 pp** | +1.26% | pace-b | 6 → 16 | 407,699 → 854,166 | 272 | [ring](63_BOARD_SHAPES_repros/d20-pace-b-r272-ring.da-save.txt) · [braids](63_BOARD_SHAPES_repros/d20-pace-b-r272-braids.da-save.txt) |
| D20 Switchbacks | -1.04 pp | **-7.47%** | pace-c | 21 → 16 | 1,373,043 → 1,016,532 | 289 | [ring](63_BOARD_SHAPES_repros/d20-pace-c-r289-ring.da-save.txt) · [switchbacks](63_BOARD_SHAPES_repros/d20-pace-c-r289-switchbacks.da-save.txt) |
| D20 Lanes | -2.08 pp | **-12.72%** | pace-d | 20 → 13 | 1,663,700 → 1,059,463 | 276 | [ring](63_BOARD_SHAPES_repros/d20-pace-d-r276-ring.da-save.txt) · [lanes](63_BOARD_SHAPES_repros/d20-pace-d-r276-lanes.da-save.txt) |

Run the full paired study or generate a matched pair on demand from the checked-in runner.

```sh
BOARD_STUDY=1 BOARD_PARTS=paired BOARD_DEPTHS=4,8,13,20 \
  BOARD_SEEDS=pace-a,pace-b,pace-c,pace-d BOARD_RAIDS=24 BOARD_OUT=/tmp/da-board-review \
  npx vitest run --config tools/sim/vitest.config.ts tools/sim/boardShapes.sim.ts

BOARD_REPRO=1 BOARD_REPRO_DEPTH=8 BOARD_REPRO_SEED=pace-a BOARD_REPRO_SHAPE=braids \
  BOARD_REPRO_OFFSET=0 BOARD_REPRO_OUT=/tmp/da-board-repro \
  npx vitest run --config tools/sim/vitest.config.ts tools/sim/proposals/boardShapeRepro.sim.ts

PROBES=1 BOARD_PROBE_OUT=/tmp/da-board-probes npx vitest run tests/audit-probes/board-shape-review.test.ts
```

The offset is the zero-based position within a seed’s 24 raids and the example command uses offset 0. The packaged D4 Switchbacks example uses offset 7. The replay harness verifies the same starting party, outcome, fight and roll counts, and final gold across save export and import in each arm.
