# 20261226-claude-events-003

- Change ID: 20261226-claude-events-003
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, live-events designer
- Task ID and branch: orchestrator review round 3 fixes; branch `claude/live-events`
- Base commit / target branch: 39014c8 (20261226-claude-events-002); no PR
- Scope / owned paths: `docs/72_LIVE_EVENTS.md`, `docs/proposals/redesign-v2/events/**`, `tools/sim/proposals/live-events/**`. The kit, LANGUAGE.md and ROOMS.md were re-taken unchanged from `claude/redesign-v2` 9733596, as the orchestrator asked; that session owns them.
- Status: PROPOSED; no src/ change.

## Work performed
- Glossary (LANGUAGE §2 @ 9733596): the roll multiplier is now **Rush ×2 / ×5** everywhere (doc, prototypes, simulator labels and types).
- Copy fixes:
  - The Sponsored memo reads "Sponsored memo · +1 roll / Optional · N of 3 left today".
  - One exclamation mark removed (doc 51 V7).
  - The backlog "Coffee Run" is renamed the Mail Run.
- Events as a place [Tommy]: Today's Job became the event-scoped **event job**.
  - It only exists while an event runs and pays only into the event.
  - It never duplicates the Memo's daily goals, and shows as one Memo entry while an event runs.
  - Doc 72 D10 and the hub's ROOM.notes.tommy now say: Events is its own Town place. The earlier Notice Board / Briefing replacement is withdrawn unless Tommy wants it.
- Kit titlebar pattern: the track uses `.ds-body-host.k-titled` (kit.css §23), and the spacer is dropped.
- Fails:
  - The hub finale already had one tomato after 39014c8 (the Defend tab goes compact).
  - Binder placeholder stickers switched to the lightest kit icons; its first view now fits the 350 KB image budget.

## Evidence & reproducible steps
- Simulator: `npx vitest run --config tools/sim/vitest.config.ts tools/sim/proposals/live-events/liveEvents.sim.ts` → 6 passed, numbers unchanged (labels only).
- Kit live checks in Chromium at 390×844, on the new kit: every prototype and state passes, apart from the advisory word counts.
  - Pages and states: hub ×5, board ×5, track ×3, shredder ×3, scratch ×2, festival ×2, binder ×4.
  - No broken images or page errors.

## Outstanding decisions / defects / handoff
- Tommy: doc 72 §13; D10 is the Events place.
- Economy designer: the R function. Not built: Budget Wheel, Vending Machine screen, season finale ceremony.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-events-003 -->`
- Commit message must contain change ID; hash recorded externally.
