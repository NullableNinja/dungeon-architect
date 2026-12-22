# Hero-route board — design

**Decision:** DEC-036 (Tommy, 2026-12-22). Tommy chose this direction and delegated executive decisions to Claude until the prototype is online. Every rule below marked *(Claude call)* is a reversible prototype default.

## Why

In the v0.3 playtest, the dice board and the dungeon were two separate maps. The Goblin King token walked a loop that only chose which incident came next. Five of fourteen rolls were overridden by schedule, the camera hid where the dice could land, and every hero walked through every room in order. Fights got trivial once the layout was decent, and personality barely mattered. Tommy likes boards and tumbling dice. The goal is to keep them, but make the board the dungeon itself so every roll is a tense moment: will the hero land on my barracks or roll past it?

## Goals
- One map: the board is the dungeon floor, and heroes walk it by dice.
- Every hero walk has visible uncertainty the player built for.
- Room placement is a real decision about odds, and the game shows those odds.
- Hero class and personality change the route (die size, fork choice).
- Keep combat, rooms, guards, traps, doctrines, upgrades, events, loot, campaign, HQ, saves and art.
- Get it online at the existing GitHub Pages URL for Tommy to play.

## Non-goals
- No HQ, Empire, Museum, prestige or economy changes.
- No new art production; reuse existing room/character atlases and CSS.
- No combat-formula rewrite. Tune numbers only enough that a shift is a real contest.
- Legacy shifts (v1–v6 saves) keep their old rules. No conversion of in-progress legacy shifts.

## Anti-goals (failure even if it works)
- The dice feel cosmetic again: outcomes don't depend on where heroes land.
- Players can't see why a hero went where it did.
- Placement turns into tedious menus (no native dropdowns for placement).
- Old saves break or company progress is lost.

## Approaches considered
1. **Hero walk inside the existing battle session (chosen).** The hero's rolls and hops become events in the same deterministic battle event stream that already drives playback, saves and resume. Low risk; replay, idempotence and mid-battle resume come for free.
2. Separate hero-movement state machine with its own stage per roll. More flexible (could pause for player actions between rolls), but needs new save commands per roll and duplicates the playback and resume logic. Rejected: more surface, nothing gained for the prototype.
3. Keep the token board and add a second hero board. Rejected: that's the two-map problem again.

## Rules

### The floor *(Claude call: fixed shape for every region in this prototype)*
```
ENTRANCE
 s1 → s2 → s3 → s4
                 ├─ a1 → a2 → a3 ─┐   (left branch)
                 └─ b1 → b2 → b3 ─┤   (right branch)
                                  s5 → s6 → s7 → s8 → KING
```
- 14 squares. Path rooms sit on squares; empty squares are corridor. Support rooms still attach to a path room, not a square.
- Path-room capacity rules are unchanged (6 at debut, growing with campaign tier up to 10), so the floor is never full.

### A hero's walk
1. The hero starts at the Entrance and rolls their die, then hops one square at a time.
2. **Passing** a square with a room fires that room's *pass effects*: room entry damage (Spike Corridor, Slime Drain, Gauntlet), Arcane Workshop discharge, and the installed trap. Guards do not fight.
3. **Landing** on a room fires its pass effects, then its guards fight (the existing room fight rules). Landing on an empty square does nothing.
4. The hero keeps rolling until defeated, retreats at the round limit, or reaches the King. Reaching the King stops movement whatever the roll; the existing core fight follows.
5. Each room's trap fires at most once per hero (unchanged).

### Dice by class *(Claude call)*
| Class | Die | Why |
|---|---|---|
| Paladin, Cleric | D4 | armoured and slow: lands on more rooms |
| Warrior, Mage, Ranger | D6 | standard |
| Rogue | D8 | quick: skips more rooms |
| Every champion | D4 | the finale must face most of the dungeon |

