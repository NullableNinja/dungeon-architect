# 20261225-claude-remodel-drag-002

- Change ID: 20261225-claude-remodel-drag-002
- Date/time (timezone): 2026-12-25 (UTC)
- Actor / role: Claude sub-agent, front-end and game engineer (drag-and-drop Remodel follow-ups for the v0.14 shell)
- Task ID and branch: the merge follow-ups listed in 20261225-claude-remodel-drag-001, on local `v1-int` at cdfeed6
  (v0.15.0 candidate: the v0.14 shell, Competitor Analysis wave 1, this Remodel); worktree reset to 36687a6, then moved
  onto cdfeed6 (only tests/e2e/town.e2e.mjs, tabs.e2e.mjs, the ledger and a work log differ)
- Status: built and tested; one commit; not pushed

## What failed on the merge
`tests/e2e/remodel-drag.e2e.mjs` timed out tapping `.v1p-desk-toggle[aria-expanded="false"]` on both projects. The
selector was not the problem: the v0.14 app opens on the Town, so the spec's ‹ › taps never reached the Dungeons room,
and on the first visit to Dungeons the shell opens an "Appoint a Supervisor" explainer sheet over the desk.

## What I did
- **e2e path:** `openEditor` now goes the player's way: dismiss the away sheet, close explainer cards, the bar's
  Dungeons item (`selectRoom`), close the late "Appoint a Supervisor" card (it opens a beat after the room change), ‹ ›
  to the dungeon, then the desk's Remodel chip (opening the folded desk only when the chip is hidden).
- **Overlay queue:** the "Plans and codes" sheet is a player `sheet` and the Discard question a player `popup` in
  `useOverlay` (src/v04/ui/shell/overlay.ts). Back/Escape register only while each is shown; `aria-expanded`, the
  focus move and `hidden` follow the shown state. Two new unit tests: the sheet takes and gives back its turn; the
  Discard popup waits behind another surface and shows when it is released.
- **drag.css with the system tokens:** looked at the editor on the v0.14 tree at 390×844 and 360×640 (ring, run, lanes;
  idle, mid-drag legal and refused, sell, tap-carry, Fit all, the Plans sheet). Lit states, the badge, ghost, tray and
  footer read right on the real tokens. Fixed two layout bugs the screenshots showed in the sheet: the designed-plan
  row widened the sheet's grid column (text and Done ran off screen), and the footer (z-index 61 from
  v09-remodel.css) drew over the sheet's bottom. Only ui/drag/drag.css changed; no older sheet.

## Evidence
See the ledger entry. Screenshots: `/tmp/claude-0/s/497567161513/scratchpad/remodel-drag/v14/`.

## Handoff
- Revision: this commit (based on cdfeed6). Not pushed.
- Still open from -001: a real-phone frame check, lead decision 3, Review thumbnails, staffing drag (prototype 04),
  carrying a stance with a moved room. The editor itself is mounted by HomeScreen outside the overlay queue, so a
  game-opened surface can still show over it (the shell team's call).
