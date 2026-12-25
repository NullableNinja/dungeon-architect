# 20261225-claude-v1-backlog-003

- Change ID: 20261225-claude-v1-backlog-003
- Date/time (timezone): 2026-12-25 (UTC)
- Actor / role: Claude, engineer (v1.0 backlog team)
- Task ID and branch: docs/43 W7 "Line pools, second pass"; v1-backlog
- Status: built, in review. The new copy is Claude's draft in the house voice (docs/51 §4, doc 55), for the narrative owner.

## What changed
- `src/v04/content/lines.json` gains two new sections. Existing pools are unchanged.
  - `incidents`: 6 fire lines for each of the 10 Workplace Incidents. The first line of each is the engine's own line (`INCIDENT_TEXT.fire`).
  - `storyRetry`: for each of the 12 story parties, 3 intros and 2 mid-boss lines for a retried slot.
- `src/v04/content/staff.json`: the Executive assistant and PR executive (the promotion cameos), Forge worker (smith), Payroll clerk and HR recruiter grow from 3 lines to 11–12 each. The payroll and recruiter fallback lines are now in the list too.
- `src/v04/engine/linePools.ts`:
  - Validates and loads the two sections. A bad list falls back on its own, to the engine line or the authored line.
  - New: `INCIDENT_LINES`, `incidentLine(bag, id, occasion)`, `STORY_RETRY_LINES`, `storyRetryQuotes`, `validateSecondPass`.
  - `partyQuotes(c, info, retry)` gives a story party on retry k its k-th intro and mid line in rotation. Its win and loss lines stay authored.
  - It uses the existing `rotationPick` and `LineBag`, with no engine rng stream.
- `src/v04/engine/dungeon.ts` / `raid.ts`:
  - New optional field `DungeonState.slotLosses`: the losses at the current HQ slot since the last win. A Leave counts. A win, a replay or a division raid clears it.
  - It is written before `incomeDust`, `chords`, `shape` and `franchise`, like `crateRaids`, so a reload gives the same dungeons, key order included.
  - `startRaid` passes it to `partyQuotes`. Old saves load unchanged: the field is absent, which reads as 0.
- `src/v04/ui/BattleView.tsx`: the caption for an incident firing is `incidentLine(SESSION_LINES, id, battle:event)`. It stays the same on re-render and the engine log is unchanged.
- `src/v04/ui/StaffCameo.tsx`: a `staffKey` ending in `#` is a spot whose every visit (mount) is a new occasion. The person is still picked by the spot.
- The call sites switch to the occasion keys `promo-a#` and `promo-b#` (V04App), `smith#` (BlacksmithScreen, both cameos), `payroll#` (CompanyScreen) and `recruiter#` (TavernScreen).

## Evidence
- `tests/v1-line-pools-2.test.ts`, 6 tests:
  - The delivery validates in full.
  - The validator refuses bad lists.
  - The cameo staff have at least 8 lines, all accepted.
  - Each incident's captions are all different across its pool, and stable on re-render.
  - A `promo-a#` spot is all different across 11 visits.
  - A story slot is authored on the first try and says 3 different intros on 3 retries, none of them the authored one. `slotLosses` counts 1, 2, 3 and survives a reload with identical dungeons.
- `tests/content-gate.test.ts` and `tests/v1-line-pools.test.ts` pass: 131 tests with the new file.
- `save-corpus`, `save`, `v05-raid`, `v092-saves-safety`, `v10-battle-controls`, `v10-int`, `v1-special`, `v072-staffing` and `v08-reward` pass: 231 tests. tsc 0.

## Shared files touched
- `V04App.tsx`: 2 keys.
- `BlacksmithScreen.tsx`: 2 keys.
- `CompanyScreen.tsx`: 1 key.
- `TavernScreen.tsx`: 1 key.
- `BattleView.tsx`: the caption plus 3 imports.
- `StaffCameo.tsx`.
- `tests/perf-lazy-screens.test.tsx`: it compares a lazy and an eager Tavern render. The recruiter cameo now says a new line on each mount, so the test strips the quote before comparing. The full run found this.
- `raid.ts`: the settle block and one call.
- `dungeon.ts`: one optional field.

## Left
- Narrative owner's pass over the drafts.
- Class-voiced hero lines (R-089) are doc 55's scope, not this one.
