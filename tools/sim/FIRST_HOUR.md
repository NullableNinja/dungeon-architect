# First hours of the four-mode game (M8), Q2, 2027-01-02

This checks the world map's unlocks as a new player meets them (src/world/engine/content.ts, fh-shift 1d551de89):
- the Gate, the Road and the Forge are open from the start;
- the Guild opens after the first Defense clear;
- the District opens when a hero reaches level 5.

Method:
- The sim runs on the real engines and the shared roster (one wallet), with XP and Gold banked through the roster's adapters and the roster's stat mods in combat.
- A Defense shift or an Expedition trip is 15 min of play. The Guild runs on game time meanwhile.
- The source is `tools/sim/firstHour.sim.ts`.
- Reproduce with `Q2_FIRST_HOUR=1 Q2_SEEDS=30 npx vitest run --config tools/sim/vitest.config.ts tools/sim/firstHour.sim.ts`.

## Findings

1. **P1, Defense until the first clear and then the Road, is a good first hour:**
   - first Defense clear at 30 min (15–45), which opens the Guild;
   - first Guild return and first Expedition trip at 45;
   - first grotto clear at 60;
   - hero level 5 and the District at **75 min** (60–90).
   - Something new arrives every 15 min; only 2 of 30 seeds have a dry stretch, at about minute 60.
2. **P2, a Defense-only player, waits 2 h for the District (105–135).** Defense XP levels the monster crew: monsters reach level 5 at 45 min, but that doesn't count. So the heroes level only through the Guild.
   - After the first grotto clear (about 60–75 min), the endless dispatches take 17–25 min each. **18 of 30 seeds go more than 15 min with nothing new, from about minute 75.**
