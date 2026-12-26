# 20261226-claude-events-005

- Change ID: 20261226-claude-events-005
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, live-events designer
- Task ID and branch: re-skin the event prototypes to Tommy's mock-ups; branch `claude/live-events`
- Base commit / target branch: ded8d4c (20261226-claude-events-004); no PR
- Scope / owned paths: `docs/proposals/redesign-v2/events/**`, two lines in `docs/72_LIVE_EVENTS.md`. Kit, `reference/` and LANGUAGE.md were re-taken unchanged from `claude/redesign-v2` 2d79bd7, as the orchestrator asked; that session owns them.
- Status: PROPOSED; no src/ change.

## Work performed
- The new kit's §25 skin restyles everything automatically: paper panel, HUD pills, display titles, a deep-red primary, and a dark bar where Defend is a tab.
- Hub, track and binder are rebuilt in the mock-up family (LANGUAGE §6b):
  - "‹ Town · Events" title bar on `k-titled`.
  - Paper tabs: This week, Track, Album.
  - A tool row with an outlined tool (Season pass, Rules, Swap).
  - The headline shown as a place card.
  - Gold-framed tiles for track steps and album stickers.
  - The riveted detail panel for the selected step.
  - A footer with a count and ONE deep-red primary (play the mini-game, Claim all or Defend, open Swag Bags).
- Ceremonies keep one deep-red Collect; the footer primary turns outline behind them.
- Board screens (raid board, Shredder, scratch, Party Floor) take the skin as-is. Removed my back-pill colour override, which made the new cream pill unreadable.

## Evidence & reproducible steps
- `node docs/proposals/redesign-v2/kit/tools/review.cjs` (pre-installed Playwright): all 7 events rooms report fails 0, banned words 0, errors 0. That covers binder 4 states, board 5, festival 2, hub 5, scratch 2, shredder 3 and track 3.
  - Advisory only: word counts, and three "C7 check" rows.
  - The generated review.json/.md belong to the orchestrator and were deleted, not committed.
- Screenshots at 390×844 were reviewed by eye: hub, track, binder, shredder, board, festival.
- Simulator unchanged: 6 passed.

## Outstanding decisions / defects / handoff
- Binder placeholder icons carry their own padding, so stickers look small; the real atlas fixes it.
- Art edge question (no white die-cut edge in the mock-ups) is the orchestrator's [Tommy] item.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-events-005 -->`
- Commit message must contain change ID; hash recorded externally.
