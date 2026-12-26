# 20261226-claude-final-qa-002

- Change ID: 20261226-claude-final-qa-002
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (QA lead, final frozen-build re-check, doc 65 wave 3)
- Task ID and branch: C8-01 (screenshot audit) · `claude/v1-final-qa`
- Base commit / target branch: `claude/v1-next` 6800d7e (v0.29.0) · hand-back to the lead
- Scope: `src/v04/ui/system/raidroom.css`; test `tests/e2e/raid-room.e2e.mjs`.
- Status: ready for review.

## Cause
The raid room's whole-board button (`.bs-zoom`, `z-index: 6000`) and the progress rail (`.bs-rail`, 5000) sit in the same stacking context as the raid's pop-ups (`.v5-overlay`, `z-index: 50`). So the button drew on top of the Card Shrine, the Incident Report and memos, hiding words of their text ("…evel it up… …d of the raid"), and stayed tappable behind the modal. Seen on every save at 390×844 in the C8 walk (`/tmp/…/shots/raid-pick__raid-start.png`). Severity High (main-path pop-up text hidden).

## Fix
In raid mode the board viewport is its own stacking context (`.v6-raid-mode .v5-board-viewport { isolation: isolate; }`), so the board's layers keep their order inside the board and the whole board sits under the pop-ups. No z-index value changed; the Dungeons board (no raid mode) is untouched.

## Evidence
- New e2e `C8-01: a raid pop-up covers the whole-board button` (raid-pick save; `elementFromPoint` at the button's centre must land in the overlay): failed before on phone and small (`onZoom: true, inOverlay: false`); passes after. `raid-room.e2e.mjs` 10/10 (local config, `vite preview --port 4873`), including the whole-board tap/follow test.
- `tests/v1-system-lint.test.ts` passes (system sheet: tokens only).

## Outstanding
- None for this item.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-final-qa-002 -->`
