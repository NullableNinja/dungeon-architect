# 20261225-claude-boardkit-001 — board kit art on the Board Stage (doc 53 §8 wired)

- Change ID: 20261225-claude-boardkit-001
- Date/time (timezone): 2026-12-25 (UTC)
- Actor / role: Claude sub-agent, front-end and graphics engineer (board kit art, then staffing drag-and-drop)
- Task and branch: wire ChatGPT's processed board kits (15 kits, 479 pieces in `src/v04/art/v05/boardkit/`) into the
  Board Stage; fix "every raid board sat on the same backdrop". Worktree reset to `origin/claude/focused-ptolemy-0g8hln`
  at 0cd5b60 (v0.19.0). Not pushed; the lead merges.
- Status: built and tested; one commit (the staffing drag is a second commit, `20261225-claude-staffdrag-001`)

## Read first
AGENTS.md, CLAUDE.md, the ledger entries `20261225-claude-board-build-001` (the renderer),
`20261225-claude-chatgpt-int-boardkit-001` (its work log lists what the diorama needs from the kits),
`20261225-claude-remodel-drag-00*`; doc 53 §5.5, §7 and §8; `art-source/board-library/` (manifest, README, NOTES and the
mock boards in `gallery/`, which set the look to aim for).

## What I built
- **The seam, `src/v04/ui/board/kitArt.ts`.** `boardKitArt(kit)` returns one kit's URLs (floor, slabs plain/worn/bridge/
  junction, Postal/Kitchen stops, three façades, landmark, 12 props, 8 decals, the shared kit's 8 stand-ups, stand base,
  step coin, fog sheet and peel) or null when the kit has no floor in the build (the stand-ins stay). The kit is
  `dungeonKit(d.theme, division)`: the dungeon's stored theme (13 HQ themes) or the active division (Postal, Kitchen).
  `dressBoard(layout, world)` dresses a layout deterministically (its own mulberry32 seeded from the layout, never the
  game's RNG): a slab under each stop by topology (junction at forks, bridge on branch slots, worn ~22%, plain), walkway
  slabs along each corridor (bridges on branch corridors), decals beside corridors and clear of stops, the landmark at the
  most open spot, props on the open spots, signposts at forks, the lift car at a run's start and a lantern at a loop's.
  `KIT_SKY`: each biome's own surround colours. `FrameBudget`: the automatic fallback.
- **BoardStage.tsx.** The one 3D plane now holds the kit floor (tiled 256 world px), decals and walkway slabs as SVG
  `<image>`s in the walkway SVG (no extra boxes), and each stop on its kit slab (Postal/Kitchen use their own stop sheet;
  HQ kits keep the biome tile atlas, which carries the kind icon). The flat overlay adds the landmark, kit props, shared
  kit pieces, the façades (`<kit>_bossroom_*`), the stand base under every monster and the party, and the step number on
  the brass coin. The stage behind the plane is the biome's own gradient (the known issue: every raid board had the same
  backdrop; Classic keeps its blueprint).
- **Fog.** `BoardStageProps = FloorPlanProps & { fog?, dock? }`: with `fog` (a reveal radius in steps, for event and
  endless boards; no raid passes it today) unseen stops lie under the fog sheet with a peel corner, nothing stands on
  them and their names are "Unseen stop". `dock` places another team's component (Package D's dice) over the board's
  bottom edge without owning it; Classic renders it after the plan.
