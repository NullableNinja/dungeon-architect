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
- **Policies.**
  - `push` runs until defeat or the route's end.
  - `retreat` comes home after any knockout.
  - `repeat` recovers and redeploys, until the target material count is reached. It stops after two consecutive wipes on the same floor, and names that floor.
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
  - Statuses reset at each cut. That's the M2 caveat, and cleanse has no status to remove yet.

## Sim (`npm run sim:guild`, 50 Guild seeds, push)

| party level | grotto cleared | endless deepest (median) |
|---|---|---|
| 1 | 50% | 17 |
| 3 | 100% | 20 |
| 5 | 100% | 21 |
| 8 | 100% | 24 |

## Open

- The lead's ruling on the tactics mechanism (b).
- Statuses across cuts, so cleanse means something.
- Recruitment, gear and the shared roster (M5).
- XP pacing.
- The checkpoint interval (10 is experimental).
- The away limit.
