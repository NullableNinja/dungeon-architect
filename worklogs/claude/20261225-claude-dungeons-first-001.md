# 20261225-claude-dungeons-first-001

- Change ID: 20261225-claude-dungeons-first-001
- Date/time (timezone): 2026-12-25, UTC
- Actor / role: Claude (front-end engineer sub-agent, cloud session; work moved off the lead's machine)
- Task ID and branch: Package A prototype 03 "Dungeons, board first", with staffing on the board · `claude/v1-dungeons-first`
- Base commit / target branch: merge 288d99d (this branch's WIP snapshot ccb21b4 + prototypes 78d4e49, merged with `origin/claude/v1-next` f272692) · hand-back to the lead
- Scope / owned paths: `src/v04/engine/boardStaff.ts` (new), `src/v04/ui/dungeons/BoardStaff.tsx` (new), `src/v04/ui/system/dungeonsfirst.css` (new, tokens only), `tests/v20-dungeons-first.test.tsx`, `tests/e2e/dungeons-first.e2e.mjs`. Shared: `HomeScreen.tsx`, `board/BoardStage.tsx`, `AwayGoals.tsx`, `bulk/BulkControl.tsx`, `help/Help.tsx`, `tests/v1-polish.test.tsx`.
- Status: implementation commit; full gates follow in `-002`.

## Work performed
- **Reviewed the WIP snapshot** (ccb21b4). Kept: the engine plans (Best team = `unstation` + `staffAll({ only })`; Upgrade posts = steps of `staffAll({ uids })` or a `station` swap; `restorePosts` for Undo), the board staffing layer (reuses `ui/drag/dragLayer.ts` and `ui/drag/staffDrop.ts` verdicts unchanged), the board-first HomeScreen branch for short screens, BoardStage's `postDecor` / `postNote` / `holdPan` props, the Office sheet (Staff / Supervisor / Goals). Sheets are the paper `Drawer`, which already queues through `useOverlay`.
- **Dropped from the WIP:** `tests/e2e/node_modules` (a self-referencing symlink committed by mistake) and `tests/zz-df-spacing.test.ts` (a scratch dump writing to another session's scratchpad).
- **Merged `origin/claude/v1-next`** (lead's request): one conflict in HomeScreen; kept Package A's `DungeonsStrip` on the tall layout and the board-first branch.
- **Fixed / finished:**
  - Package A fits the board-first layout: their `RankTrack` is the header's second line (D · stars and bar · Raid n of m, as the prototype's header), their `ProjectsChip` floats top right on the board (hidden while the break room tray is open, as in prototype 04). Their components are mounted unchanged; only placement CSS.
  - The one-time "Floor plans renovated" note and the orientation offer fold onto the board's bottom edge as pills instead of rows (board share 54% → 61% at 390×844 on the 3 h / 20 h saves).
  - Best team is offered only when it raises the dungeon's PWR (the 20 h frontier showed "±0 · 25 moves", a pure reshuffle).
  - Accessible names now contain the visible text (Best team, Upgrade posts, Break room pill): visible text plus a hidden suffix.
  - The board could not shrink under an older `min-height: 300px` at 360×640, so the tray was cut off; fixed with a more specific system rule.
  - **Far rows of dense boards** (the task's fix): the perspective packs far stops about 35 px apart on screen (20 h save, Basement III), so 44 px tap boxes must overlap there; a tap in an overlap went to whichever box was on top. BoardStage now aims a pointer tap at the stop whose centre is nearest among the boxes under it (`nearestTap`, the drag layer's existing rule). Boxes, art and keyboard focus are unchanged. A first attempt that shrank boxes toward midpoints was measured and dropped: diagonal chains of stops leave no room for 44 px boxes either way.
  - Home only: a boss-room plate whose room is just below the board's edge pins to that edge (as plates already pin to the sides), whole and tappable. On the fresh save that is the mini-boss room the Now chip asks for; axe flagged its clipped 17 px sliver as a serious target-size failure.
- No staffing rule changed: every move is the engine's `station` / `unstation`, PWR is `monsterPower`, fills are `staffAll`. ×10 and Max use the bulk kit's sizes and `BulkControl` (one new optional `onSize` prop).

## Evidence & reproducible steps
- `npx tsc --noEmit`: exit 0.
- `npx vitest run tests/v20-dungeons-first.test.tsx tests/v12-board-stage.test.tsx tests/v19-boardkit.test.tsx tests/v1-polish.test.tsx tests/pkgA-ui.test.tsx`: 5 files, all passed (v20: 11 tests).
- `tests/v1-polish.test.tsx` JUN-12: the two "More toggle" tests now assert the board-first row (Now, Edit, Office) and the Office sheet's tabs; the tall-screen and tour tests are unchanged.
- e2e `dungeons-first.e2e.mjs` (local config: `npx vite preview --port 4847`, Playwright 1.63 from `/opt/node-tools`, `--trace off`, `--repeat-each=2`): 20 passed (phone 390×844 and small 360×640).
- Board share (the `.df-board` height / viewport height, after dismissing pop-ups): 390×844 fresh / 3 h / 20 h 60.9%; 360×640 48.4%. Before (v1-next) at 390×844: fresh 47.9%.
- Tap overlap probe (scratch, 20 h, Basement III, 390×844): 10 overlapping pairs, worst 33% of a box; after the fix the boxes are the same but a tap in an overlap reaches the nearer stop (e2e asserts it on both sizes).

## Outstanding decisions / defects / handoff
- Full gates (whole vitest, LONG_GUARDS balance, build, validators, the full phone e2e, fps / pan probes before and after) are in `-002`.
- Header is 88 px (name row + the 44 px rank-track row) vs the prototype's ~55 px; the 44 px tap rule sets it.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261225-claude-dungeons-first-001 -->`
- Commit message contains the change ID; hash recorded externally.
