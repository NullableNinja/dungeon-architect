# 20261226-claude-redesign-l1-008

- Change ID: 20261226-claude-redesign-l1-008
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (Redesign v2, Lane 1 designer: the core loop)
- Task ID and branch: Redesign v2 Lane 1, the live-events raid-board spec (orchestrator's last item) · `claude/redesign-v2-lane1`
- Base commit / target branch: lane 1 at 3d32094 · hand-back to the orchestrator; no PR
- Scope: docs only: `lane1/raid/index.html`, `lane1/README.md`. No src/.
- Status: ready for review.

## Changes
- New raid state `event` (D2 raid-roll board): dock Auto · Multiplier · Roll · Speed (1fr 1fr 1.6fr 1fr); the Multiplier pop-over Off · Free / ×2 · 1 Red Tape / ×5 · 4 Red Tape, reset to ×1 after each roll; a 6-cell hot-faces strip above the dock and "3 of 6 faces hit" on Roll; round sticker badges (~55% of a tile, 4 px over the edge, 3 = round(26/8)) and the Jackpot chest at tile N/2 on the canvas; the Pending Tray (5 slips) and Streak in the loop's centre under the die; a Multiplier row (Off / Smart / Always ×2) in the Auto sheet. Draft numbers; links to events/board.
- The reserved scene-corner Multiplier chip on non-event states was removed (the spec shows it only during an event).

## Tests
- review.cjs: all lane 1 rooms fails 0, banned 0, errors 0 (raid now 14 states). Screenshot of raid#event checked by eye.
- `python3 scripts/check_ledger.py --staged`.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l1-008 -->`
