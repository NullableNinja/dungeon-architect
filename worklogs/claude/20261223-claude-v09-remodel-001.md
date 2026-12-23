# 20261223-claude-v09-remodel-001

- Change ID: 20261223-claude-v09-remodel-001
- Date/time (timezone): 2026-12-23 (America/Chicago)
- Actor / role: Claude, engineer sub-agent (lead developer's delegate)
- Task ID and branch: v0.9 WP-12 Remodel (docs/38); worktree branch on v08-int (base 05df42e)
- Base commit: 05df42e; foundation 6174c58 brought over as f8e086b
- Status: see ledger entry

## Work performed
- Cherry-picked the Franchise Builder foundation (6174c58) onto v08-int (commit f8e086b). Conflicts resolved keeping v0.8: income dust and the interim share (synergy multiplier added), X-11 replay filing on traps, Temp Agency outcome fields, milestone and rollout-pref repair, board legibility in FloorPlan (rings, glyphs, tooltips, burnt campfires) plus the edit prop. The save guard now accepts special rooms and turns one unknown tile into a corridor instead of regenerating a remodelled board. Special rooms got legibility categories and glyphs.
- Engine `src/v04/engine/remodel.ts`: draft edits (`RemodelOp`), `remodelPreview` (gold, permits, synergies gained/lost, income, staff to the break room, stockroom levels, problems, the draft's code), `commitRemodel` (banks the dungeon's supervisor income on the old board, then `withStaffBanking`), designed plans (Standard, Trap Gauntlet, Synergy Suite: free deterministic swaps), `autoRemodel` for the simulator.
- `franchise.ts`: temps follow their room; the stockroom keeps a removed room's or trap's gold/build levels for the next one placed (R2, overrules F7's "levels lost"); repair for the stockroom.
- Rollout: `remodel` feature at the Dungeon 4 clear, right after `room_levels` (renamed "Room levels" on its card so the two do not collide); grandfathered by any franchise record (parked divisions too). docs/35 updated.
- UI: FranchiseEditor reworked as the draft flow (designed plans, permits, plan, selected tile, tray, synergies by tile name, check, layout code copy/apply, sticky footer with Undo and Review, review screen, confirmation with the break-room notice). Home's Remodel chip beside the Staffing plan, disabled during that dungeon's raid. Styles in `src/v04/ui/v09-remodel.css`, every colour from one `:root` block mapped to theme tokens; the editor highlights now beat the legible chit's ring specificity.
- Raids: Auto-path (`bestFork`) and the simulator's `smartFork` score Furnace and Records landings; `SimOptions.remodel`.
- Design calls R1-R6 appended to docs/superpowers/specs/2026-12-23-v08-franchise-builder-design.md.

## Evidence & reproducible steps
- `npx tsc --noEmit`: clean.
- `npx vitest run --maxWorkers=2`: 85 files (83 passed, 2 skipped), 1173 passed, 17 skipped. New tests/v09-remodel.test.tsx: 20 tests (unlock at D4, keep/refund and stockroom, staff safety and banking, raid lock, layout code round trip, simulator on a remodelled board, save round trip). tests/save-corpus.test.ts green.
- `npm run build`: OK.
- Phone smoke: `cd tests/e2e && npm ci && npx playwright test --config local.config.mjs --workers=2 --trace off`: 40 passed (local config, not committed, adds the chromium path and port 4193 because 4173 was taken).
- Screenshots (390x844, 8h golden save): /tmp/claude-0/s/497567161513/scratchpad/v09-remodel/ 00-10 (Home chip 181x44, editor, Trap Gauntlet chosen, plan with highlights, selected tile, review, confirmation, layout code, break-room review). No tap target under 44 px in the editor.
- Pacing probe (simulatePacing 9 h): pace-a D5 7.62 h -> 6.70 h (Remodel after D4), pace-b 7.83 -> 5.91 h; D1-D4 unchanged; 'always' probe pace-b D4 5.27 -> 4.81 h.

## Outstanding decisions / defects / handoff
- Tommy: R2 (stockroom instead of losing levels), the D5 speed-up (12-25%) with a designing player.
- Art: special-room chits, permit emblem, synergy thread FX, Remodel emblem (CSS stand-ins now).
- The guided 3-step first remodel from the brief is not built (the unlock moved to D4; the memo line introduces it).
- No raid-lock screenshot (covered by tests: the Home chip and editor render locked).

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261223-claude-v09-remodel-001 -->`