- **The frame budget.** While the board moves (camera or token), frame times are sampled; when the median of 40 moving
  frames is over 42 ms the board goes lean for the rest of the mount (no props, no decals; never flickers back).
  `globalThis.__boardFullDress` (set by the probes' NOLEAN=1) keeps the full dressing to time it.
- **Classic and Remodel:** unchanged. Settings › Board › Classic and every edit mode still render FloorPlan.
- **CSS:** no stylesheet changed (board.css stays at its 109-selector baseline); the new looks are inline styles on
  elements the renderer already positions. No CSS filter anywhere; no preserve-3d; one plane with will-change.

## Looked at (390×844, DSF 2; session scratchpad `boardkit/shots/`, baseline in `boardkit/shots-before/`)
- `raid-loop-parking`, `raid-run-parking`, `home-loop-parking`, `home-run-parking`: Level B13 (doc 57 theme `parking`,
  set on the frontier dungeon of the 20 h save's shape variants).
- `raid-loop-crypt`, `raid-run-crypt`: Crypt Annex.
- `raid-loop-postal`, `raid-run-postal`, `home-loop-postal`: the Postal division.
- Contact sheets: `boardkit/sheet1.png` (four raid boards), `boardkit/sheet2.png` (two Home boards).
- What I saw and fixed: the party's stand base read as a table under the hero (now 46% of the token, the monsters' 66%);
  a square-stretched base from the monster box's `aspect-ratio: 1` (now 2 : 1); the landmark crowded the stops on dense
  loops (now at most 200 world px, ≥ 110 px clear). The ticket machine, boiler, sorting engine etc. stand on the open
  floor; façades replace the old boss-stage crops; each biome's floor and surround now differ.
- Not fixed (pre-existing, also in the baseline shots): a first-visit "Campfire" tile tip opens over the Home board in the
  scripted path; far rows of dense boards still overlap their tap boxes (ledger board-build open item).

## Performance (headless Chromium, no GPU, 390×844 DPR 2, 4× CPU throttle; host load average 20–30 on 4 CPUs)
Builds served side by side (before = 0cd5b60 on :4838, after on :4837) and interleaved per run, so drift hits both.
- Pan probe (`tests/e2e/board-pan-probe.mjs`, new: a finger pans the Dungeons screen's diorama, every frame moves),
  NOLEAN=1 (full dressing), 6 paired rounds, median of rounds (fps / p50 frame ms):
  - Level B13 loop: before 10.5 / 100 → after 11.5 / 91.7;
  - Level B13 run: before 12.0 / 75 → after 11.0 / 83.4.
  Differences are within the round-to-round spread (5–18 fps). Frame time change −8% and +11%: under the 20% line.
- Shipped behaviour (fallback on), 4 paired rounds: loop 13.0 / 75 → 15.0 / 58.4; run 12.5 / 66.7 → 12.5 / 66.7. At
  this load every after run went lean (props and decals dropped) within its first 40 moving frames.
- Raid probe (`board-fps-probe.mjs`, Auto-continue at 1×), NOLEAN=1, 3 paired rounds (median fps): B13 loop 8 → 8, B13
  run 10 → 10, the 20 h save's lanes 21 → 14 (its rounds: 28/21/21 vs 12/28/14). The loop raid pauses at forks and
  fights (20–40 frames in 14 s), so the pan probe is the cleaner measure.
- These numbers only compare builds in this sandbox; the doc 53 §5.5 gate (≥ 50 fps in a hop) still needs a real
  mid-range Android.

## Tests
- New `tests/v19-boardkit.test.tsx` (14): every kit complete (15 kits, every piece), Postal/Kitchen stop sheets, a
  distinct surround per biome, all 13 themes and both divisions drawn by the stored theme / active division, run and
  loop dressing (lift car, lantern, signposts, decals, props, bridge and junction slabs), the stand base and step coin,
  FloorPlan's names kept, Classic and edit mode flat, fog names and cells, the dock, axe with the art drawn,
  deterministic dressing that never sits on a stop, the frame budget's policy.
- `tests/v12-board-stage.test.tsx` unchanged and passing.

## Evidence
See the ledger entry (gates run on the two commits together).

## Shared files touched
- `src/v04/ui/board/BoardStage.tsx`, `board/kitArt.ts` (mine).
- `tests/e2e/board-fps-probe.mjs` (the board build's probe: prints the kit and lean state; NOLEAN=1).
- No engine file, no stylesheet, no FloorPlan change.

## Risks and next
- The lean threshold (42 ms median over 40 moving frames) is a sandbox-informed guess; tune it on a phone.
- A real-device frame check; the fog seam waits for Deep Dive / event boards (P4).
- Per-biome camera presets (tilt, zoom, lead: doc 53 P3) are not done; all kits use the family presets.
