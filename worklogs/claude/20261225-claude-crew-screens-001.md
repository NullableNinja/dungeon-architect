# 20261225-claude-crew-screens-001

- Change ID: 20261225-claude-crew-screens-001
- Date/time (timezone): 2026-12-25 (UTC)
- Actor / role: Claude engineer (cloud session, Crew screens), handed over by the lead
- Task ID and branch: Package B prototypes 02 (the Crew roster, "Org Chart") and 03 (the monster file); branch `claude/v1-crew-screens`
- Status: READY FOR REVIEW, pushed to `claude/v1-crew-screens`; version unchanged; no PR

## Starting point
- The branch held an unreviewed snapshot ("WIP crew-screens", 35e332b) and the Package B prototypes (0030e83). The snapshot already
  had the roster model (`crew/model.ts`), the tile, the pop-over menus, the file's four tabs, the one-monster Forge helpers and
  the old-CSS deletions; `tsc` and its 21 tests passed. Kept: all of it. Fixed or added: below.

## Review of the snapshot: what changed
- **File header overflowed** (both phones): the pager, the XP percentage and the pin were clipped at the right edge. Cause: the
  file's grid had an `auto` column that grew to its content. Now `minmax(0, 1fr)`, and the pager and pin moved to their own row
  above the polaroid, as in prototype 03's top bar.
- **Stockroom deltas overflowed** (`+11715` on the 20 h save): compact numbers (`+11.7K`) with a real minus sign; the Forge
  line's power gain too.
- **A short crew left a stripe of paper under the dock** (fresh save): the room is a column that fills the screen, so the
  primary sits in thumb reach whatever the crew size.
- **"Staff every desk · 0 gold"** when every hire is a free voucher: the gold is left out at 0.
- **Staff every desk spent gold in one tap.** Prototype 02 shows the bill first; now a sheet lists who is posted, who is hired
  (vouchers named), the gold, desks filled before → after and what stays open, then one button. Same engine call
  (`staffEveryDesk`).
- **Missing from the old drawer:** the personality, the level cap, the XP numbers and the manual donor pick. The header reads
  "Lv 26 / 175" and names the personality; the Overview has a short service record (grade, level of cap and XP, renewals,
  career, gear worn, loadout); the Merge tab keeps the old "choose who leaves" (the existing `PromotePanel`, keeper fixed) under
  "Keep NAME, choose who leaves". Help links on the Career and Merge tabs.
- **"+1" on a gear slot** when the Forge can level that item now (prototype 03).
- **axe:** the Filter and Sort buttons' aria-labels did not contain their visible text as read ("ShowingAll 30"); the visible
  text plus a hidden suffix is the name now. Stockroom items sat under the sticky Forge dock (target-size, partly obscured);
  the Gear tab's bulk kit now follows the stockroom instead of covering it.
- "Here" chip of the Post sheet: darker teal for contrast.
- The Staffing plan e2e opened Crew's old "Staffing plan" button; it now opens it from Crew actions.
- Handbook "Crew and Gear" copy describes the new layout (functional copy, no canon).

## Matches prototype 02
Header (title, counts, Hire with the free-hire dot, actions menu); Filter sheet (where, role, rarity, something to do; Show N;
Clear all); Sort pop-over (power, level, rarity, type, dungeon, plus name); tiles (rarity frame, level, posting chip, XP bar,
power, copies toward a Merger, to-do stamp, pin); long-press or Select for multi-select with the bar (Post to, Break room, Pin,
Merge); Post-to sheet with desks and meters; Staff every desk as the one primary, with its bill sheet; Crew actions (auto-equip,
review mergers, staffing plan, auto-equip after raids, the handbook page).

