# 108 — The world (M6): the engine's first slice

H1, 2 January 2027 (fh-h1-029). The lead's brief:
- place states from each mode's save (pure readers, no writes);
- provisional unlock flags;
- a story thread system per DA-056: data-driven beats with role-only placeholder text, shown in a journal, never forcing and never recommending.

S7 builds the map UI (src/world/ui).

## The engine (`src/world/engine`)

- **`readFacts(kv)`** reads every mode's own save through that mode's own checked reader: `readShift`, `readProfile`, `readTrip`, `readExpeditionProfile`, `readGuild`, `readEnterprise`, `readRoster`. It never writes, and a broken save reads as absent. The result, `WorldFacts`, covers:
  - Defense: clears, threat, the shift in progress;
  - Expeditions: trips, clears, best day, the trip in progress;
  - the Guild: sorties, deepest floor, party away or home;
  - Enterprise: open businesses, restarts, Revenue;
  - the roster: highest hero level and counts.
- **`unlocksOf(facts)`** applies the provisional rules (`UNLOCKS`): the gate, the road and the forge are open; the Guild Hall opens after the first Defense clear; the district after a level-5 hero. A locked place carries its reason in plain words.
- **`placesOf(facts)`** gives S7's `PlaceState` (same fields, same lines), plus `locked` with the reason. It follows the map order and ranks nothing.
- **`journal(facts, world)`** lists the story beats whose conditions hold, thread by thread, each `new` until seen. `markSeen(world, beat)` records it once.
- **The world save** (`da:world:1`, `readWorld`) holds only the beats seen.
- **Conditions** are one small data language shared by unlocks and beats: always; Defense clears or threat; hero level; trip clears or best day; Guild sorties or depth; Enterprise open or restarts; a beat seen; all; any.

## Small decisions (logged as asked)

1. **A place whose mode already has a save is always open**, whatever its rule. The rules only gate a first visit; they never lock away progress already made.
2. **Story text is placeholder.** Every beat's text starts with `[Placeholder]` and names roles only ("the crew at the Gate", "a traveler"). A test enforces this until the narrative author's copy replaces it.
3. **Beats never gate anything.** The `Beat` type has no gating field (a test checks). A beat may name a place, which the journal can link to; it never moves the player, spends a turn or marks anything "recommended".
4. **`new` is the journal's only marker.** It means "not yet read", which is a fact, not advice. There's no count on the map and no nagging.
5. **The first threads** are provisional data, four of them (the monster side, the hero side, the party, the business), with 2–3 beats each on milestones the modes already record.
6. **S7's `readPlaces`** stays in the UI for now. `placesOf(readFacts(kv))` gives the same states from the engine, plus the locks. S7 can switch whenever suits.

## Open

- Real unlock conditions and the story's order (the narrative workshop).
- More places once regions arrive (DA-020 world map, M7).
