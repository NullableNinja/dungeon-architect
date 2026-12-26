# 20261226-claude-final-qa-008

- Change ID: 20261226-claude-final-qa-008
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (QA lead; the lead asked for the open Mediums fixed before the cut)
- Task ID and branch: REX29-02 · `claude/v1-final-qa`
- Base commit / target branch: 46c83f2 · hand-back to the lead
- Scope: new `src/v04/ui/shell/tapShield.ts`; `src/v04/ui/shell/overlay.ts` (one call in `release`); test `tests/v029-tap-shield.test.tsx`.
- Status: ready for review.

## Cause
A triple tap on the Hostile Takeover's "File the report" (20h, 390×844, at 195,702) filed and closed the overlay on tap 1. Tap 2 landed on the goal underneath ("Seat a Director", which opens the Office drawer), and tap 3 landed on the drawer's Division tab, which switches division with no confirmation (Rex, `tests/audit-probes/v029-pw/takeover-div.cjs`).

## Fix
This is generic, in the overlay queue, as the lead asked:
- `tapShield.ts` records the last pointer click in a window capture listener.
- When a shown pop-up or takeover is released (`overlays.release`) within 300 ms of a click, further pointer clicks within 32 px of that spot are swallowed. The window is 400 ms, extended while the train goes on.
- Not shielded: keyboard, switch access and synthetic clicks (`detail === 0`), and a tap anywhere else. Sheets (the player's own drawers) don't arm it.
- No rule change.

## Evidence
- New `tests/v029-tap-shield.test.tsx`: failed before (`['195,1', '195,1']` reached the control under the closed takeover); passes after. It also checks that a tap elsewhere, a keyboard click and a later tap all pass.
- Full vitest: everything passes except the REX29-03 test file, which is committed with its fix in `-009`.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-final-qa-008 -->`