## Differs from prototype 02 (and why)
- **Owned bonus card left out:** it is the proposed R8 Headcount Bonus, a new mechanic ("needs Tommy's yes and its own simulator
  study"). No rule changes in this task.
- **Grouped sorts and paging:** Type and Dungeon sorts show group headings (the Org Chart's departments) with whole-group counts;
  60 tiles, then Show more (the 499-monster test). The prototype has 33 monsters and no paging.
- **Pin, not Lock:** the game's existing "Keep my loadout" (auto-equip and auto-merge leave pinned monsters alone). The
  prototype's "no Merger, no dismissal" lock is not a rule the game has.
- **No quick card:** prototype 02 has one in code but taps go straight to the file; so do ours.

## Matches prototype 03
Pager (arrows and swipe) in roster order, pin, polaroid, name, type · role · rarity · career, XP bar, posting chip and Post;
Overview / Gear / Career / Merge tabs with one primary each; the paper doll, the Power plaque and HP/ATK/DEF totals; the
stockroom (best upgrades, or a slot's items with the PWR change, items worn by others marked); Optimise and upgrade through the
bulk kit (×1 / ×10 / Max); the Merge ledger (who stays and becomes what, who leaves, desks left empty, gear to the stockroom,
the voucher, crew power, paperwork) and its confirm sheet; the Post sheet with Swap for full dungeons.

## Differs from prototype 03 (and why)
- **A shell sheet, not a page:** the task asks for the shell Sheet and `useOverlay` (paper.tsx `Drawer`), so the title bar and ×
  replace the "‹ Crew" crumb.
- **No locked Badge / Shoes / Mug slots:** the game has three slots; future slots are not approved.
- **The Forge dock scrolls with the Gear tab** (above).
- **Career tab** is the game's existing career panel (paths, titles, renewal) rather than the prototype's draft four-title strip.
- **History:** saves keep no per-monster event log, and adding one would change saves. The Overview shows a service record
  from what the save has.

## Speed (doc 47 §8)
20 h save, 4× CPU, 390×844, `tests/e2e/perf-taps.mjs`, 5 runs each, same machine back to back:
| | Crew tap → frame | Crew longest task | Defend longest task |
|---|---:|---:|---:|
| base (986fd0e, before the snapshot) | 147 ms | 57 ms | 179 ms |
| this change | 176 ms (162–197) | **70 ms** (61–81) | 182 ms |
Budget: longest task ≤ 130 ms. Met. The first frame draws 16 tiles, the rest a frame later in a transition; the dock's quote
waits a frame; tiles skip layout off screen (`content-visibility`).

## Evidence
- `npx tsc --noEmit` 0.
- `npx vitest run --maxWorkers=3` on the final tree: 151 files passed, 12 skipped; 2,207 passed, 77 skipped, 0 failed (twice:
  before and after the last fixes).
- `tests/pkgB-crew.test.tsx` 31 tests (10 new: role/rarity/to-do filters combined and toggled off; empty state and Clear;
  grouped sort with paging and unrepeated headings; the select bar's Merge reason; Auto-equip and its switch; Staff every desk
  bill then commit = `staffEveryDesk`; Take off = `unequip`; Rename = `renameMonster`; the service record; the manual Merger =
  `promoteAndPlace`).
- `LONG_GUARDS=1 npx vitest run tests/v10-balance.test.ts`: 54 passed (362 s).
- `npm run build` OK. `art-source/*/validate.py`: 16 PASS.
- Phone e2e, every `tests/e2e/*.e2e.mjs`, local config with webServer `npx vite preview --port 4849`, `--retries=1 --trace off`:
  89 passed, 1 skipped (the existing touch-drag skip on the small phone), 0 failed, no retries used. New `crew.e2e.mjs`
  (2 saves × 2 phones): roster, filter sheet, sort menu, grouped roster, actions menu, select mode, staff sheet, each file tab,
  the stockroom and the Post sheet each pass axe (0 serious), no text under 12 px, no control under 44 px, and every
  accessible name contains its visible text.
- Screenshots (DSF 2) at 390×844 and 360×640 of the fresh, 3 h and 20 h saves (roster, filter, sort, grouped, actions, select,
  staff sheet, file Gear / Overview / Career / Merge / stockroom / Post) beside the two prototypes: session scratchpad
  `shots/`. Looked at each; fixes above.

## Shared files touched
`src/v04/engine/bulk.ts` (one-monster Forge helpers: `gearOptionsFor`, `optimiseFor`, the `owner` option; no rule),
`src/v04/ui/V04App.tsx` (CrewScreen props; Crew yields Defend's fill), `src/v04/ui/StaffingPlan.tsx` (controlled `open` for the
actions menu), `src/v04/ui/guide/tours.ts` (two targets), `src/v04/ui/help/handbook.ts`, `src/v04/content/handbook.json`
(Crew copy), old sheets (rules deleted only: `a11y/a11y.css`, `paper.css`, `theme09.css`, `v04.css`, `v05.css`, `v06.css`,
`v072.css`, `system/system.css`), `tests/fixtures/css-baseline.json` (lowered), `tests/e2e/session.mjs` (one selector),
`tests/e2e/staffing-drag.e2e.mjs` (two lines), and small expectation updates in `tests/v061-ui`, `v092-gameplay-ui`,
`v1-a11y`, `v1-polish`. Not touched: results, Projects, the Dungeons tab, RaidView, Lords, the HQ desk, other pop-ups,
`siteVisit/**`.

## Open
- Owned bonus (R8) waits for Tommy.
- Perf: tap → frame is ~30 ms slower than before the snapshot (the tile art); the task bound is met.
- Saves: no save field added; golden saves load (the e2e and vitest corpus).
