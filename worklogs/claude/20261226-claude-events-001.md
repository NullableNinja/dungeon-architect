# 20261226-claude-events-001

- Change ID: 20261226-claude-events-001
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, live-events designer (sent by the lead developer; Tommy is creative director)
- Task ID and branch: live events design + prototype phase; branch `claude/live-events`
- Base commit / target branch: `origin/claude/redesign-v2` 6ada89b (itself on 7e901f9, v0.30.0) so the prototypes can use the shared kit; no PR (as instructed)
- Scope / owned paths: `docs/72_LIVE_EVENTS.md`, `docs/proposals/redesign-v2/events/**`, `tools/sim/proposals/live-events/**`, this log, one ledger entry. No `src/`, no package.json, no gh-pages.
- Status: PROPOSED / ready for Tommy's review. Design and prototypes only; nothing in the shipping game changes.

## Work performed
- Read AGENTS.md, CLAUDE.md, the ledger, doc 51 (tone and Priya's ethics rules), the Redesign v2 LANGUAGE.md and kit. A read-only sub-agent mapped the raid engine (board sizes, d6, alarms, Red Tape as a ±1 nudge, autopilot, cosmetic Bullseye/So close), currencies, Petty Cash, PC1/PC2, Board Meetings, Market Research, Daily Briefing, Special Projects, the active streak, the Agent Album, sound pack 2 and the gold formulas, with file:line citations (summarised in doc 72 §2).
- Designed (doc 72): board hooks during events on the frontier board only (event stickers, Jackpot corner, hot faces, Overtime ×2/×5 paid in Coffee, Pending Tray for near misses, Productivity streak, Red Tape onto stickers, Bullseye ×5), autopilot Smart Overtime; four headline events (Shred Week / The Shredder peg-drop, The Office Party / The Party Floor festival board, Performance Review Season / the Auditor chase + scratch cards, Budget Season / the Budget Wheel) and two flashes (Fire Drill 1 h, Casual Friday 48 h, both with Rain Checks); one shared currency set (BP score, Coffee, Raffle Tickets, Swag Bags); the shared no-blank prize table; the Swag Binder album (81 stickers, Swap Points, editions); Today's Job + Timesheet; the replacement table (Briefing replaced, MR dailies and Board Meetings absorbed, Special Projects and the active streak retired, Petty Cash kept); offline calendar; tech notes; art/sound list; 32-unit build estimate; 11 decisions for Tommy.
- Simulator `tools/sim/proposals/live-events/` (liveEvents.ts model, liveEvents.sim.ts with 6 assertion groups, README, committed results.md). Every reward is priced in R (one won frontier raid) read at claim, so shares hold on any curve.
- Seven static prototypes on the kit: hub (+finale, Fire Drill), board (playable rolls, Overtime, Auto, Fire Drill), track, The Shredder (playable peg-drop), Expense Reports (playable scratch), The Party Floor (playable festival), Swag Binder (+ bag ceremony), plus a gallery index.

## Evidence & reproducible steps
- `npx vitest run --config tools/sim/vitest.config.ts tools/sim/proposals/live-events/liveEvents.sim.ts` → 6 passed (≈0.4 s), deterministic; output in `tools/sim/proposals/live-events/results.md`.
  - Auto's fixed Overtime threshold reaches 100% of the best swept threshold; 12.0 BP per Coffee vs 5.3 for blind ×2.
  - 3 × 20 min daily player (D5): 18,305 BP, track done day 5, event gold 12.5% of raid gold, bones 6.0%, souls 9.4%, 165 gems/week; Auto 11.9%; continuous 6.2%; two days a week 11.8% (step 16).
  - Event gold share across D1–D40: 9.6–14.5% daily players, 5.0–6.6% continuous.
  - Push vs farm: ×1.09 gold per raid on today's curve, ×21–150 on the v2 band stand-in; BP 181 vs 10.
  - Swag Binder: daily player finishes in week 5, continuous week 3, two days a week week 14.
- `npx tsc --noEmit -p tools/sim/tsconfig.json` → 7 errors, all in the pre-existing `tools/sim/proposals/goldfind-equip.pending-test.ts` (same 7 with my files stashed); none in live-events files.
- Prototypes: Playwright (pre-installed Chromium) opened every page and state at 390×844 via file://: no page errors, no broken images; the kit's live checks pass everywhere except the Binder's image weight (placeholder kit icons; documented) and the advisory word counts. Interactions exercised: board Overtime ×2 + two rolls, Shredder drop and drop ×5, scratch Reveal all, festival roll.
- Not done: no engine integration, no device test, no Budget Wheel prototype (specified only), no real economy-v2 numbers (doc 70 not pushed yet; the v2 curve in the sim is a labelled stand-in).

## Outstanding decisions / defects / handoff
- Tommy: decisions D1–D11 in doc 72 §12 (hooks, shared currency, retiring Special Projects, hand bonus, active streak, Agent Album, 15% band, names, calendar, Notice Board → Events, gate).
- Economy designer: supply the R function (frontier win gold) and the band numbers; re-run the sim with them.
- Endless designer: optional hooks (stickers in Endless runs, the Auditor as a guest, the Overtime climb as an Endless mode).
- Orchestrator: glossary rows (Events, Brownie Points, Coffee, Raffle Ticket, Swag Bag, Overtime as the multiplier) and the Notice Board rename.
- Art: doc 72 §10 list for a ChatGPT request.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-events-001 -->`
- Commit message must contain change ID; hash recorded externally (do not put a self-referential hash inside same commit).
