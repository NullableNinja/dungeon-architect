# Guild economy check (M4), Q2, 2027-01-01

This checks H1's Guild engine on `claude/fh-shift` at 99aef8cd0 (docs/106), merged into `claude/v1-q2`. Everything runs through the engine's own `dispatch`, `settle` and `recall` and through the production combat adapter. Nothing is patched, except the sweep's trial values, which are restored after each arm.

- Reproduce: `Q2_GUILD=1 Q2_SEEDS=50 npx vitest run --config tools/sim/vitest.config.ts tools/sim/guildEcon.sim.ts`.
- The sweep: `Q2_GUILD_SWEEP=1`, same command.
- Source: `tools/sim/guildEcon.sim.ts`. It uses 50 seeds; a full run takes about 1 minute, and the sweep about 2.

## Findings and recommendations

1. **The first grotto clear is too easy.** On push, a fresh party clears on the first dispatch half the time (25/50). The rest clear on the second, because one failed dispatch banks about 16 XP, which is level 2, and level 2 clears 47/50.
   - The parties wipe on floors 8–9, the level-10–11 trios, not on the floor-10 boss. The boss's level hardly matters: at level 16 the first-dispatch clears only fall from 25 to 16.
   - **Recommend `GROTTO.base` 2 → 3**, with the boss at 12 and XP at 2 a floor.
   - Fresh clears then come to 2 at level 1, 26 at level 2 and 49 at level 3 (of 50).
   - The first clear lands within 2–4 dispatches for **48/50** (2 on the first; median 2, mean 2.4), at level 3.
   - `base 4` gives median 4 and puts 2/50 beyond 4 dispatches. Halving the XP instead (1 a floor at base 3) gives 6/50 beyond 4.
   - The grotto's own boss should probably be the check. Today floor 9 is harder than floor 10: the boss comes with one add, against a trio on floor 9.
2. **Repeat with no target never comes home.** From level 3, the grotto on `repeat` with no target runs to the 8 h away cap on every seed: 640 floors, 10,880 Gold, 64 thread and **1,280 XP per hero (level 3 → 16–18) in one night**.
   - Compare active Defense at about 2,000–2,400 Gold/h and 115–136 XP/h. One night pays about 5 h of active Defense Gold and about 10 h of its XP, for each of four heroes.
   - **Recommend:** `repeat` needs a target, or stops after a set number of clears (e.g. `GUILD.repeatMaxClears` 8, about 1 h).
   - This has to be settled before M5 shares the roster, or the Guild becomes the way to level everyone.
