# 103 · Lead decisions while building to the major release

Tommy, 1 January 2027: build straight through M1–M8 without incremental playtests; he reviews one major release and keeps what works. The lead decides open design questions and asks only what truly needs him. Every decision here is provisional: Tommy can reverse any of it at the major-release review. Names stay roles (no canon).

## M1 Dungeon Defense

- **L-01 Threat level.** After each cleared shift the next shift's threat rises by one: invasions and raiders +1 level, treasure and clear rewards +20% per threat. A loss never lowers it; prep shows the threat and lets the player choose any threat they've reached. Reason: the one board is trivial by shift ~10 (H1 sim).

## M2 Hero Expeditions (answers to docs/100's 13 questions)

1. **Difficulty.** Keep the current targets: a fresh traveler clears about 40–55%, a mastered one (rank 5) about 90%+.
2. **Risk shape.** Keep it: days 1–10 safe enough to build, the day-13 elite and day-20 boss are the checks, day 30 softer.
3. **Ultimates.** Each job gets one ultimate that fires by itself at 100 energy (adapter-level strike, no production change). No manual timing in M2; a "hold" toggle can come with polish.
4. **Choices.** Two options per shrine, one free reroll per trip. Keep 9 shrines, 2 road events, 2 discoveries.
5. **Gift pool.** 16 gifts from the first trip; 6 unlock through mastery ranks (the signature and synergy gifts). No Compendium gating in M2.
6. **Jobs and mastery.** Keep the four jobs, +3% per rank, signature gift at rank 3, 12 XP a rank. Inheritance (one slot) arrives with M5 shared progression.
7. **Resurrection.** Automatic, with a clear on-stage beat ("Back on your feet!"). No pause.
8. **Leaving early.** Yes: head home between days with what you hold, no clear reward.
9. **Rewards.** Adventure Gold, mastery XP and one gear drop per boss (gear goes to the shared Blacksmith in M5; until then it is banked). Never Enterprise Revenue.
10. **The roll.** It also moves: the roll is the distance along a short road per day, with a fork every few days showing both landings (same rule as Defense, DA-067), so the die means the same thing in both modes.
11. **Travelers.** Procedural recruits, identified by job and a generated role title; no named heroes until the narrative author is approved. Level comes from the shared roster (M5); until then from mastery.
12. **Auto.** Auto may roll and fight, never pick a gift. An optional policy "take the build match" may pick when the player turns it on.
13. **Destinations.** One road in M2 (three regions). Destinations become places on the world map in M6.

## M4 Adventurer's Guild and cross-mode economy (from Q2's Guild check, tools/sim/GUILD_ECON.md)

- **L-02 Grotto difficulty.** GROTTO.base 2 → 3 (boss 12, 2 XP a floor): the first grotto clear lands within 2–4 dispatches.
- **L-03 Repeat must end.** A repeat with no material target stops after 8 clears or 60 min of game time, whichever comes first (at 60 s floors the hour comes first, after 6 clears); the offline 8 h cap stays.
- **L-04 Endless.** Endless opens after the first grotto clear. Gold stays 8+3f per floor: with 60 s floors (L-07) that lands endless near Defense's Gold/h (the 6+2f cut was for 45 s floors; Q2 re-check: cross-mode guard passes at about 1.35× with L-08).
- **L-05 One adventure Gold.** Defense, Expeditions and the Guild pay into one shared adventure Gold wallet, owned by the M5 roster. Enterprise Revenue stays separate with no exchange.
- **L-06 One hero level.** Expeditions level the traveler on the shared curve (plus job mastery); from M5 no XP is paid for floors or fights more than 5 levels below the hero.
- **L-07 Away length.** One Guild dispatch should return in 10–60 minutes of game time; longer only by the player's own repeat target.

## M5 shared roster economy (from Q2's wallet model, tools/sim/WALLET.md)

