# 20261225-claude-board-build-001

- Change ID: 20261225-claude-board-build-001
- Date/time (timezone): 2026-12-25 (UTC)
- Actor / role: Claude sub-agent, principal game engineer (board redesign build: P2 engine, P1 renderer)
- Task ID and branch: doc 53 §6.1 P1 + P2 under Tommy's decisions (§7.1); worktree branch reset to
  `origin/claude/focused-ptolemy-0g8hln` at 0859016 (v0.11.1 + docs 51–53)
- Status: built and tested; one commit on the worktree branch; not pushed; version not bumped

## Scope
Tommy's §7.1 decisions bind the build: A (diorama) for loop-family shapes and B (following road) for run-family
shapes; shapes by depth (§4.2) plus a player-driven "Renovate the floor plan"; existing dungeons reshaped on update
except D1, Remodel spend refunded with a note; the final boss at the end of the road on runs, the alarm on loops; a
Classic setting. Out of scope and left alone: the raid HUD and the Big Call (Package A), the app shell (Package D),
biome kits (ChatGPT, §8).

## What I did
- **Engine, test-first** (`tests/v12-board-shapes.test.ts`, 21 tests):
  - `board.ts`: `SHAPE_IDS`, `SHAPE_FAMILY`, `topologyOf`, eight generators, `checkLayout`, `branchLabel`,
    `isBranchStart`, `trapRunsOn`, `roomSpots`; the ring generator is byte-identical to v0.11's.
  - `dungeon.ts`: optional `shape` (always the last key), `DEPTH_SHAPES` / `DIVISION_SHAPES` / `shapeFor`,
    `isRunBoard` (from the drawn layout, so a board too small for its shape is a ring), `fitTilesToShape` (fire-code
    fit, seeded), `newDungeon(…, shape)`, `layoutKey` / `layoutOf` keyed by shape. Divisions pass their shape.
  - `franchise.ts` / `remodel.ts` / `staffing.ts` / `firstSession.ts`: every route cache and every `{ tiles, chords }`
    plan carries `shape`; `trapRows` uses `trapRunsOn`; layout codes carry the route shape and refuse a mismatch.
  - `raid.ts`: `gateAt` leaves the final gate off the alarm on run boards; `RUN_DOOR`, `doorTurn`, `doorOpen`; `move`
    stops at the open door and `atTheDoor` starts the Heart fight (`ev.step 'door'`); `pendingDie` knows a party at the
    door; `finishRaid` keeps the reload key order (shape, then the layout record last).
  - `reshape.ts` (new): `shapeTemplate`, `reshapeDungeon` (update / renovate), `migrateBoardShapes` (called at the end
    of `repair`), the update note (`BoardNote`, `repairBoardNote`, `boardNoteLines`, `dismissBoardNote`),
    `unlockedShapes`, `renovateBlock` / `renovatePreview` / `renovateFloorPlan`.
  - `saveGuard.ts`: a known shape is kept, a regenerated board takes the generator's.
- **Balance.** `tools/sim/boardShapes.ts` + `.sim.ts` (README section). First drafts lapped 30–80% slower than the ring
  and the dungeon won 14–29 points more at D4; I resized the branches (lap ≈ ring's within +5–20%), gave twin loops a
  bridge, dropped the third lane, and moved the Heart's door 3 turns ahead of the final alarm (lead 0: +5–9 points;
  lead 2 and 4 also measured). Final table in doc 53 §7.2. `LONG_GUARDS=1` 53/53 with no guard re-ruled.
- **Renderer** (`src/v04/ui/board/`): `BoardStage.tsx` (FloorPlan's props; Diorama by family or Classic), `board.css`,
  `boardPref.ts` (Settings › Board store). Wired into HomeScreen and RaidView; the Remodel editor keeps FloorPlan.
  FloorPlan itself: the shape's height, boss rooms placed by `roomSpots`, the lift line, corridor names on fork tiles.
  `plotTiles` draws non-ring shapes where their generator put them. RaidView's alarm meter and "Ahead" line say when
  the Heart's door opens; event cards and narration know the door. BigCall, RedTape and newPlayer use `branchLabel`.
- **UI entries:** Settings › Board (radio pair); Remodel's "Renovate the floor plan" panel; the "Floor plans renovated"
  note on the Dungeons screen.
- **Tests re-pointed** (contract, not loosened): v04-ui counts BoardStage tap targets instead of FloorPlan chits;
  v08-franchise-ui counts only floor-plan slot toggles (the Renovate panel adds shape toggles); v07b-divisions' aim
  helper picks a slot the die reaches without a fork (division boards are twin loops and lanes now).
- **New UI tests** (`tests/v12-board-stage.test.tsx`, 10): names equal FloorPlan's on Home and in a raid, renderer by
  family and setting, settings parsing, camera maths, 48 px tap targets, no CSS filter / preserve-3d, reduced motion,
  12 px text, jsdom axe, the Renovate panel.

## Evidence
- `npx tsc --noEmit`: clean.
- `npx vitest run --maxWorkers=2`: see the ledger entry (final run after the last change).
- `LONG_GUARDS=1 npx vitest run tests/v10-balance.test.ts`: 53/53.
- `npm run build`: OK. All 11 `art-source/*/validate.py`: PASS.
- Phone smoke: local `tests/e2e/local.config.mjs` (imports `./playwright.config.mjs`, chromium at
  `/opt/pw-browsers/chromium`, port 47392; not committed). First runs found `label-content-name-mismatch` on fork tiles
  (the corridor name inside the button); fixed by naming the corridor in the button's label and drawing the plate
  beside it. Final count in the ledger entry.
- Browser axe (serious/critical) on raid-fork, the reshaped raid saves (run, loop, twin, lanes) and two Home boards: 0,
  no text under 12 px.
- Screenshots (390×844, DSF 2), looked at: `/tmp/claude-0/s/497567161513/scratchpad/board-build/` —
  `diorama-raid-<shape>.png` and `diorama-home-<shape>.png` for all eight shapes, `classic-raid-{run,loop}.png`,
  `sheet-raid.png` and `sheet-home.png` (contact sheets). Saves used: the 20 h golden save with its frontier dungeon
  (D13) rebuilt as each shape (`saves/`).
- FPS: `tests/e2e/board-fps-probe.mjs` (committed probe, not in the smoke), results in doc 53 §7.2 and
  `board-build/fps-final.txt`. No GPU here.

## Decisions and risks
- The Heart's door lead (3 turns) is a tuning number inside Tommy's rule ("go to the end of the board"); it keeps
  laps and the lift, and puts the average Heart fight where the ring's alarm does.
- The update refunds 100% of component gold (not the player's choice); Renovate refunds at the Remodel rate (50%), so
  a renovation is never a cheaper removal.
- Runs are a little easier at the D4 wall (+13–15 points for the long runs; D4 itself is switchbacks at +6). Within
  noise from D8 on. Flagged for Codex's economy pass.
- The sandbox frame rate is below the §5.5 gate; a real device check is required.

## Handoff
- Revision: this commit on the worktree branch (based on 0859016). Not pushed.
- Next: device fps check (Pixel 6a / A54 class) with `board-fps-probe.mjs`; Package A wires its HUD around
  `BoardStage` (same props) and turns the Renovate panel into drag and drop; ChatGPT's §8 board-library kit replaces
  the stand-in art; Codex's simulator review of the run-family wall effect and twin-loop exploit probe.
