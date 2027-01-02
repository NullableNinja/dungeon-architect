# 106 — Adventurer's Guild (M4): the engine's first slice

H1, 1 January 2027 (fh-h1-019), for the lead and the Guild shell.

Scope: DA-041, 042, 044, 046 and 064, plus DA register §7.3–7.6 and GAMEPLAY "Adventurer's Guild". It's engine only, in `src/guild/`, with no shell. Recruitment, gear and the shared roster are M5.

## Rules

- **Party.** There is one party: exactly four roster ids (`setParty`). It starts with four recruits: knight, rogue, mage and cleric, at level 1, on Balanced.
- **Dispatch (DA-046).** `dispatch(g, route, policy, now, target?, { maxHpOf })` snapshots each member's class, level, max HP, the preset's stance and the rules. A later roster change applies from the next dispatch. It's refused while the party is away.
- **Routes (DA-042).**
  - Regional: `mushroom_grotto` has 10 floors and a local boss; its completion material (thread) is guaranteed.
  - Endless: a boss every 10 floors. Beating the boss on floor 10k unlocks floor 10k+1 as a start (`endlessStarts`).
  - The record is the highest floor cleared, and first-clear prizes are paid once.
  - The design's case holds: a wipe on 47 after clearing 46 leaves the record at 46 and the latest start at 41.
- **Policies** (S2's names, fh-h1-021).
  - `once` runs the route once; the endless descent runs until defeat.
  - `until_target` recovers and redeploys until the target material count is reached. It stops after two consecutive wipes on the same floor (`two_wipes`) and names that floor.
  - `retreat_on_knockout` comes home after any knockout.
  - `push` repeats a regional route until a wipe.
  - A wipe (DA-041) ends the sortie with what it earned.
  - `recall` brings the party home now.
- **Time.** A floor is fought every `GUILD.floorMs` (45 s) of game time. `settle(g, now, port)` fights every elapsed floor. The code is the same online and away, capped at 8 h and settled once; a rewind pays nothing.
- **Home.** Gold, materials and XP are banked once, when the party comes home. The report gives the stop reason, the floor, floors cleared, the deepest floor, the loot, and one observation from combat.
- **Save.** `readGuild` on `da:guild:1` never throws.

## Tactics

- **The evaluator** (`engine/tactics.ts`, one pure function for preview, live play and offline): scan from the top, and take the first enabled rule whose condition holds, whose target is valid, and whose ability is off cooldown with enough energy. Otherwise it's a basic attack, or pass when there's nothing to hit. `explain` writes the report line. The design's cleric case reads: "Revive unavailable for one more turn. Healed the wounded ally at 22% HP."
- **Presets.** Seven (Balanced, Aggressive, Defensive, Boss Hunter, Treasure Hunter, Experience Farming, Survival), each a production stance plus rules by role. Edit a copy in `plan.rules`.
- **In combat** (`src/guild/combat.ts`, my proposal (b) to the lead):
  - Production plays each hero's basic action.
  - After each hero action, the evaluator scans that hero's rules. An ability stops the production stream there, is performed by the adapter, and the fight resumes from everyone's HP.
  - The abilities: revive at 30%, Greater Heal for 35%, Group Heal for 18%, cleanse, guard and blessing shields, execute below 20%, and the ultimate.
  - Since M8 (fh-h1-036), statuses carry across each cut: src/combat/carry.ts reads them from production's events, and they arrive with the unit in the next stretch, re-armed at full length. Tactics see them (`allyHasStatus`), and a cleanse clears its target. The preset and S2's vocabulary still name only `ink_blot`, which nothing applies. A vocabulary entry for a production status (poison, burn, bleed, shock, freeze) would let the presets' cleanse fire; that's for S2 and the lead.

## Sim (`npm run sim:guild`, 50 Guild seeds, `once`)

| party level | grotto cleared | endless deepest (median) |
|---|---|---|
| 1 | 8% | 16 |
| 3 | 100% | 20 |
| 5 | 100% | 21 |
| 8 | 100% | 24 |

## The views (S2's types; `src/guild/views.ts`, fh-h1-021)

- **Formation.** The engine's party is [front0, front1, back0, back1]. `partyOf(g)` gives it as a `Party`, `withFormation(g, party)` sets all four or nothing, and production slots follow that order.
- **Rules.**
  - `toRule` and `fromRule` translate S2's vocabulary (stub.ts CONDITIONS, TARGETS and ACTIONS, plus `execute`). The vocabulary's thresholds are fixed (30%, two below 60%, 25%, 30%), and the presets use only those.
  - `presetView(preset, role)`.
  - `firing(rules, sample)` is the engine's own `scan`; an energy skip reads as `cooling`, a missing target as `condition`.
- **Stats and rows.** `statsOf(a)` gives production HP, atk, mag and def. `rowFit(classId)` is front for tanks and melee bruisers, back for the rest.
- **Destinations.** `destinationsOf(g)`: the grotto, and the endless block from the latest checkpoint. `power` uses the stub's sum (HP/2 + 4·atk + 4·mag) for the starting classes at a recommended level, which is an estimate.
- **Odds.** `oddsOf(g, party, dest)` runs 8 short sorties on the real adapter, cached per party and destination.
- **Return.** `guildReturn(g)` gives S2's `GuildReturn`. `recalled` passes through (S2 added it to the union, 92737f5c2), and loot names are ids until data has names.

## The lead's rulings and decisions (fh-h1-022)

- **Tactics (b) approved.** Status resets at a cut are accepted for now (an M8 polish item). Checkpoints every 10 floors on the boss floors are fine.
- **L-02.** GROTTO.base 3. A fresh party clears the grotto on 8% of first dispatches; a level-3 party always does.
- **L-03 and L-07.**
  - A floor takes 60 s, so a grotto run takes 10 min.
  - A sortie without a material target comes home within 60 min of game time (`done`).
  - A repeat without a target also stops after 8 clears. At 60 s a floor the hour comes first (6 clears); with a target, only the target or the 8-hour away cap ends it. The lead amended L-03 to "8 clears or 60 min, whichever first", and that's what's built.
  - A report's time away runs to the last floor's end; `recall` counts to its own time.
- **L-04 (amended).** `ENDLESS.gold` is 8 + 3f at 60 s floors (fh-h1-024; Q2's cross-mode guard passes). The endless descent opens after the first grotto clear (`endlessOpen`), and `destinationsOf` lists it only once open.
- **S5's stage contract.**
  - Crew units stand in stage order (front0, back0, front1, back1).
  - Every hero action event carries `tactic: { index, action, target }` in S2's ids. Index is 1-based, the first enabled basic rule that applies, or 0 for a plain basic attack.
  - The adapter's ability events carry their own rule.
  - The vocabulary lives in src/guild/vocab.ts, shared by views.ts and combat.ts.

## L-12 and the roster (fh-h1-030)

- **L-12:** GROTTO.base 4, because the party fights in the roster's starter gear. Q2 measured a level-1 party clearing 0/30, level 2 24/30, level 3 30/30.
- **`oddsOf(g, party, dest, modsOf?)`** takes the roster's mods, so the odds shown match a party playing from the roster.
- **`projectReturn(g, port)`** plays the sortie forward on a copy and gives the game time the party will be home, or null when it's home already. It feeds the map's "back in N min".
- The Guild sim (`sim:guild`) runs without gear, so its level-1 grotto column now reads near 0.

## Open

- ~~Statuses across cuts, so cleanse means something.~~ Done in M8 (fh-h1-036).
- Recruitment, gear and the shared roster (M5).
- XP pacing.
- The checkpoint interval (10 is experimental).
- The away limit.
