# 20261226-claude-endless-009

- Change ID: 20261226-claude-endless-009
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, game designer for the Endless Dungeon and PvP
- Task ID and branch: Redesign v2 skin round, the live-diorama rule, and doc 70 fold-in → `claude/endless-pvp`
- Base commit / target branch: 1f05d70 / `claude/endless-pvp`
- Scope / owned paths: `docs/proposals/redesign-v2/endless/**` (new `live/` captures and `tools/capture-boards.cjs`); doc 71 (header, §2.3, §6.3, risks); kit/, reference/ and LANGUAGE.md re-taken unchanged from `origin/claude/redesign-v2` @ ba8aa78; PROJECT_LEDGER.md; this log
- Status: done (proposal)

## Work performed
- **Tommy's rule (LANGUAGE §4): the board is the live diorama, unchanged.**
  - Built the game (`npm run build`, `vite preview` on :4173; build output is not committed).
  - Wrote `endless/tools/capture-boards.cjs`. Using the same seeding as kit/tools/snap.cjs, it opens Defend, taps through the champion card and the Incident Report, and screenshots the Board Stage frame.
  - Captured the 20 h, 40 h and 8 h saves in the Whole board view and the follow view: 5 WebP files of 31–52 KB.
  - The diorama now backs the Endless home preview, the Overtime walk and paid screen, the PvP raid and the opponent previews, with chrome on top (floor badge, party, a lap or step bar, the fork card).
  - The builder's Remodel plan (the allowed exception) and the board picker's catalogue thumbnails stay schematic; this is noted in the room and in doc 71.
- **Home:** "Clock in" now sits in the footbar as the room's one deep-red primary; the Ready state keeps K.ready.
- **Doc 70 (economy) fold-in:**
  - Floor gold = 10% of P(k) × (1 + 4%(f−1)) on doc 70's magnitude ladder. No gems; bones fold into gold.
  - The guards pass by construction under ×1,000 a dungeon.
  - Snapshot validation cites doc 70's per-dungeon level cap, grade unlocks and rank cap, with grandfathered marks for old saves.
- The `v022-raid-lord` capture failed: that save already holds a raid in progress. It was dropped, and the 40 h board stands in as the PvP opponent.

## Evidence & reproducible steps
- `node docs/proposals/redesign-v2/kit/tools/review.cjs`: all six endless rooms report fails 0, banned 0, errors 0 (review.json and review.md not committed).
- Playwright 390×844 screenshots of the home, the Overtime walk and the PvP raid show the live diorama with one deep-red primary.
- Capture: `npm run build && npx vite preview --port 4173 &`, then `node docs/proposals/redesign-v2/endless/tools/capture-boards.cjs 20h out.webp whole`.

## Risks / open
- The captures show the campaign dungeon's board, standing in for the Endless board, which the build would draw with the same Board Stage.
- The prototype's gold stays on today's curve (the golden saves) until doc 70's ladder lands in the engine.
