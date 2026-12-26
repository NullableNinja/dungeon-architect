# 20261226-claude-events-004

- Change ID: 20261226-claude-events-004
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, live-events designer
- Task ID and branch: align with LANGUAGE §2 @ 0657917; branch `claude/live-events`
- Base commit / target branch: bcefc4c (20261226-claude-events-003); no PR
- Scope / owned paths: `docs/72_LIVE_EVENTS.md`, `docs/proposals/redesign-v2/events/**`, `tools/sim/proposals/live-events/**`. LANGUAGE.md and kit were re-taken unchanged from `claude/redesign-v2` 0657917 (the orchestrator owns them).
- Status: PROPOSED; no src/ change.

## Work performed
- The orchestrator's glossary at 0657917 reversed two calls from round 3. That message and my bcefc4c crossed. Changes made:
  - Name: back to **Multiplier ×2 / ×5** (not "Rush").
  - **Today's Job** is the one daily event job, delivered in the Memo from the Board. It stays event-scoped.
  - **Red Tape** keeps its live ±1 nudge and pays for the Multiplier. "Re-rolls" is [Tommy].
- Doc 72, the prototypes and the simulator are updated to match.
  - The simulator's re-roll became the ±1 nudge from the shared Red Tape tray.
- Swag Swap costs rise to 10 / 15 / 22 / 32 / 45, so the season album still lands inside the season (week 5 of 7).

## Evidence & reproducible steps
- `npx vitest run --config tools/sim/vitest.config.ts tools/sim/proposals/live-events/liveEvents.sim.ts` → 6 passed:
  - Daily player: event gold is 6.8–9.9% of raid gold at every depth.
  - With Sponsored memos: 10.6–13.0%.
  - Continuous player: 3.3–4.9%.
  - Auto's Multiplier rule reaches 97% of the best threshold.
  - Pushing the frontier beats farming by ×1.06 on the current curve and ×21–190 on the v2 stand-in.
  - Season album: week 5 for the daily player, week 3 continuous, week 14 for two days a week.
- Kit live checks re-run in Chromium on hub (3h, finale), board (3h, drill), track and binder: all pass apart from the advisory word counts.

## Outstanding decisions / defects / handoff
- Tommy: doc 72 §13, plus Red Tape re-rolls vs the nudge (LANGUAGE §2 [Tommy]).

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-events-004 -->`
- Commit message must contain change ID; hash recorded externally.
