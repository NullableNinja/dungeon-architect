# 20261225-claude-dungeons-first-002

- Change ID: 20261225-claude-dungeons-first-002
- Date/time (timezone): 2026-12-25, UTC
- Actor / role: Claude (front-end engineer sub-agent, cloud session)
- Task ID and branch: Package A prototype 03, gates and fixes · `claude/v1-dungeons-first`
- Base commit / target branch: 0d672ea (`-001`) · hand-back to the lead
- Scope: `board/BoardStage.tsx` (plate lift narrowed), `dungeons/BoardStaff.tsx` (unused prop removed), `system/dungeonsfirst.css` (faces on their own layer), `docs/proposals/prototypes/pkg-A/shots/build/` (two comparison sheets).
- Status: ready for review.

## Work performed
- **Speed:** the 20 h pan probe was ~10% slower than v1-next. A build with the guards' faces switched off recovered it (median 47.5 vs 42 fps), so the cost was the face portraits resampling each frame as the tap boxes move. Each face (and each boss plate's face row) now has its own compositor layer (`will-change: transform`); afterwards the pan probe is even with the old build (below).
- **Plates:** `-001`'s plate pin piled two plates up on the 360×640 board with the tray open. Now only a plate that the bottom edge would cut lifts above it; a plate wholly below the edge stays off-screen as before.
- Removed the WIP's unused `onDone` prop from `useBoardStaff`.
- Comparison sheets (prototype shot first, then this build's fresh / 3 h / 20 h at 390×844 and 360×640, DSF 2): `docs/proposals/prototypes/pkg-A/shots/build/03-dungeons-build.webp`, `04-staffing-build.webp`. Looked at each and fixed what showed: Best team's "±0 · 25 moves" reshuffle, the tray cut off at 360×640, the clipped mini-boss plate, the plate pile-up, the rank name truncating to "Bran…" (the header line now shows the stars and bar, as the prototype does).

## Evidence & reproducible steps (on 0d672ea plus this change unless stated)
- `npx tsc --noEmit`: exit 0.
- `npx vitest run --maxWorkers=2` (on 0d672ea): 164 files passed, 13 skipped; 2384 tests passed, 78 skipped, 0 failed. After this change: v20, v12-board-stage, v19-boardkit, v1-system-lint, v1-polish, v19-staffing-drag rerun, all passed.
- `LONG_GUARDS=1 npx vitest run tests/v10-balance.test.ts`: 54/54 (372 s).
- `npm run build`: OK.
- All 16 `art-source/*/validate.py`: PASS.
- Full phone e2e (Playwright 1.63 from `/opt/node-tools` via a local config: `npx vite preview --port 4847` webServer, `--retries=1 --trace off`, 2 workers), on 0d672ea + the `onDone` cleanup: **117 passed, 1 skipped, 0 failed, 0 flaky** (8.0 min). After this change: `dungeons-first`, `raid-room`, `staffing-drag`: 22 passed.
- New e2e `tests/e2e/dungeons-first.e2e.mjs` (both sizes): board share > 55% (phone) / 45% (small) on fresh, 3 h, 20 h with sizes and axe; drag to an open post + Undo; tap-tap mid-carry axe and sizes; Upgrade posts ×10 commit + Undo, then Best team; the far-row overlap tap.
- Board share (390×844 / 360×640): 60.9% / 48.4% on fresh, 3 h and 20 h; with the tray open 50–53% / 36–38%. Before (v1-next, 390×844, fresh): 47.9%.
- **Frame times** (no GPU, 4× CPU throttle, 390×844 DPR 2, `NOLEAN=1`, before = v1-next f272692 built in a worktree; host idle, load < 1):
  - `board-pan-probe.mjs`, final interleaved rounds, frames in 5 s: 20 h after 227 / 232 / 237 / 236 vs before 217 / 239 / 220 / 237; 3 h after 45 / 49 / 48 / 44 fps vs before 47 / 51 / 42 / 45.
  - `board-fps-probe.mjs` (raid, diorama): 20 h 58 fps after vs 57 before (hop 60 / 60); 3 h 58 vs 58 (hop 53 / 55).
- Saves: no save code touched; `tests/fixtures/saves` load in the unit and e2e runs above.

## Outstanding decisions / defects / handoff
- The header is 88 px (name row + the 44 px rank-track row) against the prototype's ~55 px; the 44 px tap rule sets it.
- At 360×640 with the tray open the board keeps 36–38% of the screen.
- Plates can still overlap each other inside the board, as they did before this work.
- A real-phone frame check remains open (doc 53 §5.5).

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261225-claude-dungeons-first-002 -->`
