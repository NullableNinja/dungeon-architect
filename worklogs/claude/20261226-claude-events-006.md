# 20261226-claude-events-006

- Change ID: 20261226-claude-events-006
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, live-events designer
- Task ID and branch: event board on the live diorama; economy v2 ladder in the simulator; branch `claude/live-events`
- Base commit / target branch: ffcd4ab (20261226-claude-events-005); no PR
- Scope / owned paths: `docs/proposals/redesign-v2/events/board/**`, `docs/72_LIVE_EVENTS.md`, `tools/sim/proposals/live-events/**`
- Status: PROPOSED; no src/ change.

## Work performed
- Tommy's rule (LANGUAGE §4 @ 00861d4, relayed by the orchestrator): the board is the live Board Stage diorama, unchanged.
  - Built v0.30.0 locally: `npx vite build`, then `npx vite preview --port 4173`.
  - Loaded the `raid-roll` golden save (Dungeon 2), collected the away sheet, opened the raid and tapped "Whole board".
  - Hid the reach numbers, rings, tags and the party token, then captured the stage as `events/board/diorama-d2.webp` (740×1030 px, 55 KB). Slab centres came from the DOM.
  - `events/board/capture.cjs` reproduces the capture.
- events/board now draws the diorama and overlays only the event layer: stickers, Jackpot chest, pawn, die card with tray and streak, hot faces, Multiplier chip.
  - Hops follow the 20 outer-loop tiles; the 6 inner fork tiles are left out of the prototype.
  - States: Shred Week, Auto, Fire Drill.
- Economy designer's answer (doc 70): `frontierWinGold = P(frontier) × (1 + 0.08(raid − 1)) × gold find`. P is D1 150, then ×100 to D3, ×1,000 for D4–D13, ×100 to D26, ×10 to D52, ×1.42 after.
  - The simulator's `CURVES.v2` now uses it (`econV2P`).
  - Doc 72 §7 and §10 are updated.
  - D7 notes the economy designer's preference for a 10% band.

## Evidence & reproducible steps
- Simulator: `npx vitest run --config tools/sim/vitest.config.ts tools/sim/proposals/live-events/liveEvents.sim.ts` → 6 passed. Shares unchanged.
  - Casual week on v2: 897 gold at D1, 8.52M at D3, 7.1e36 at D13.
  - Push ÷ farm on v2: ×58 at D2–D3, ×190 for D5–D13, ×7.25 at D40.
- `node docs/proposals/redesign-v2/kit/tools/review.cjs`: all 7 events rooms report fails 0, banned 0, errors 0 (board 3 states). The orchestrator's review.json/.md output was deleted, not committed.
- Playwright click test: board Roll moves the pawn on the diorama; no page errors.

## Outstanding decisions / defects / handoff
- Tommy: doc 72 §13 (D7 15% vs 10%).
- If Lane 1 publishes its own capture, swap `diorama-d2.webp` for it so the two match exactly.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-events-006 -->`
- Commit message must contain change ID; hash recorded externally.
