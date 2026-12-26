# 20261226-claude-endless-001

- Change ID: 20261226-claude-endless-001
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, game designer for the Endless Dungeon and PvP (sent by the lead developer)
- Task ID and branch: Endless Dungeon + PvP design and prototype → `claude/endless-pvp`
- Base commit / target branch: 7e901f9 (v0.30.0) / `claude/endless-pvp`; no PR
- Scope / owned paths: `docs/71_ENDLESS_AND_PVP.md`, `docs/proposals/redesign-v2/endless/**`; the Redesign v2 kit, LANGUAGE.md and ROOMS.md copied unchanged from `origin/claude/redesign-v2` (tip 68194f5) at the orchestrator's request; PROJECT_LEDGER.md; this log
- Status: proposal; design and prototype done; awaiting Tommy's decisions (doc 71 §7)

## Work performed
- Read AGENTS.md, CLAUDE.md and the ledger. Read `projects.ts` (Overtime, Hostile Takeover), `board.ts`, `dungeon.ts` (DEPTH_SHAPES), `franchise.ts`, `remodel.ts`, `kitArt.ts`, `nemesis.ts`, `siteVisit.ts`, and docs 50, 54 and 58.
- Wrote `endless/data/extract.ts`. It reads the golden saves through the v0.30.0 engine (no rule changed) and writes `endless/data.js`:
  - per save: gold, souls, rank, deepest clear, the frontier's tiles, and the top 24 crew with power and post;
  - a real Overtime shift played floor by floor on the 20 h and 40 h saves;
  - all 72 board geometries (8 shapes × the 9 even sizes 24–40), with their `checkLayout` results.
- Designed the Endless Dungeon (doc 71):
  - the farm, which is Overtime moved in and walking your board, paying gold;
  - 50 boards × 10 layouts;
  - the crew lock with an 8 h notice;
  - async PvP with band-normalized parties and server re-simulation;
  - the brake that keeps farming below the frontier;
  - the merge and cut table;
  - a three-option backend comparison, a phased plan, and Tommy's decisions.
- Adapted the design mid-way to Tommy's merge map (LANGUAGE §2b):
  - bones fold into gold;
  - the Nemesis and the Competitor Analysis rivals fold in;
  - Postal and Kitchen become boards.
  
  Also adapted it to the monetization planner's rule T1: gems never buy PvP power, and matching is by power bracket.
- Built six kit rooms: home (the entry screen), entrance (the card words for Lane 1), boards, builder, overtime and pvp.
- Coordination:
  - Lane 5 agreed to drop any endless or Overtime-evolution prototype.
  - The orchestrator confirmed I own Overtime's evolution, with `endless/index.html` as the entry.
  - The economy designer was briefed. doc 70 was not on origin, so the pay figures are draft numbers on today's curve.
- A process slip: I first merged all of `origin/claude/redesign-v2` locally. Before committing I undid it (a mixed reset to 7e901f9, then the ledger restored) and took only kit/, LANGUAGE.md and ROOMS.md, as the orchestrator asked. Nothing was pushed in between.

## Evidence & reproducible steps
- `npx vitest run --config docs/proposals/redesign-v2/endless/data/vitest.config.ts`: 1 passed. It writes `data.js`, and all 72 layouts report 0 problems.
- Key numbers (golden saves):
  - **Idle monsters:** 11 at 3 h, 9 at 8 h, 0 at 20 h and 46 at 40 h.
  - **Real 20 h Overtime run** (D13): held 11 floors, lost floor 12 at the final room. It banked 242 souls, 1,914 bones, 1 crate and 0 gold.
  - **Real 40 h Overtime run** (D28): lost floor 1.
- Playwright screenshots at 390×844 of every room and state, taken with the kit's live checks:
  - C1, C5, the HUD, C9, the targets and text size, DOM and image weight all pass;
  - the word count is over budget ("check") on several rooms;
  - the builder's tile circles carry data-hit (they are SVG dots).
- No shipping code, save rule or package.json changed; `src/` untouched; no tests in `tests/` changed.

## Risks / open
- doc 70 (the economy curve) is not on origin. The §2.3 pay numbers and the §2.6 thresholds need its table.
- PvP needs a backend, accounts and stored player data. That is Tommy's decision (§6.6).
- Edited local saves can reach "max legal for the band" until cloud saves exist (§6.3, point 5).
- Lane 1 owns the Dungeons tab card. The orchestrator relays the proposed words.

## Handoff
- Branch `claude/endless-pvp`. Open `docs/proposals/redesign-v2/endless/index.html` as a file.
