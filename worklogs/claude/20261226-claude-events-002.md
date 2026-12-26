# 20261226-claude-events-002

- Change ID: 20261226-claude-events-002
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, live-events designer
- Task ID and branch: live events v2 (merged set + seasons); branch `claude/live-events`
- Base commit / target branch: 203301b (20261226-claude-events-001); no PR
- Scope / owned paths: `docs/72_LIVE_EVENTS.md`, `docs/proposals/redesign-v2/events/**`, `tools/sim/proposals/live-events/**`, this log, one ledger entry
- Status: PROPOSED / ready for Tommy's review. No src/ change.

## Work performed
- Inputs, verified against the primary sources:
  - Orchestrator: `claude/redesign-v2` f53e656, LANGUAGE §2 and §2b, the merged set Tommy approved.
  - Lead: add seasons of 6–8 weeks.
  - Monetization planner: doc 73 at `claude/monetization` 50c2b57, §1.4 and §11.
  - Endless designer: doc 71 §2.3.
- Merged-set changes:
  - The multiplier is paid in Red Tape and named "Multiplier" ("Overtime" is now the Endless farm run). Coffee is removed.
  - Red Tape re-roll hook replaces the nudge.
  - No bones rewards.
  - Track gems are 10 a week.
  - Today's Job is delivered in the Memo from the Board and pays 400 BP + 5 Red Tape.
  - Petty Cash, the Vending Machine and envelopes move into events (§5.4).
  - Special Projects now point at doc 71.
  - Event stickers appear on Endless Overtime floors (taken by doc 71); the Auditor guest was declined.
  - Sponsored memo: +1 Raffle Ticket, 3 a day, on mini-game screens only.
- Seasons (new doc 72 §8):
  - 7 weeks: 4 headlines, 2 theme encores, then a finale week (The All-Hands) ending in the season finale ceremony.
  - Four stock themes.
  - The season pass has 30 tiers (Payroll/Executive Track, Merit; doc 73 owns the economics).
  - A season album of 4 pages × 9 stickers; the controls say "page".
  - A sample Season 1 calendar.
- Simulator:
  - New Sponsored-memo profile.
  - Red Tape re-roll in the model.
  - New prize values (EV 0.099 R).
  - Season album replaces the 81-sticker binder.
  - `weekPlan` now computes seasons.
- Prototypes updated: Red Tape, Multiplier, the new track, the season strip on the hub, Sponsored memo on Shredder and Party Floor, the season album in the Binder.

## Evidence & reproducible steps
- `npx vitest run --config tools/sim/vitest.config.ts tools/sim/proposals/live-events/liveEvents.sim.ts` → 6 passed. Deterministic; output in `results.md`.
  - Event gold share at D5: daily player 7.9% (track done day 5); with Sponsored memos 12.1%; Auto 8.3%; continuous 4.1%; two days a week 7.9%.
  - Event gold share across D1–D40: daily 7.0–8.8%, with Sponsored memos 10.7–13.0%, continuous 3.3–4.9%.
  - Push beats farm: ×1.05 on today's curve, ×21–191 on the v2 stand-in.
  - Auto reaches the best threshold: 12.6 BP per Red Tape vs 2.1 for blind ×2.
  - Season album: done in week 6 (daily), week 2 (continuous), week 19 (two days a week).
  - Season 1 calendar asserted: week 7 = all_hands; week 8 starts Season 2.
- `npx tsc --noEmit -p tools/sim/tsconfig.json` → no errors in live-events files. The 7 pre-existing errors are in `goldfind-equip.pending-test.ts`.
- Prototypes in Chromium at 390×844, all pages and states: no page errors, no broken images.
  - Kit checks pass, except the Binder's image weight (placeholder kit icons; documented) and the advisory word counts.
  - Sponsored memo click exercised.

## Outstanding decisions / defects / handoff
- Tommy: doc 72 §13 D1–D12 (new: D6 season length, D10 where Events lives, D12 gem-bought event rolls).
- Economy (doc 70): the R function and the Red Tape base income and re-roll price. That session's branch is not on origin yet.
- Monetization (doc 73): size Merit against 7 weeks / 30 tiers; confirm event gems of 10/week plus 30 per page.
- Orchestrator: glossary rows (Multiplier, Brownie Points, Raffle Ticket, Swag Bag, Today's Job, Events); a home for Events; Lane 1 chip spec (in the message).
- Not built: Budget Wheel, Vending Machine screen, season finale ceremony (all specified).

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-events-002 -->`
- Commit message must contain change ID; hash recorded externally.
