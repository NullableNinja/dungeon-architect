# 20261225-claude-v1-backlog-005

- Change ID: 20261225-claude-v1-backlog-005
- Date/time (timezone): 2026-12-25 (UTC)
- Actor / role: Claude, engineer (v1.0 backlog team)
- Task ID and branch: deferred small fixes from the ledger (20261225-claude-remodel-drag-001 and 20261225-claude-staffdrag-001 open items); v1-backlog
- Status: built, in review

## What changed
1. **A trap changing kind keeps its permit** (lead decision 3 of the Remodel proposal).
   - `franchise.ts` `retrapTile(c, n, slot, trap)` changes only the trap type. The tile keeps `paid` (its permits and gold, so a standard trap stays free), its fit-out and its level. The usual `edit` checks still apply: the raid lock, the layout, the caps and the fire code.
   - `remodel.ts`: a new `retrap` op. `dropOps` maps a tray trap dropped on a trap of another kind to it; a trap dropped on anything else is still a remove and a buy.
   - The tap editor and the drag editor share `dropOps`, so both get it.
2. **Remodel Review thumbnails** (`FranchiseEditor.tsx`).
   - `PlanThumb` draws the floor plan as inline SVG on the board's own route (`layoutOf`): one dot per slot, coloured by tile kind, with a gold ring on the slots the draft changes.
   - `ReviewPanel` takes an optional `draft` and opens with a "Floor plan" card: Before and After, each with an accessible summary (slots, traps, minion rooms, changed).
   - No stylesheet changed: all styles are inline, and the captions are 12 px.
3. **Arrange posts: Undo recalls a temp** (`ui/drag/staffDrop.ts` `undoStaff`, `StaffingBoard.tsx`).
   - Undo now records each touched post's temps, as well as its guards.
   - Undoing a drop that sent a temp home re-stations the guards and puts the temps back. Hiring a temp is free; the count is bounded by the desks left free, then `fitTemps`.

## Evidence
- `tests/v1-backlog-fixes.test.tsx` (5 tests):
  - A standard trap's kind change costs 0 permits and 0 gold and keeps level 4.
  - A bought trap keeps `paid`.
  - Refusals: not a trap, the same kind, an unknown trap. A vault dropped on a trap is still a remove and a buy.
  - Review shows 2 thumbnails with their summaries and 4 rings (2 changed slots × 2), and none without `draft`.
  - On the 8 h save, a drop onto a temp's desk sends the temp home and Undo brings it back.
- Passing alongside: `v19-staffing-drag`, `v091-polish` (ReviewPanel), `v13-remodel-drag`, `v13-remodel-drag-ui` and `v09-remodel`, 74/74. tsc 0.

## Shared files touched
- `engine/franchise.ts`: one function added.
- `engine/remodel.ts`: the op, the case and the `dropOps` branch.
- `ui/FranchiseEditor.tsx`: `PlanThumb`, a Review card, one prop.
- `ui/drag/staffDrop.ts`: `undoStaff` added.
- `ui/drag/StaffingBoard.tsx`: two lines.

## Left
- A real-phone look at the thumbnails.
