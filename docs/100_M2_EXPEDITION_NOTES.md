# 100 — M2 Hero Expedition: engine groundwork and open questions

Status: engine groundwork only (no UI), by H1 on 2027-01-01 for the lead. The code is in `src/expedition/`. The sources are:

- docs/99 §M2;
- the Foldhaven design: `docs/foldhaven/DESIGN.md` §6 and `claude/GAMEPLAY_AND_ECONOMY.md` "Hero Expeditions", on PR #179;
- the PoC's `play/hero.js`, as reference only.

The DA register wins over the PoC. Everything below the first section is a question for Tommy.

## What is built

**The trip.** `src/expedition/engine/` is pure, seeded and serializable, in the style of `src/shift`.
- One traveler and one roll a day for 30 days (DA-005, DA-062). A day counts once, at the roll.
- A reload resumes exactly, including mid-offer with the same offers, day, HP and rescue (the design's own acceptance example).
- A day's kind comes from the destination's table (gift shrines, road events, discoveries, guaranteed fights, an elite, bosses on days 10, 20 and 30) or from the roll (a fight, a camp or treasure).
- HP and energy carry between fights and through saves (DA-039).
- One free resurrection per trip at 30% HP, in the same battle (DA-041). It uses production combat's own revive, so the foes keep their wounds.
- A failed trip keeps what it collected and forfeits the clear reward. Gifts expire either way. Leaving between days heads home with the spoils.

**Gifts.** 22 run-only gifts, defined as data (DA-015). Each is a list of effects that the combat adapter turns into production battle rules:
- run skills with a cadence (lightning, fireball, ice, poison cloud, thrown blades);
- upgrades to those skills (hit every foe, levels, stacking burn);
- BattleMods (lifesteal, thorns, shield, double strike, finisher);
- the production "Merger hooks" (frozen foes take more, thorns shock, poison heals, crits bleed).
So the interactions are the production engine's own: lightning shocks, Arc Jump spreads it, Frostbite punishes frozen foes. They are bounded by construction: skills fire on the traveler's own actions and never trigger each other, and thorns don't chain.
Each offer shows two gifts, and the first plays with the current build when one does. `interactsWith` gives the "what this adds to your build" line. Upgrades need their base gift.

**Jobs and mastery** (DA-027, DA-031). Four starting jobs: vanguard, duelist, stormcaller and warden.
- Each has its own stats and starting gifts.
- Mastery XP is earned per traveler and job: 1 a fight, 3 a boss, 10 a clear.
- Each rank gives +3% core stats. Rank 3 adds the job's signature gift to every trip's start.
- The settlement banks XP once per trip id.

**Combat** (`src/expedition/combat.ts`) is production `simulateBattle`, with the sides turned round from Defense. The traveler is the production crew side, so run skills and BattleMods are the traveler's gifts, and monsters are the enemy side. A fight returns the outcome plus the stage: units with art, energy after every event, and the gift behind an event.

**The sim**, `npm run sim:expedition`, runs 200 seeds with a level-1 knight on Auto (first option). It was tuned in fh-h1-009 so days 11–25 matter: the day-13 elite and the day-20 boss are real checks, and the day-30 boss is softer.

| job | cleared at mastery rank 0 | losses before day 30 | cleared at rank 3 / 5 (100 seeds) |
|---|---|---|---|
| vanguard | 50% | 71% | 96% / 96% |
| duelist | 42% | 76% | 82% / 91% |
| stormcaller | 42% | 72% | 95% / 97% |
| warden | 44% | 52% | 100% / 100% |

Nobody falls before day 11. The mid-trip losses fall on the elite and the day-20 boss.

The design's day-12 test, on the same seeds (100): a stormcaller at rank 0 is offered a bounce to every foe (Arc Jump) or healing on hits (Vampiric Grip).
- Arc Jump clears 41% and Vampiric Grip 64%.
- The lone bosses are the danger, so healing beats the bounce, as the design predicts.

## Open questions for Tommy

1. **Difficulty targets.** What should a fresh traveler's clear rate be, and a mastered one's? I tuned to about half for a fresh traveler and near-certain at mastery rank 5, but that's a placeholder.
2. **Where the risk sits.** The risk is now spread: the day-13 elite and the day-20 boss are the mid-trip checks, and the day-30 boss is softer (the lead's call, fh-h1-009). Days 1–10 are still safe. Is that the right shape, or should the first region bite too?
3. **Ultimates and energy** (DA-035). Energy is carried and shown, but production combat has no ultimate. What is the traveler's ultimate, and does manual timing matter in M2? Building one means either a production combat hook or an adapter-level strike.
4. **How many choices.** Today there are 9 gift shrines, 2 road events and 2 discoveries in 30 days (DESIGN §6.3 leaves the number open). Is two options per shrine right, and should a reroll exist?
5. **The gift pool.** Are all 22 gifts available from the first trip, or do some unlock through mastery or the Compendium (DA-032)? The PoC remixed the pool on replays.
6. **Jobs and mastery** (DA-027 leaves the specific unlocks and rewards open).
   - Are these four jobs the right start?
   - Are +3% per rank and a signature gift at rank 3 the right rewards?
   - Is 12 XP a rank (about one cleared trip) the right pace?
   - When does inheritance (DA-031, one slot first) arrive?
7. **The resurrection** (DA-041). It fires automatically inside the fight, which is production's revive. Should the player instead be asked ("Back on your feet?") with the battle paused?
8. **Leaving early.** The engine lets the traveler head home between days with the spoils. The register only says a failed trip forfeits the clear reward. Is a voluntary return wanted?
9. **Rewards.** Today a trip pays Gold, mastery XP and discovery ids. Should trips drop gear (DA-008, the shared Blacksmith), Souls (DA-033) or Compendium entries? Which currency is Expedition loot (DA-011, DA-013)?
10. **The roll's meaning.** The die picks the kind of a free day (fight, camp or treasure) and a fight's size. Is that enough, or should it also mean distance or movement, as earned movement abilities do in Defense (DA-067)?
11. **Travelers.** Which heroes can travel: named leads, procedural recruits or both (DA-010, DA-025)? Where does the traveler's level come from: the Guild's shared roster, or faction training (DA-028, DA-029, DA-046)?
12. **Auto.** Automation must not pick build decisions without a player-chosen policy (DESIGN §6.1). Today the engine pauses at every offer. Should there be an Auto policy setting, such as "always the build match", and which choices may it take?
13. **Destinations.** There is one road today. How do destinations relate to the world map (DA-020) and the rival ladder (GAMEPLAY "Open")?

## Not in M2

Permanent training tracks (DA-028), reincarnation (DA-033), inheritance (DA-031), longer formats (DA-062, expansion) and road parties (expansion).

## Built from the lead's answers (docs/103; fh-h1-014)

The engine and the combat adapter now do what docs/103 decided. The shell is not wired yet.

- **Ultimates (Q3).** Each job has one ultimate, which fires by itself when energy reaches 100 (`ULTIMATES`):
  - vanguard Bulwark: one foe, plus a shield;
  - duelist Final Cut: one big strike on the weakest foe;
  - stormcaller Thunderfall: every foe;
  - warden Judgement: every foe, plus a heal.

  The adapter stops the production battle after the action that filled the energy, strikes, then runs the rest as a new production battle from everyone's HP. Across that cut, shields and skill cadences start afresh. Statuses carry over since M8 (fh-h1-036, src/combat/carry.ts): each one a unit still has arrives with it in the next stretch, re-armed at production's full length. Stage events carry `special: 'ultimate'` and the ultimate's tag. Production code is unchanged.
- **Reroll (Q4).** `reroll(s)` redraws a gift offer once per trip (`TRIP.rerolls`).
- **Gift pool (Q5).**
  - 16 gifts are open from the first trip (`STARTER_GIFTS`).
  - 6 unlock by the profile's total mastery ranks (`LOCKED_GIFTS`): Arc Jump 1, Bubble Wrap 2, Frenzy 4, Frostbite 6, Static Charge 8, Leech 10.
  - `profilePool(profile)` goes to `newTrip({ pool })`.
  - A job's signature still joins its own start at rank 3.
  - The day-12 scripted offer stands only if both gifts are unlocked.
- **Leaving early (Q8).** `leave(s)` between days; no clear reward.
- **Gear (Q9).** Each boss beaten drops one piece from its region's `GEAR` list, into `earned.gear`. `settleTrip` banks it on the profile's `gear` for the Blacksmith (M5).
- **The roll (Q10).**
  - A rolled day is a road of 6 tiles (`dayRoad`) that the roll walks, using Defense's walk rule (`src/shift/engine/walk.ts`, shared).
  - On fork days (3, 14, 19, 27) the road splits: the `fork` phase shows both landings and `choose(s, i)` takes one.
  - Every roll's two landings differ. Fixed days ignore forks.
- **Auto (Q12, with the lead's rulings).** `autoStep(s, { combat, buildMatch })` rolls, resolves and fights. It pauses at forks (as Defense does) and at road events, and at gift offers unless `buildMatch` is on; then it picks the option that plays with the most of the build. `forkChoice(s)` is a suggestion: camp when low, else treasure, then a fight. The sim player uses it.
- **Balance (Q1).** Sim at 200 seeds, knight level 1, build match, cleared at rank 0 / 3 / 5:
  - vanguard 49% / 89% / 90%;
  - duelist 40% / 75% / 91%;
  - stormcaller 53% / 88% / 88%;
  - warden 43% / 93% / 94%.

  The changes: `foeMult` 0.35 → 0.38, job stats lowered, and the stormcaller's signature moved to Second Wind. With Arc Jump, its mastered traveler stalled near 75%, and Arc Jump also loses the day-12 test. This is flagged for the lead.
