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
- **`unlocksOf(facts)`** applies the provisional rules (`UNLOCKS`): the gate, the road and the forge are open; the Guild Hall opens after the first Defense clear; the district when any unit (hero or monster) reaches level 5 or at the Guild's first grotto clear, whichever comes first (L-18, fh-h1-039). A locked place carries its reason in plain words.
- **`placesOf(facts)`** gives S7's `PlaceState` (same fields, same lines), plus `locked` with the reason. It follows the map order and ranks nothing.
- **`journal(facts, world)`** lists the story beats whose conditions hold, thread by thread, each `new` until seen. `markSeen(world, beat)` records it once.
- **The world save** (`da:world:1`, `readWorld`) holds only the beats seen.
- **Conditions** are one small data language shared by unlocks and beats: always; Defense clears or threat; hero level; trip clears or best day; Guild sorties or depth; Enterprise open or restarts; a beat seen; all; any.

## S7's contracts (fh-h1-030)

- **`threadsOf(facts, world)`** gives S7's `StoryThread { id, title, facts[], place?, fresh?, closed? }`:
  - facts are the open beats' texts, oldest first;
  - `fresh` is set when a beat opened since the journal was last read;
  - `closed` is set when every beat of the thread is open;
  - `place` is the latest beat's place;
  - only threads with something to say are listed.
- **`markJournalRead(world, facts)`** runs when the journal sheet opens, and counts every open beat as read, once. It lives in the world save.
- **`readFacts(kv, { now, guildPort })`:** with both, the Guild's away fact carries `returnAt` (the Guild engine's `projectReturn`), and the place line reads "Party away · back in N min". Without them it's the plain "Party away · floor N".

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

## fh-h1-039 (L-18, S7's asks)
- **`busyOf(kv, now, { guildPort })`** (src/world/engine/busy.ts) implements one place per hero. It returns `{ where: 'guild' | 'expedition', what, backAt?, backInMin? }` per unit id, in S2's PartyFormation shape.
  - A Guild sortie's four are busy until the party is home. The planned return is shown. Once the projected return has passed, the party is home.
  - A trip's traveler is busy until the report.
  - `guildDispatchBlock` and `tripStartBlock` give the reasons. The Guild's `dispatch(..., { busy })` refuses a party with a busy member.
- **`WorldState.visited`** and **`markVisited(world, place)`** back the map's "New" badge. Older saves read with none, and unknown places are dropped on read.
- **The Gate line** after a lost first shift, while the Guild is locked: "Not cleared yet · a clear opens the Guild Hall".

## fh-h1-041 (the lead's rulings)
- **Presence** moves into `da:world:1`: `WorldState.presence { left, welcomed }`, with `markLeft(world, now)`, `markWelcomed(world)`, `welcomeDue(world, now)` and `WELCOME_AFTER_MS` (an hour). These follow S7's rule: after an hour or more away, once per return. S7 migrates from `da:world:presence:1`.
- **A newer build's save is never overwritten** (src/saves/guard.ts):
  - `SAVE_VERSIONS` lists the eight engine keys.
  - `isNewerSave(key, text)` tells a newer save apart.
  - `guardedKV(kv)` skips every write and removal to a key that holds one.
  - `newerSaves(kv)` names those keys, so the mode can open read-only with `NEWER_SAVE_MESSAGE`: "This save is from a newer version of the game. Update to keep playing."
  - `readProfileChecked` and `readExpeditionProfileChecked` return `{ state: null, failure: 'version' }` for a newer save. The old readers still return a fresh profile for older callers, so K1 should wrap the game's store once with `guardedKV`.
- **Cleanse:** `ally_status`, meaning any harmful status (`allyHasStatus` 'any'), plus each status by name. The Balanced preset cleanses any harmful status.

