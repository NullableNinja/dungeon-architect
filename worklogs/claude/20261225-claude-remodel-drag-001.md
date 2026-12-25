# 20261225-claude-remodel-drag-001

- Change ID: 20261225-claude-remodel-drag-001
- Date/time (timezone): 2026-12-25 (UTC)
- Actor / role: Claude sub-agent, front-end and game engineer (drag-and-drop Remodel, Package A prototype 02)
- Task ID and branch: Package A 02 under Tommy's ask ("more easily editable, drag/drop and whatnot"; board shapes
  "fairly easily"); worktree branch on `origin/claude/focused-ptolemy-0g8hln` at 8a7946b (v0.13.0 + the flake and Big Call fixes)
- Status: built and tested; one commit on the worktree branch; not pushed; version unchanged

## Scope
Prototype 02 (docs/proposals/pkg-A in the design worktree, PROPOSAL.md §02 and its build order): a drag layer for the
Remodel editor, a one-screen editor, tap-tap and keyboard parity. Out of scope and left alone: Remodel rules and prices
(the proposal's "a kind change keeps its permit" is lead decision 3 and is NOT built: a tray trap dropped on a trap is a
remove and a buy at today's prices), the Review sheet with before/after thumbnails (the existing review screen stays),
designed-plan / layout-code UI beyond moving them into a sheet, and staffing drag (prototype 04, not started).

## What I did
- **Engine helper, test-first** (`src/v04/engine/remodel.ts`, appended; `tests/v13-remodel-drag.test.ts`, 15 tests):
  `RemodelCarry`, `dropOps` (what a drop means: swap, move onto a corridor, buy, replace = remove + buy as one step,
  sell = remove), `dropVerdict` / `dropVerdicts` / `dropJudge` (each place's verdict: ok, the engine's own reason, permits
  and gold at the usual Remodel prices, past-the-allowance, synergies gained and lost, staff to the break room). Every
  verdict replays its ops through `applyOp` (the raid lock, `validateLayout`, the fire code, caps, permits, gold) and
  re-checks the route with the board engine's `checkLayout` (cached per route graph: tile edits never change it). The
  tests prove each verdict equals the tap editor's replay, slot by slot, on all eight shapes and after Renovate, and on
  the 20 h save's 40-slot board. No rule or price changed.
- **Drag layer** (`src/v04/ui/drag/`, new): `dragLayer.ts` (framework-free: touch long-press 220 ms, mouse/pen 6 px,
  upward flick from the tray; moving first is a scroll; ghost moved by `transform` once per frame; target boxes measured
  once at lift in the scroller's content space; auto-scroll near the stage edges, armed only once inside; non-passive
  touchmove only while carrying; the drag's own click and the long-press menu swallowed; Escape cancels),
  `stageZoom.ts` (one-finger pan, two-finger pinch previewed by `transform` and committed once, ctrl/⌘-wheel),
  `remodelDrop.ts` (the badge, chip, slot-name and announcer words), `drag.css`.
- **The editor** (`FranchiseEditor.tsx`): one screen that never scrolls: header (Close/Discard, title, Plans), status
  line (permits left with the meter, gold, synergies or problems), hint line with Zoom in / Fit all, the flat plan in a
  stage (opens at the legible size: 44 px tap boxes plus the chit rim never overlap, scrolling if needed; "Fit all"
  shrinks to the overview; pinch or ctrl-wheel), the tray in the thumb zone (turns into the sell zone with the Remodel
  rate while a board tile is carried), footer with Undo, Redo, the change summary and Review. Designed plans, Renovate,
  the permit note, synergies, the fire-code rule, the floor-plan check and layout codes moved into a "Plans and codes"
  sheet (rendered, hidden when closed). While carrying: gold solid ring = legal, amber dashed = legal past the
  allowance, red hatching = refused; the slot under the finger (or keyboard focus) shows its fit badge; a refused drop
  keeps the reason at the slot; synergies float up after a drop. One drop (or a designed plan, a code) is one undo
  step; Redo; ctrl/⌘-Z, ctrl/⌘-shift-Z, ctrl-Y. Discard asks first. Every action is announced (`announce`, toast lane).
- **Tap-tap and keyboard**: tap (Enter/Space) a tile or a tray item, then a lit place; tap it again or Escape puts it
  down; a corridor first, then a tile, moves the tile there (the old flow); the sell zone carries the tile's Remove and
  Fit out. Slot names gain the verdict while carrying ("Edit Treasure Vault. Swap with …: free").
- **FloorPlan** (shared, edit mode only): `FloorPlanEdit.drop` (tones, the lifted slot, name suffix), `data-slot` on
  edit slots, no tile tips in edit mode (the editor owns the long-press), edit-mode minimum width 160 px and the
  viewport at the plan's own height (run boards were cut off at the 1 : 1.7 box). Without `edit` nothing changes.
- **TrayItem**: optional `pickUp` / `carried` (with them it is enabled without a selected corridor and picks the
  component up); without them it behaves exactly as before (its test unchanged).
- **Soak bot finding (medium), fixed test-first at the coordinator's request** (`tests/v13-remodel-stances.test.ts`, 6
  tests; the pinned state copied to `tests/fixtures/soak/remodel-stale-stance.json`): `commitRemodel` kept the stances
  of posts that no longer exist (a removed room, or a room swapped off its slot), and `repairStances` only checked the
  key's shape, so an old stance came back when that slot became a room again. Now `confirmRemodel` (and so
  `commitRemodel` and `autoRemodel`) runs `dropStaleStances` on the remodelled dungeon, and `repairStances(raw, d)`
  drops a room stance whose slot is not a minion room (save.ts passes the dungeon). The repro (`commitRemodel(14,
  gauntlet)` on the soak's 20 h chaos state) left `room:13` and `room:36`; now none. Rooms that stay keep their stance;
  a stance does not follow a room that moves (it is dropped, like the room's old slot) — a follow-the-room rule would be
  a change in franchise.ts `relocate`, not made here.
- **Performance fix found by profiling**: hover changes re-rendered the hidden sheet, whose designed plans replay about
  36 engine edits per render; the sheet and the tray row are now memoised and FloorPlan is `memo`. Measured during a
  2.5 s glide: 24 editor renders, 0 FloorPlan renders, 0 sheet renders; the main thread was idle 40% of the time.

## Evidence
See the ledger entry for the final numbers (tsc, vitest, LONG_GUARDS, build, validators, e2e, golden saves, frame
times). Screenshots: `/tmp/claude-0/s/497567161513/scratchpad/remodel-drag/` (DSF 2, 390×844 and 360×640, three
shapes, idle and mid-drag over a legal and a refused place, and over the sell zone).

## Decisions and risks
- "Replace" (a tray component dropped on a tile) is a remove and a buy at today's prices: a standard trap swapped for
  another kind costs 2 permits. Lead decision 3 (free kind change) needs a rule change in franchise.ts; not built.
- The legible default size is a geometric rule (tap boxes clear); far rows of dense 40-slot boards no longer overlap at
  that size, but the plan scrolls on long runs and on small phones. "Fit all" is an overview where boxes overlap.
- The lift lights the board progressively (8 ms slices); the slot under the finger is judged at once. In this loaded,
  GPU-less sandbox the whole board lights in 0.5–2 s at 4× CPU; needs a real-phone check.
- Frame times in this sandbox are bound by software compositing (see the ledger): compare with the baseline row only.

## Handoff
- Revision: this commit on the worktree branch (based on 8a7946b). Not pushed.
- Next: real-device frame check (`tests/e2e/remodel-drag-fps-probe.mjs`); Tommy/lead on decision 3 (kind change keeps
  its permit); the Review sheet with before/after thumbnails; staffing drag (prototype 04) on the same drag layer,
  calling the Crew team's exports.