- **L-08 Expedition Gold ×0.75** (clearGold 150 → 110, battle and treasure ×0.75) until real trip times are measured; keeps every mode's Gold/h within 1.5×.
- **L-09 Blacksmith.** Cost = 70 × 1.10^tier per piece, three pieces; a recruit arrives with its first tier.
- **L-10 Training** costs 20% of a level's value (24 Gold for 1→2, about 284 for 10→11).
- **L-11 Recruit fees:** common free, uncommon ~1,200, rare ~2,500, epic ~5,000 Gold.
- The grotto stays the material route (judged by thread's Blacksmith value, not Gold).

## M5 roster prices (Q2's review of the first roster slice)

- **L-06a** Expeditions pay 1 shared hero XP per mastery point (not 4): about 76–113 XP/h, in line with Defense and the Guild.
- **L-09 holds:** Blacksmith 70 × 1.10^tier per piece (not 80 × 1.25^level).
- **L-10 re-ruled:** training follows DA-028's stat tracks; price growth 1.03 per bought upgrade (cycles of about 5 h, 16 h, 44 h at the 20% budget).
- **L-11 holds:** hiring is a flat fee by rarity; until rarity exists every hire is common and free. No rising hire price.

## Roster pacing (Q2's check, tools/sim/ROSTER_PACING.md)

- **L-12** When the Guild reads the roster, GROTTO.base 3 → 4: starter gear (+~14% atk) otherwise undoes L-02's first-clear profile.
- **L-13** Gear stats scale with level (perLevel 0.1 → 0.3), so the Blacksmith stays worth its price next to training; re-check the cross-mode guard after.

## L-14 · M7 pacing targets (regions, rivals, acquisitions)

*2 January 2027 · lead · provisional, reversible at the major release.*

- **Region shape:** a district of higher-tier businesses with one rival (a role name). You open a region by overtaking its rival on supervised Revenue/s. Acquiring the rival is a quote and then a confirm in Revenue, and never happens while away.
- **DA-054's two choices stay.** **Absorb:** the rival's businesses join, with +10% to all profits for the rest of the run. **Keep the brand:** +7.5% to all profits for good. Absorb is worth more at signing. Brand's lifetime value overtakes about 2–3 h after the first deed. The doc's "30 vs 40 min payback" came from its flat fixture and does not apply to an exponential economy.
- **Restarts (docs/109):** what you won persists (overtakes, deeds, open regions). What you bought resets (business levels and supervisors). A deed's businesses come back closed each run, as content to buy.
- **Run lengths:** runs 1–8 each no longer than the one before, within 20–90 min. Runs 9–16 within 20–35 min. No stall. The first overtake comes around run 2–3 (about 1.5–2.5 h), the first acquisition around run 4–6 (about 3.5–5 h; run 6 at 5.5 h is acceptable).
- **Why:** strictly shorter runs over 16 restarts conflict with the 20-minute floor once deeper districts cost more. The sim (v1-q2 310e4323a) shows 20–31 min for runs 9–16 on both paths.

## L-15 · Hiring limits, one Guild return-time rule, first-sortie odds

*2 January 2027 · lead · provisional, reversible at the major release.*

- **Hiring:** common recruits stay free (L-11). The roster holds at most 12 heroes and 12 monsters, and hiring past that is refused with "Roster full". "Refresh the board" costs 100 Gold, except once a day (real clock) when no recruit on the board is affordable. A new roster is saved when the roster host first opens, so revisiting doesn't reroll the board. *Why:* Q3 got 34 free hires in 40 taps at 0 Gold, with no limit.
- **One Guild return-time rule:** the map and the Guild both show the planned return (expectedBack). Once the party has actually returned, both show "Party home". *Why:* the map's fight simulation showed an earlier time when the run would wipe, which gave the result away.
- **First-sortie odds:** the dispatch card leads with the expected depth ("Likely reaches floor 7 of 10"), with the clear chance second. *Why:* "0% to clear · High risk" told a new player the first sortie was hopeless, yet it's worth sending (Gold and levels).

## L-16 · Pre-M5 carry-over, and DA-054's real trade-off

*2 January 2027 · lead · provisional, reversible at the major release.*

- **Carry-over into the shared roster:** only banked adventure Gold carries over, once. Unit XP does not: the starting monsters begin at level 1. *Why:* pre-M5 saves exist only in the /shift/ test build, and the four-mode game starts fresh with a veteran gift (docs/99). The live game is untouched.
- **DA-054 (this supersedes L-14's effect numbers):** **Absorb** is +10% to all profits for the signing run and the next one, and its businesses join. **Keep the brand** is +3% for good. Runs 1–8 may run about 10% over strictly shorter to make room. *Why:* the player signs near the end of a run, so a run-only absorb is over within minutes and brand wins almost at once, which makes the approved choice an empty one. With these numbers absorb leads for about 2 h (Q2 option c).

## L-17 · Enterprise run-length limits for runs 9–16

*2 January 2027 · lead · provisional, reversible at the major release.*

- Runs 9–16 must last 18–40 min (it was 20–35), with at least 2 min of margin to each limit, checked by Q2's margin report. Runs 1–8 stay at 20–90 min, each no longer than the one before (10% slack, L-16).
- *Why:* at offerScale 2.51, both buyout paths sat exactly on the 20-minute floor, and absorb was 1 minute from the 35-minute cap. Tuning the catalog couldn't create room without breaking the late runs (Q2-121). A couple of minutes either way makes no difference to how a run feels, but it gives M8 content room to change without breaking the guards.
- The cross-mode guard now models roster packages, with Defense at the highest threat the crew clears at least 90% of the time: max ÷ min is 1.35 (L5), 1.13 (L10 typical) and 1.34 (L10 heavy), all within 1.5×.

## L-18 · The District unlock, and one place per hero

*2 January 2027 · lead · provisional, reversible at the major release.*

- **The District opens when any unit (hero or monster) reaches level 5.** It used to need a level-5 hero. *Why:* a Defense-only player reached it only at about 120 min, and 18 of 30 seeds went 30+ min with nothing new. Counting any unit brings the unlock to about 45 min (Defense only) and about 60 min (Defense then the Road), inside the first hour on both paths (Q2-123, tools/sim/FIRST_HOUR.md).
- **Addendum (Q2-125):** the District also opens at **the Guild's first grotto clear**, whichever comes first. *Why:* with heroes exclusive, a Defense-then-Road player reached a level-5 unit only at about 105 min, and 18 of 30 seeds went 30 min with nothing new. With the grotto clear as a second route, both paths open the District at about 60 min, with no dry stretch on any seed.
- **A hero is in one place at a time:** a hero on an Expedition trip can't be sent with the Guild, and a hero on a Guild sortie can't set out on a trip. Both preps show the hero as away ("On a Guild sortie · back in N min") instead of hiding them.