3. **Endless is the better first dispatch, and its prizes dominate.**
   - A level-1 party reaches floor 17 on endless but clears the grotto only 50% of the time: endless floors 1–17 are softer than grotto floors 8–9.
   - A first endless push pays 4,900–8,600 Gold/h, mostly from the first-clear prizes (50 × floor: 500 at floor 10, 1,000 at 20).
   - After those, the recurring endless rate is 2,600–3,900 Gold/h, against the grotto's 1,360 and Defense's 1,950–2,390.
   - **Recommend `ENDLESS.gold` 8 + 3f → 6 + 2f** (the grotto's curve), about ×0.68, which puts recurring endless at about Defense's active rate.
   - Either start endless harder than the grotto, or open it with the grotto clear.
4. **XP a floor (2) is right for M5.** Active Guild play gives 150–160 XP/h per hero, against Defense's 115–136 per crew member: level 5 in about 0.6–0.9 h in both, and level 10 in about 3 h. They share the level curve (10·n(n−1)/2).
   - Keep 2 once finding 2 is fixed.
   - For M5, consider no XP for floors whose top foe is more than 5 levels below the hero, so old routes stop paying.
5. **Endless depth with level.** The median deepest floor from floor 1 goes 17, 20, 21, 24, 27, 34, 49, 59 at levels 1, 3, 5, 8, 10, 15, 20, 30.
   - It's flat early, about one floor per level up to level 10, then about three per level from 15 to 20.
   - The foe level is 1 + 0.8f, and the pools rotate by block. The flat start is the soft first block.
6. **Dispatch return times are short for an away mode.**
   - Grotto push: 7.5 min.
   - Endless push: 13.5 min at level 1, rising to 19 at level 8.
   - Grotto repeat at level 1: 62 min median (13–214), ending on two wipes.
   - So only an untargeted repeat (finding 2) fills an evening away. That's for the lead: what should one dispatch last?
7. **No Revenue leakage.** The 19 files under `src/guild` import nothing from Enterprise or Revenue. `GuildState` holds only `gold` and `materials`.
   - For M5: Defense (the shift profile), Expedition (the trip) and the Guild each keep their own Gold. Which one is the shared Gold (DA-011/013) is a question for the lead and Tommy.
8. **Expedition XP isn't hero XP.** Expedition pays job mastery (12 a rank, 10 a clear), not levels. For M5, the lead needs to decide whether trips also level the traveler on the shared curve.

Minutes per run for Defense and Expedition are an assumption: 15 minutes, docs/99's M1 target. Neither engine models play time.

### Dispatch return times
| level | dispatch | minutes to home: median (range) | floors cleared (median) | Gold (median) | Gold/h (mean) | XP/h per hero (mean) |
|---|---|---|---|---|---|---|
| 1 | grotto push | 7.5 (6–7.5) | 10 | 170 | 1210 | 151 |
| 1 | endless push | 13.5 (11.3–14.3) | 17 | 1095 | 4874 | 151 |
| 1 | endless retreat | 12.8 (6.8–13.5) | 17 | 1095 | 5094 | 159 |
| 1 | grotto repeat (no target) | 62.3 (13.5–214.5); at cap 0/50 | 79 | 1264 | 1200 | 150 |
| 3 | grotto push | 7.5 (7.5–7.5) | 10 | 170 | 1360 | 160 |
| 3 | endless push | 15.8 (14.3–15.8) | 20 | 2290 | 7266 | 152 |
| 3 | endless retreat | 15 (13.5–15.8) | 20 | 2290 | 7399 | 158 |
| 3 | grotto repeat (no target) | 480 (480–480); at cap 50/50 | 640 | 10880 | 1360 | 160 |
| 5 | grotto push | 7.5 (7.5–7.5) | 10 | 170 | 1360 | 160 |
| 5 | endless push | 16.5 (15.8–17.3) | 21 | 2361 | 8594 | 153 |
| 5 | endless retreat | 15.8 (15.8–16.5) | 21 | 2361 | 8888 | 158 |
| 5 | grotto repeat (no target) | 480 (480–480); at cap 50/50 | 640 | 10880 | 1360 | 160 |
| 8 | grotto push | 7.5 (7.5–7.5) | 10 | 170 | 1360 | 160 |
| 8 | endless push | 18.8 (17.3–19.5) | 24 | 2592 | 8331 | 153 |
| 8 | endless retreat | 18 (17.3–18.8) | 24 | 2592 | 8497 | 157 |
| 8 | grotto repeat (no target) | 480 (480–480); at cap 50/50 | 640 | 10880 | 1360 | 160 |
### A fresh party to the first grotto clear
Dispatches to the first grotto clear, fresh party on push (50 seeds): median 2; within 2–4: 25/50; on the 1st: 25; more than 4: 0.
Distribution: 1: 25, 2: 25, 3: 0, 4: 0, 5: 0, 6: 0; >6: 0.
Game time to the clear (minutes, median): 13.5; party level on the clearing dispatch (median): 2.
### Endless depth by level
| level | endless deepest from floor 1 (median) | range |
|---|---|---|
| 1 | 17 | 14–18 |
| 3 | 20 | 18–20 |
| 5 | 21 | 20–22 |
| 8 | 24 | 22–25 |
| 10 | 27 | 25–28 |
| 15 | 34 | 30–38 |
| 20 | 49 | 49–50 |
| 30 | 59 | 59–59 |
### Gold and XP per hour, across modes
| mode (party/crew level) | Gold per run | minutes per run | Gold/h | XP/h per member | hours of that to reach level 5 / 10 |
|---|---|---|---|---|---|
| Defense shift (L1, cleared 22/50) | 486 | 15 (assumed) | 1946 | 115.7 | 0.9 / 3.9 |
| Defense shift (L3, cleared 48/50) | 592 | 15 (assumed) | 2367 | 135.1 | 0.7 / 3.3 |
| Defense shift (L5, cleared 50/50) | 598 | 15 (assumed) | 2391 | 136.2 | 0.7 / 3.3 |
| Expedition trip (vanguard rank 0, cleared 25/50) | 665 | 15 (assumed) | 2660 | job mastery only (10 a clear; 12 a rank), no hero XP | – |
| Guild grotto push (L1) | – | 45 s a floor | 1210 | 151 | 0.7 / 3 |
| Guild grotto push (L3) | – | 45 s a floor | 1360 | 160 | 0.6 / 2.8 |
| Guild grotto push (L5) | – | 45 s a floor | 1360 | 160 | 0.6 / 2.8 |
| Guild endless push (L1), first time (with first-clear prizes) | – | 45 s a floor | 4874 | | |
| Guild endless push (L3), first time (with first-clear prizes) | – | 45 s a floor | 7266 | | |
| Guild endless push (L5), first time (with first-clear prizes) | – | 45 s a floor | 8594 | | |
| Guild endless push (L1), again (recurring) | – | 45 s a floor | 2586 | 150.8 | 0.7 / 3 |
| Guild endless push (L3), again (recurring) | – | 45 s a floor | 3885 | 152.3 | 0.7 / 3 |
| Guild endless push (L5), again (recurring) | – | 45 s a floor | 3128 | 152.7 | 0.7 / 2.9 |
### Away (8 h)
| level | 8 h grotto repeat, no target: Gold | thread | XP per hero (level after) | still out at 8 h | 8 h endless push: Gold |
|---|---|---|---|---|---|
| 1 | 1264 | 5 | 158 (→ L6) | 0/50 | 1095 |
| 3 | 10880 | 64 | 1280 (→ L16) | 50/50 | 2290 |
| 5 | 10880 | 64 | 1280 (→ L17) | 50/50 | 2361 |
| 8 | 10880 | 64 | 1280 (→ L18) | 50/50 | 2592 |
### Revenue leakage
Files under src/guild: 19; importing Enterprise or Revenue: none. GuildState keys: v, seed, roster, party, sortie, records, gold, materials, lastReport, lastSettled, seq, sorties.
(56 s)

### First-clear sweep (GROTTO.bossLevel, GROTTO.base, GUILD.xpPerFloor; 50 seeds)

| boss level | base | XP a floor | fresh clears at L1/L2/L3/L4 | dispatches to first clear | cleared on the 1st / 2nd / 3rd / 4th / later | level after the clear (mean) |
|---|---|---|---|---|---|---|
| 12 | 2 | 2 | 25/47/50/50 of 50 | 2 (mean 1.5) | 25 / 25 / 0 / 0 / 0 | 2.5 |
| 16 | 2 | 2 | 16/44/50/50 of 50 | 2 (mean 1.7) | 16 / 33 / 1 / 0 / 0 | 2.7 |
| 12 | 2 | 1 | 25/47/50/50 of 50 | 2 (mean 1.8) | 25 / 12 / 12 / 1 / 0 | 2 |
| 12 | 3 | 2 | 2/26/49/50 of 50 | 2 (mean 2.4) | 2 / 28 / 19 / 1 / 0 | 3 |
| 13 | 3 | 2 | 2/26/49/50 of 50 | 2 (mean 2.4) | 2 / 28 / 18 / 2 / 0 | 3 |
| 12 | 3 | 1 | 2/26/49/50 of 50 | 3 (mean 3.3) | 2 / 2 / 31 / 9 / 6 | 2.3 |
| 12 | 4 | 2 | 0/3/40/49 of 50 | 4 (mean 3.5) | 0 / 4 / 18 / 26 / 2 | 3.5 |

## Rerun on the L-02/L-03/L-07 engine (v1-h1 404f33545 = fh-shift b03a60783), 50 seeds

The sim now uses S2's policy names (once, until_target, retreat_on_knockout, push); endless parties have the grotto clear (L-04 opening).

- The first clear lands within 2–4 dispatches for 46 of 50 seeds (4 on the first, median 2).
- Every dispatch returns within 10–60 minutes.
- 8 h away is bounded: at most 1,020 Gold and 120 XP per hero.
- No Revenue leakage.
- Drift: 60 s floors cut Guild Gold/h by 25%, so recurring endless is 1,589/h at L5. The lead amended L-04 to endless 8 + 3f (H1 to push); the cross-mode guard waits for that and L-08.

### Dispatch return times
| level | dispatch | minutes to home: median (range) | floors cleared (median) | Gold (median) | Gold/h (mean) | XP/h per hero (mean) |
|---|---|---|---|---|---|---|
| 1 | grotto once | 9 (7–10) | 8 | 120 | 792 | 107 |
| 1 | grotto push (repeats) | 9 (7–29) | 8 | 120 | 783 | 107 |
| 1 | endless push | 17 (15–18) | 16 | 868 | 3068 | 113 |
| 1 | endless retreat on knockout | 15 (9–17) | 15 | 830 | 3190 | 120 |
| 1 | grotto until_target (no target) | 33 (16–60); at cap 0/50 | 29 | 414 | 790 | 107 |
| 3 | grotto once | 10 (10–10) | 10 | 170 | 1020 | 120 |
| 3 | grotto push (repeats) | 60 (19–60) | 60 | 1020 | 1017 | 120 |
| 3 | endless push | 21 (20–21) | 20 | 2040 | 5032 | 114 |
| 3 | endless retreat on knockout | 20 (18–20) | 20 | 2040 | 4989 | 120 |
| 3 | grotto until_target (no target) | 60 (60–60); at cap 0/50 | 60 | 1020 | 1019 | 120 |
| 5 | grotto once | 10 (10–10) | 10 | 170 | 1020 | 120 |
| 5 | grotto push (repeats) | 60 (60–60) | 60 | 1020 | 1020 | 120 |
| 5 | endless push | 22 (21–23) | 21 | 2088 | 5716 | 115 |
| 5 | endless retreat on knockout | 21 (20–22) | 21 | 2088 | 5920 | 119 |
| 5 | grotto until_target (no target) | 60 (60–60); at cap 0/50 | 60 | 1020 | 1020 | 120 |
| 8 | grotto once | 10 (10–10) | 10 | 170 | 1020 | 120 |
| 8 | grotto push (repeats) | 60 (60–60) | 60 | 1020 | 1020 | 120 |
| 8 | endless push | 25 (24–26) | 24 | 2244 | 5425 | 115 |
| 8 | endless retreat on knockout | 24 (22–25) | 23 | 2190 | 5589 | 118 |
| 8 | grotto until_target (no target) | 60 (60–60); at cap 0/50 | 60 | 1020 | 1020 | 120 |
### A fresh party to the first grotto clear
Dispatches to the first grotto clear, fresh party, one grotto run a dispatch (50 seeds): median 2; within 2–4: 46/50; on the 1st: 4; more than 4: 0.
Distribution: 1: 4, 2: 33, 3: 13, 4: 0, 5: 0, 6: 0; >6: 0.
Game time to the clear (minutes, median): 19; party level on the clearing dispatch (median): 2.
### Endless depth by level
| level | endless deepest from floor 1 (median) | range |
|---|---|---|
| 1 | 16 | 14–17 |
| 3 | 20 | 19–20 |
| 5 | 21 | 20–22 |
| 8 | 24 | 23–25 |
| 10 | 27 | 25–29 |
| 15 | 30 | 29–38 |
| 20 | 50 | 49–50 |
| 30 | 59 | 59–59 |
### Gold and XP per hour, across modes
| mode (party/crew level) | Gold per run | minutes per run | Gold/h | XP/h per member | hours of that to reach level 5 / 10 |
|---|---|---|---|---|---|
| Defense shift (L1, cleared 22/50) | 486 | 15 (assumed) | 1946 | 115.7 | 0.9 / 3.9 |
| Defense shift (L3, cleared 48/50) | 592 | 15 (assumed) | 2367 | 135.1 | 0.7 / 3.3 |
| Defense shift (L5, cleared 50/50) | 598 | 15 (assumed) | 2391 | 136.2 | 0.7 / 3.3 |
| Expedition trip (vanguard rank 0, cleared 25/50) | 665 | 15 (assumed) | 2660 | job mastery only (10 a clear; 12 a rank), no hero XP | – |
| Guild grotto once (L1) | – | 60 s a floor | 792 | 107.1 | 0.9 / 4.2 |
| Guild grotto once (L3) | – | 60 s a floor | 1020 | 120 | 0.8 / 3.8 |
| Guild grotto once (L5) | – | 60 s a floor | 1020 | 120 | 0.8 / 3.8 |
| Guild endless push (L1), first time (with first-clear prizes) | – | 60 s a floor | 3068 | | |
| Guild endless push (L3), first time (with first-clear prizes) | – | 60 s a floor | 5032 | | |
| Guild endless push (L5), first time (with first-clear prizes) | – | 60 s a floor | 5716 | | |
| Guild endless push (L1), again (recurring) | – | 60 s a floor | 1300 | 112.9 | 0.9 / 4 |
| Guild endless push (L3), again (recurring) | – | 60 s a floor | 2034 | 114.2 | 0.9 / 3.9 |
| Guild endless push (L5), again (recurring) | – | 60 s a floor | 1594 | 114.5 | 0.9 / 3.9 |
### Away (8 h)
| level | 8 h grotto until_target, no target: Gold | thread | XP per hero (level after) | still out at 8 h | 8 h endless push: Gold |
|---|---|---|---|---|---|
| 1 | 414 | 0 | 58 (→ L3) | 0/50 | 868 |
| 3 | 1020 | 6 | 120 (→ L6) | 0/50 | 2040 |
| 5 | 1020 | 6 | 120 (→ L7) | 0/50 | 2088 |
| 8 | 1020 | 6 | 120 (→ L9) | 0/50 | 2244 |
### Revenue leakage
Files under src/guild: 27; importing Enterprise or Revenue: none. GuildState keys: v, seed, roster, party, sortie, records, gold, materials, lastReport, lastSettled, seq, sorties.
(20 s)

## Rerun on fh-shift fad0b172c (endless 8 + 3f)

It matches the 404f33545 run except endless Gold: recurring endless at L5 is 2,334 Gold/h (it was 1,589), near Defense.

### Dispatch return times
| level | dispatch | minutes to home: median (range) | floors cleared (median) | Gold (median) | Gold/h (mean) | XP/h per hero (mean) |
|---|---|---|---|---|---|---|
| 1 | grotto once | 9 (7–10) | 8 | 120 | 792 | 107 |
| 1 | grotto push (repeats) | 9 (7–29) | 8 | 120 | 783 | 107 |
| 1 | endless push | 17 (15–18) | 16 | 1036 | 3661 | 113 |
| 1 | endless retreat on knockout | 15 (9–17) | 15 | 980 | 3798 | 120 |
| 1 | grotto until_target (no target) | 33 (16–60); at cap 0/50 | 29 | 414 | 790 | 107 |
| 3 | grotto once | 10 (10–10) | 10 | 170 | 1020 | 120 |
| 3 | grotto push (repeats) | 60 (19–60) | 60 | 1020 | 1017 | 120 |
| 3 | endless push | 21 (20–21) | 20 | 2290 | 5737 | 114 |
| 3 | endless retreat on knockout | 20 (18–20) | 20 | 2290 | 5726 | 120 |
| 3 | grotto until_target (no target) | 60 (60–60); at cap 0/50 | 60 | 1020 | 1019 | 120 |
| 5 | grotto once | 10 (10–10) | 10 | 170 | 1020 | 120 |
| 5 | grotto push (repeats) | 60 (60–60) | 60 | 1020 | 1020 | 120 |
| 5 | endless push | 22 (21–23) | 21 | 2361 | 6456 | 115 |
| 5 | endless retreat on knockout | 21 (20–22) | 21 | 2361 | 6685 | 119 |
| 5 | grotto until_target (no target) | 60 (60–60); at cap 0/50 | 60 | 1020 | 1020 | 120 |
| 8 | grotto once | 10 (10–10) | 10 | 170 | 1020 | 120 |
| 8 | grotto push (repeats) | 60 (60–60) | 60 | 1020 | 1020 | 120 |
| 8 | endless push | 25 (24–26) | 24 | 2592 | 6247 | 115 |
| 8 | endless retreat on knockout | 24 (22–25) | 23 | 2512 | 6432 | 118 |
| 8 | grotto until_target (no target) | 60 (60–60); at cap 0/50 | 60 | 1020 | 1020 | 120 |
### A fresh party to the first grotto clear
Dispatches to the first grotto clear, fresh party, one grotto run a dispatch (50 seeds): median 2; within 2–4: 46/50; on the 1st: 4; more than 4: 0.
Distribution: 1: 4, 2: 33, 3: 13, 4: 0, 5: 0, 6: 0; >6: 0.
Game time to the clear (minutes, median): 19; party level on the clearing dispatch (median): 2.
### Endless depth by level
| level | endless deepest from floor 1 (median) | range |
|---|---|---|
| 1 | 16 | 14–17 |
| 3 | 20 | 19–20 |
| 5 | 21 | 20–22 |
| 8 | 24 | 23–25 |
| 10 | 27 | 25–29 |
| 15 | 30 | 29–38 |
| 20 | 50 | 49–50 |
| 30 | 59 | 59–59 |
### Gold and XP per hour, across modes
| mode (party/crew level) | Gold per run | minutes per run | Gold/h | XP/h per member | hours of that to reach level 5 / 10 |
|---|---|---|---|---|---|
| Defense shift (L1, cleared 22/50) | 486 | 15 (assumed) | 1946 | 115.7 | 0.9 / 3.9 |
| Defense shift (L3, cleared 48/50) | 592 | 15 (assumed) | 2367 | 135.1 | 0.7 / 3.3 |
| Defense shift (L5, cleared 50/50) | 598 | 15 (assumed) | 2391 | 136.2 | 0.7 / 3.3 |
| Expedition trip (vanguard rank 0, cleared 25/50) | 499 | 15 (assumed) | 1997 | job mastery only (10 a clear; 12 a rank), no hero XP | – |
| Guild grotto once (L1) | – | 60 s a floor | 792 | 107.1 | 0.9 / 4.2 |
| Guild grotto once (L3) | – | 60 s a floor | 1020 | 120 | 0.8 / 3.8 |
| Guild grotto once (L5) | – | 60 s a floor | 1020 | 120 | 0.8 / 3.8 |
| Guild endless push (L1), first time (with first-clear prizes) | – | 60 s a floor | 3661 | | |
| Guild endless push (L3), first time (with first-clear prizes) | – | 60 s a floor | 5737 | | |
| Guild endless push (L5), first time (with first-clear prizes) | – | 60 s a floor | 6456 | | |
| Guild endless push (L1), again (recurring) | – | 60 s a floor | 1893 | 112.9 | 0.9 / 4 |
| Guild endless push (L3), again (recurring) | – | 60 s a floor | 2737 | 114.2 | 0.9 / 3.9 |
| Guild endless push (L5), again (recurring) | – | 60 s a floor | 2334 | 114.5 | 0.9 / 3.9 |
### Away (8 h)
| level | 8 h grotto until_target, no target: Gold | thread | XP per hero (level after) | still out at 8 h | 8 h endless push: Gold |
|---|---|---|---|---|---|
| 1 | 414 | 0 | 58 (→ L3) | 0/50 | 1036 |
| 3 | 1020 | 6 | 120 (→ L6) | 0/50 | 2290 |
| 5 | 1020 | 6 | 120 (→ L7) | 0/50 | 2361 |
| 8 | 1020 | 6 | 120 (→ L9) | 0/50 | 2592 |
### Revenue leakage
Files under src/guild: 27; importing Enterprise or Revenue: none. GuildState keys: v, seed, roster, party, sortie, records, gold, materials, lastReport, lastSettled, seq, sorties.
(22 s)
