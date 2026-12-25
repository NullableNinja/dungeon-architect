# 20261225-claude-chatgpt-int-sfx2-001 — sound pack 2 wired behind the Sound setting

- Change ID: 20261225-claude-chatgpt-int-sfx2-001
- Date: 2026-12-25 UTC. Actor: Claude (integration sub-agent). Branch `chatgpt-int`; not pushed.
- Task: queue item 23 (doc 62 §2) after merging #75 (base 6a32b1c; new files only: `src/v04/audio/paperSfx2.ts`, `tests/paper-sfx-2.test.ts` 53 passed, `tools/sfx-audition-2.html`; 21 ids, the queue's "22" counts d20 twice).

## Wiring (as C1 was: through `src/v04/ui/sound.ts`)
- `sound.ts`: `Sfx` includes `PaperSfx2Id`; `play()` applies `SFX2_MIN_GAP_MS` and schedules `playPaperSfx2`, behind the Sound setting and the `onSfx` test hook like C1's cues.
- Town street bed: `setTownAmbience(on)` loops `town_ambience` on its own gain bus at half volume, scheduled up to 1.5 s ahead so the 4 s loop joins; stops with Sound off, while the page is hidden, and when the Town unmounts; comes back when Sound is turned on again on the Town.
- `ui/siteVisit/prizeSound.ts`: the five no-op stubs now play `envelope_flip` (a new pitch seed per flip), `reel_spin`, `reel_stop`, `jackpot` (rarity epic: it plays only for the large prize) and `jam`; `playPrize(id, opts?)` stays call-compatible.
- `ui/town/TownScreen.tsx`: `town_bell` as the player goes into a building; `building_open` (was `stamp`) when a department's building unfolds; the street bed while mounted.
- `ui/AwayGoals.tsx`: the haul tally's count-up (the collect odometer) clicks `odometer_tick` while it rolls (≥ 30 ms apart) and `odometer_land` as it settles.
- `ui/CareerPanel.tsx`: a contract renewal's new star plays `star_pop` (was `rankup`).
- New `tests/paper-sfx-2-wiring.test.ts` (4).

## Not wired yet
- `d20_roll`, `d20_land`, `bullseye`, `walk_step`, `field_report`: their surfaces are in the Site Visit screen (`SiteVisitScreen.tsx`, `VisitSheets.tsx`), which wave 2 is rewriting; left for the lead.
- `review_stamp`, `chest_star`, `takeover_hit`, `milestone`, `overtime_floor`: Package A surfaces (performance reviews, star chest, Hostile Takeover, milestone crates, Overtime) do not exist yet.
- The HUD wallet odometer stays silent (it rolls on every gold change, including autopilot).

## Evidence
- tsc 0; vitest paper-sfx-2-wiring, paper-sfx-2, v1-juice, v1-town: 105 passed. Physical phone listening not done (no device).