3. **Recommendation** (the unlock rule is the lead's): open the District when **any roster unit reaches level 5, or a hero reaches level 4**.
   - P2 would then open it at about 45 min, when the monsters reach level 5 (seed sim-0; monster levels are not tabulated).
   - P1 would open it at about 60 min, when the hero reaches level 4.
   - That puts the District inside the first hour on both paths and removes P2's dry stretch.
   - If the unlock must stay hero-only, hero level 4 alone gives P1 about 60 min and P2 about 90 min.
4. **Resolution:** events are checked at the end of each 15-min shift or trip, so a gap "over 15 min" means at least 30.
5. **Endless Gold:** no change since Q2-121. The cross-mode guard (tests/crossMode-balance.test.ts) covers it, at 1.35 / 1.13 / 1.34 for L5 plain, L10 typical and L10 heavy.

## Tables


### P1: Defense until the first clear, then Expedition trips (Guild in the background)
| event | minutes (median) | range | seeds |
|---|---|---|---|
| first Defense shift done | 15 | 15–15 | 30/30 |
| first Defense clear | 30 | 15–45 | 30/30 |
| UNLOCK: the Guild | 30 | 15–45 | 30/30 |
| first Guild return | 45 | 30–60 | 30/30 |
| first grotto clear (endless opens) | 60 | 45–75 | 30/30 |
| first Expedition trip done | 45 | 30–60 | 30/30 |
| first Expedition clear | 45 | 30–75 | 30/30 |
| first gear drop (Expedition boss) | 45 | 30–60 | 30/30 |
| hero h1 level 2 | 45 | 30–60 | 30/30 |
| hero h1 level 3 | 45 | 30–60 | 30/30 |
| hero h1 level 4 | 60 | 45–75 | 30/30 |
| hero h1 level 5 | 75 | 60–90 | 30/30 |
| UNLOCK: the District (Enterprise) | 75 | 60–90 | 30/30 |
Longest stretch with nothing new before the District: median 15 min; over 15 min on 2/30 seeds (starting at minute 60, median).
Seed sim-0 timeline (first part): 15′ first Defense shift done; 15′ monster m1 level 2; 15′ monster m1 level 3; 15′ monster m2 level 2; 15′ monster m2 level 3; 15′ monster m3 level 2; 15′ monster m3 level 3; 30′ first Defense clear; 30′ UNLOCK: the Guild; 30′ monster m1 level 4; 30′ monster m2 level 4; 30′ monster m3 level 4; 45′ first Expedition trip done; 45′ first gear drop (Expedition boss); 45′ first Guild return; 45′ hero h1 level 2; 45′ hero h2 level 2; 45′ hero h3 level 2; 45′ hero h4 level 2; 60′ first Expedition clear; 60′ hero h1 level 3; 60′ hero h1 level 4; 60′ hero h2 …
### P2: Defense throughout (Guild in the background)
| event | minutes (median) | range | seeds |
|---|---|---|---|
| first Defense shift done | 15 | 15–15 | 30/30 |
| first Defense clear | 30 | 15–45 | 30/30 |
| UNLOCK: the Guild | 30 | 15–45 | 30/30 |
| first Guild return | 45 | 30–60 | 30/30 |
| first grotto clear (endless opens) | 60 | 45–75 | 30/30 |
| first Expedition trip done | – | – | 0/30 |
| first Expedition clear | – | – | 0/30 |
| first gear drop (Expedition boss) | – | – | 0/30 |
| hero h1 level 2 | 45 | 30–60 | 30/30 |
| hero h1 level 3 | 60 | 45–75 | 30/30 |
| hero h1 level 4 | 90 | 75–105 | 30/30 |
| hero h1 level 5 | 120 | 105–135 | 30/30 |
| UNLOCK: the District (Enterprise) | 120 | 105–135 | 30/30 |
Longest stretch with nothing new before the District: median 30 min; over 15 min on 18/30 seeds (starting at minute 75, median).
Seed sim-0 timeline (first part): 15′ first Defense shift done; 15′ monster m1 level 2; 15′ monster m1 level 3; 15′ monster m2 level 2; 15′ monster m2 level 3; 15′ monster m3 level 2; 15′ monster m3 level 3; 30′ first Defense clear; 30′ UNLOCK: the Guild; 30′ monster m1 level 4; 30′ monster m2 level 4; 30′ monster m3 level 4; 45′ first Guild return; 45′ hero h1 level 2; 45′ hero h2 level 2; 45′ hero h3 level 2; 45′ hero h4 level 2; 45′ monster m1 level 5; 45′ monster m2 level 5; 45′ monster m3 level 5; 60′ hero h1 level 3; 60′ hero h2 level 3; 60′ hero h3 level 3; 60′ hero h4 lev …

## With docs/103 L-18: the District at any unit level 5; heroes exclusive (2027-01-02)

Under exclusivity, the four starting heroes are the Guild party (a party is exactly four). So P1 hires a traveler from the board: common recruits are free (L-11). In the sim that happens at minute 30.

**As ruled (any unit at level 5):**
- **P2 (Defense only):** the District opens at **60 min** (45–60), when the monsters reach level 5. No seed has a dry stretch. ✓
- **P1 (Defense, then the Road):** the District opens at **105 min** (75–135), and 18 of 30 seeds go 30 min with nothing new, from about minute 75. ✗
  - The traveler is a fresh hire and levels at 1 XP per mastery point.
  - The Guild's four level through the Guild alone.
  - The monsters stall at level 4 once P1 leaves Defense, so no unit reaches 5 in time.

**Recommendation: also open the District at the first grotto clear** (`Q2_DISTRICT_RULE=or-grotto`):
- P1 at **60 min** (45–75); P2 at **60 min** (45–60);
- **no dry stretch on either path** (0 of 30 seeds);
- the grotto clear is a milestone both paths reach at about 60–75 min.

### First hours of the four-mode game (30 seeds, 3 h; 15-min shifts and trips; District rule: unit5)
#### P1: Defense until the first clear, then Expedition trips (Guild in the background)
| event | minutes (median) | range | seeds |
|---|---|---|---|
| first Defense shift done | 15 | 15–15 | 30/30 |
| first Defense clear | 30 | 15–45 | 30/30 |
| UNLOCK: the Guild | 30 | 15–45 | 30/30 |
| first Guild return | 45 | 30–60 | 30/30 |
| first grotto clear (endless opens) | 60 | 45–75 | 30/30 |
| first Expedition trip done | 45 | 30–60 | 30/30 |
| first Expedition clear | 75 | 30–180 | 28/30 |
| first gear drop (Expedition boss) | 45 | 30–75 | 30/30 |
| hired a traveler | 30 | 15–45 | 30/30 |
| hero h1 level 2 | 45 | 30–60 | 30/30 |
| hero h1 level 3 | 60 | 45–75 | 30/30 |
| monster m1 level 4 | 30 | 30–45 | 14/30 |
| monster m1 level 5 | – | – | 0/30 |
| UNLOCK: the District (Enterprise) | 105 | 75–135 | 30/30 |
Longest stretch with nothing new before the District: median 30 min; over 15 min on 18/30 seeds (starting at minute 75, median).
Seed sim-0 timeline (first part): 15′ first Defense shift done; 15′ monster m1 level 2; 15′ monster m1 level 3; 15′ monster m2 level 2; 15′ monster m2 level 3; 15′ monster m3 level 2; 15′ monster m3 level 3; 30′ first Defense clear; 30′ UNLOCK: the Guild; 30′ monster m1 level 4; 30′ monster m2 level 4; 30′ monster m3 level 4; 30′ hired a traveler; 45′ first Expedition trip done; 45′ first gear drop (Expedition boss); 45′ first Guild return; 45′ hero h1 level 2; 45′ hero h2 level 2; 45′ hero  …
#### P2: Defense throughout (Guild in the background)
| event | minutes (median) | range | seeds |
|---|---|---|---|
| first Defense shift done | 15 | 15–15 | 30/30 |
| first Defense clear | 30 | 15–45 | 30/30 |
| UNLOCK: the Guild | 30 | 15–45 | 30/30 |
| first Guild return | 45 | 30–60 | 30/30 |
| first grotto clear (endless opens) | 60 | 45–75 | 30/30 |
| first Expedition trip done | – | – | 0/30 |
| first Expedition clear | – | – | 0/30 |
| first gear drop (Expedition boss) | – | – | 0/30 |
| hired a traveler | – | – | 0/30 |
| hero h1 level 2 | 45 | 30–60 | 30/30 |
| hero h1 level 3 | 60 | 45–75 | 30/30 |
| monster m1 level 4 | 30 | 30–45 | 30/30 |
| monster m1 level 5 | 60 | 45–60 | 30/30 |
| UNLOCK: the District (Enterprise) | 60 | 45–60 | 30/30 |
Longest stretch with nothing new before the District: median 15 min; over 15 min on 0/30 seeds.
Seed sim-0 timeline (first part): 15′ first Defense shift done; 15′ monster m1 level 2; 15′ monster m1 level 3; 15′ monster m2 level 2; 15′ monster m2 level 3; 15′ monster m3 level 2; 15′ monster m3 level 3; 30′ first Defense clear; 30′ UNLOCK: the Guild; 30′ monster m1 level 4; 30′ monster m2 level 4; 30′ monster m3 level 4; 45′ first Guild return; 45′ hero h1 level 2; 45′ hero h2 level 2; 45′ hero h3 level 2; 45′ hero h4 level 2; 45′ monster m1 level 5; 45′ monster m2 level 5; 45′ monste …

### First hours of the four-mode game (30 seeds, 3 h; 15-min shifts and trips; District rule: or-grotto)
#### P1: Defense until the first clear, then Expedition trips (Guild in the background)
| event | minutes (median) | range | seeds |
|---|---|---|---|
| first Defense shift done | 15 | 15–15 | 30/30 |
| first Defense clear | 30 | 15–45 | 30/30 |
| UNLOCK: the Guild | 30 | 15–45 | 30/30 |
| first Guild return | 45 | 30–60 | 30/30 |
| first grotto clear (endless opens) | 60 | 45–75 | 30/30 |
| first Expedition trip done | 45 | 30–60 | 30/30 |
| first Expedition clear | 75 | 30–180 | 28/30 |
| first gear drop (Expedition boss) | 45 | 30–75 | 30/30 |
| hired a traveler | 30 | 15–45 | 30/30 |
| hero h1 level 2 | 45 | 30–60 | 30/30 |
| hero h1 level 3 | 60 | 45–75 | 30/30 |
| monster m1 level 4 | 30 | 30–45 | 14/30 |
| monster m1 level 5 | – | – | 0/30 |
| UNLOCK: the District (Enterprise) | 60 | 45–75 | 30/30 |
Longest stretch with nothing new before the District: median 15 min; over 15 min on 0/30 seeds.
Seed sim-0 timeline (first part): 15′ first Defense shift done; 15′ monster m1 level 2; 15′ monster m1 level 3; 15′ monster m2 level 2; 15′ monster m2 level 3; 15′ monster m3 level 2; 15′ monster m3 level 3; 30′ first Defense clear; 30′ UNLOCK: the Guild; 30′ monster m1 level 4; 30′ monster m2 level 4; 30′ monster m3 level 4; 30′ hired a traveler; 45′ first Expedition trip done; 45′ first gear drop (Expedition boss); 45′ first Guild return; 45′ hero h1 level 2; 45′ hero h2 level 2; 45′ hero  …
#### P2: Defense throughout (Guild in the background)
| event | minutes (median) | range | seeds |
|---|---|---|---|
| first Defense shift done | 15 | 15–15 | 30/30 |
| first Defense clear | 30 | 15–45 | 30/30 |
| UNLOCK: the Guild | 30 | 15–45 | 30/30 |
| first Guild return | 45 | 30–60 | 30/30 |
| first grotto clear (endless opens) | 60 | 45–75 | 30/30 |
| first Expedition trip done | – | – | 0/30 |
| first Expedition clear | – | – | 0/30 |
| first gear drop (Expedition boss) | – | – | 0/30 |
| hired a traveler | – | – | 0/30 |
| hero h1 level 2 | 45 | 30–60 | 30/30 |
| hero h1 level 3 | 60 | 45–75 | 30/30 |
| monster m1 level 4 | 30 | 30–45 | 30/30 |
| monster m1 level 5 | 60 | 45–60 | 30/30 |
| UNLOCK: the District (Enterprise) | 60 | 45–60 | 30/30 |
Longest stretch with nothing new before the District: median 15 min; over 15 min on 0/30 seeds.
Seed sim-0 timeline (first part): 15′ first Defense shift done; 15′ monster m1 level 2; 15′ monster m1 level 3; 15′ monster m2 level 2; 15′ monster m2 level 3; 15′ monster m3 level 2; 15′ monster m3 level 3; 30′ first Defense clear; 30′ UNLOCK: the Guild; 30′ monster m1 level 4; 30′ monster m2 level 4; 30′ monster m3 level 4; 45′ first Guild return; 45′ hero h1 level 2; 45′ hero h2 level 2; 45′ hero h3 level 2; 45′ hero h4 level 2; 45′ monster m1 level 5; 45′ monster m2 level 5; 45′ monste …

## Confirmed on the engine's unlock (fh-shift f477d417f, H1's L-18 in `unlocksOf`), 30 seeds

The sim now asks the world's own `unlocksOf` for the Guild and the District, with facts built from its state. It no longer carries a copy of the rule.

- **P1 (Defense, then the Road):** the Guild at 30 min (15–45); the District at **60 min** (45–75). No seed goes more than 15 min with nothing new. ✓
- **P2 (Defense only):** the Guild at 30 min (15–45); the District at **60 min** (45–60). No seed goes more than 15 min with nothing new. ✓