### Fork choice by personality *(Claude call)*
At the fork the hero picks a branch from the rooms on each:
| Personality | Takes the branch with… |
|---|---|
| Greedy | more treasure rooms (Vault Desk, Mimic Nest, a Toll Gate trap); tie → more rooms |
| Reckless, Arrogant | more guards |
| Cautious, Frugal | fewer guards (Frugal: then fewer traps) |
| Curious | more rooms of any kind |
| Lazy | always the left branch ("first one they saw") |
| Gullible | a seeded coin flip |
Ties go to a seeded coin flip. The choice is deterministic at the start of the walk, so the hero card can say exactly which branch they'll take.

### Room effects that cared about path order
- "First room" effects (Sewer poison, Portal ricochet, Aggressive Accounting, Mimic supervisor) fire on the first room the hero passes or lands on.
- Haunted Infrastructure: a room deals resonance when the square before it on the hero's route also holds a room (4 if identical, else 2).
- Toll Office gold counts every room the hero passes or lands on.

### Incidents between heroes
- No token board. Each incident is a card, using the existing 15-incident schedule: 1 starter, 2 raid, 4 construction, 5 elite + checkpoint, 6 upgrade, 9 construction, 10 elite + checkpoint, 12 upgrade, 14 preparation, 15 champion; random slots 3, 7, 8, 11 and 13. Doctrine drafts stay at their current incidents, ahead of that incident's card.
- Random slot weights *(Claude call)*: raid 45, event 25, upgrade 10, trap merchant 10, recruit 5, vault 5. Ineligible kinds are renormalised away as today.
- Raid heroes carry loot exactly as v0.3 expeditions do.

### Building and placement
- New path rooms are placed automatically on the first empty square in route order (s1…s4, a1…a3, b1…b3, s5…s8). *(Claude call)*
- Free edits between incidents (same windows as today): tap a room, then tap another square to move it there (swapping if occupied). Tap an empty square to build a room on it.
- **Landing odds:** during planning, every square shows the exact chance that the next hero lands on it, for that hero's die and predicted branch (D6 and both branches before a hero is known).

### Presentation
- The floor replaces the token board on the run screen: vertical, portrait, room art on squares, corridor tiles between, the hero pawn hopping along.
- A hero's walk plays on the floor. Each roll pauses for the player to tap **Roll** (an auto-roll toggle skips the pause), and the die tumbles. Pass damage pops up on the floor.
- When the hero lands on a guarded room or reaches the King, the existing battle theatre slides up for that fight and closes when the hero moves on.
- The HUD reads "Incident n/15" (fixes the DEC-031 copy bug).

## Engineering contract
- New module `src/engine/route.ts`: floor definition, square order, class dice, fork choice, landing odds, auto-placement. Pure functions with unit tests.
- `RoomInstance.square?: string` marks route rooms. `RunState.heroRoute?: true` selects the route walk in combat. `BattleSnapshot.square?: string` tracks the pawn. New battle event kinds `roll` and `move`; `fork` is a `status` event.
- New quarter command `place {roomId, square}`, allowed only in free-edit windows.
- New constructor `createRouteShift(...)`, same inputs as `createCompanyShift`. App starts new shifts with it.
- Save envelope schema 7, mode `route-shift` (with or without a campaign snapshot). Schemas 1–6 load and replay unchanged.
- Determinism: dice come from `createRng(seed, 'hero-route:<incident>:<n>')`. Same seed and same commands give the same walk.
- Tests: route unit tests; seeded full-shift simulation (no throws, always terminates, deterministic replay, save round-trip); all 173 existing tests stay green.

## Tuning target *(Claude call)*
With the seeded simulator and a sensible build policy, the champion should beat the player roughly 30–50% of the time on stage 1, and the core should usually take damage across a shift. Tune the hero threat scaling, the champion and the King before shipping, and record the numbers.

## Left to the builder
Exact CSS and layout, animation timings, square art, copy wording, and simulator build policies.
