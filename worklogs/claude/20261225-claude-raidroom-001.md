# 20261225-claude-raidroom-001

- Change ID: 20261225-claude-raidroom-001
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, raid room layout sub-agent
- Task ID and branch: raid room: make the board the hero of the raid screen (Tommy: "I like the dynamic board, I just wish I could see more of it"); branch `raidroom`
- Base commit / target branch: eccad11 (v0.21.0 plus docs, unpushed integration head); not pushed
- Scope / owned paths:
  - new: `src/v04/ui/raid/RaidChrome.tsx`, `src/v04/ui/system/raidroom.css` (a system sheet, tokens only), `tests/raid-room.test.tsx`, `tests/e2e/raid-room.e2e.mjs`;
  - layout only: `src/v04/ui/RaidView.tsx` (party strip, status block, narration strip, the Autopilot row and the speed group replaced by the mode chip; the roll button, the dice, the hop and the `BoardStage` call are untouched);
  - `src/v04/ui/board/BoardStage.tsx` (whole-board camera, pinch, button; plates under the stops), `board/board.css` (declarations: plate clamp, slimmer rail);
  - `src/v04/ui/events/EventLayer.tsx` (the feed clears), `events/events.css` and `narration.css` (declarations);
  - `src/v04/ui/boardLegibility.tsx` (`LegendButton iconOnly`);
  - dead raid selectors deleted from `v05.css`, `v06.css`, `paper.css`, `theme09.css`, `a11y/a11y.css`, `artWire.css`, `v08-board.css`; `tests/fixtures/css-baseline.json` lowered;
  - e2e updated for the chip: `qa-v011.e2e.mjs`, `first-session.e2e.mjs`.
- Status: ready for review

## Work performed
- **The problem, measured.** A D4 switchbacks raid at turn 12 on the 8-hour save (a card shrine just taken, the event feed showing), DSF 2, the board's height on screen and clear of the control row as a share of the viewport:
  - 412×915: 37.3%;
  - 390×844: 35.5%;
  - 360×640: 32.5% clear (the board was 300 px, 17 px of it under the screen's bottom edge and the rest of it under the sticky control row).
- **What moved where** (nothing removed):
  - *Party card* → one strip, a single button that opens the Party file. It holds the name (one line, ellipsis), "Party file ›", the chips (sack, lap, Winded, skills, directive, Nemesis) and a 36 px portrait per hero with its HP bar laid over the bottom. Hero names and HP are in words for a screen reader. The Party file gains a line that puts the chips in words ("Lap 2 · Your monsters' skills: Paper Cut Lv 1, …"), because a phone has no hover titles. The full card is still the Incident Report.
  - *Progress bar, threat read, Here / Ahead and LEGEND* → one status block (`section` "Raid status"). The alarm row carries the Legend, now the three dots with "Legend" as its accessible name, at 44 px with negative margins so the row stays short. The threat read and Here / Ahead are on their own lines at 12 px, and wrap rather than clip.
  - *Narration* → a two-line strip (a line of flavour, a line of mechanic, each clamped). It is a button with `aria-expanded`: a tap shows the whole text in place, and the next landing folds it again.
  - *Autopilot row and its explainer, and the 1× 2× 4× group* → one mode chip beside Roll ("Off · 4×", teal when an autopilot is on). It opens a Drawer, "Autopilot and speed", following the Competitor Analysis `ModeSheet` pattern. The Drawer holds:
    - the four modes, each with its one-line explainer ("You roll and choose every move." and the rest);
    - the Red Tape note;
    - the handbook "?";
    - the speed segment;
    - Done.

    It is a Drawer, so it takes its turn in the overlay queue, and an open drawer holds the autopilot as before. The group names "Autopilot" and "Speed" and the button names are unchanged.
  - *Toasts* → event cards are smaller (36 px art, a 244 px card that pops at 58 px from the top), the feed is narrower (164 px, 16 px icons), and the feed clears `feedHoldMs(speed)` after the last card (4 s at 1×, 2 s at 2×, 1.8 s at 4×). Reduced motion keeps the existing fades, and the feed just goes.
  - *Control row* → Leave, Roll and the mode chip. In portrait the column's gaps are 6 px and the padding under the row is 8 px. The landscape two-column layout keeps its own rules.
- **Whole board.**
  - A 44 px button at the board's top left ("Whole board", `aria-pressed`) and a two-finger pinch (in for the whole board, out for the party) switch the Diorama's camera to `overviewCamera`. The family's tilt and anchor stay; the camera is centred, and a search finds the closest zoom at which every stop, the stand-ups over the far row and the plates under the near row fit with 12 px to spare.
  - A hop always returns to following the party.
  - In the whole-board view the boss-room plates step aside, the reach rings and markers quieten, and the step coins shrink to 22 px.
  - The button is first in the board's focus order. Reduced motion cuts the camera.
  - Classic and the Home board are unchanged (no button).
- **Label bug.** The boss-room plate's detail line was `white-space: nowrap` in a 164 px box, so "The end of the road · 4 on duty · next" ran out over the stops.
  - The name now keeps one line with an ellipsis; the detail wraps to at most two lines; the box clips.
  - The plate's layer is now under the party and the stops' tap targets (`z + 1400`, was `z + 2400`), so a stop under a plate still takes its tap and its marker reads over the plate.
- **Smaller fixes on the way:** the run board's progress rail is 16 px (was 22), and the strip's loot sack is sized again (its old rule went with the old meta row).

## Evidence & reproducible steps
- **Board share, before → after** (the same D4 state and the same scripted taps; the scratch generator and shot script are in the session scratchpad `raidroom/gen/` and `raidroom/tools/`):

  | Size | Before | After |
  |---|---:|---:|
  | 412×915 | 37.3% | 63.9% |
  | 390×844 | 35.5% | 60.9% (58.5% with Winded and two skills, when the chips wrap to a second line) |
  | 360×640 | 32.5% clear | 46.1%, all of it clear |

  The page no longer scrolls at 360×640.
- **The share test** (`tests/e2e/raid-room.e2e.mjs`, fixture raid-roll D2): it asserts ≥ 55% at 390×844 and 412×915 and ≥ 40% at 360×640, with the narration above the control row, the row on screen, no inner scroll and no sideways scroll. It fails on the base build (the plate test fails there too: a plate's text ended at 326 px against a box edge of 274).
- **Whole-board and label tests:**
  - e2e: every stop's centre inside the board in the whole view, toggle, hop back, 44 px button; Tommy's plate text injected into every plate on screen, measured inside the box, one and two lines, no stop's tap taken by a plate; plates hidden in the whole view; Classic in the new layout;
  - unit `tests/raid-room.test.tsx` (12): strip, block, chip and pop-over, narration, axe, `overviewCamera` fits every stop of seven shapes at three sizes, the button and the hop, the plate CSS and layer, the feed clearing.
- **Frame time** (`board-fps-probe.mjs`, 20-hour save, Diorama, 4× CPU, 390×844 DPR 2, the two builds interleaved twice on the same load):
  - before 28 and 29 fps (hops 25 and 18 fps, hop p95 83 and 167 ms);
  - after 38 and 33 fps (hops 44 and 45 fps, hop p95 33 ms).

  `board-pan-probe.mjs` (the Dungeons screen's board) times out waiting for `.bs-stage` on the base build as well, so it gives no comparison here; that board is not changed.
- **Gates:**
  - `npx tsc --noEmit` 0;
  - `npm run build` 0;
  - 16 art validators PASS;
  - `LONG_GUARDS=1 npx vitest run tests/v10-balance.test.ts`: 54 passed (972 s);
  - full vitest: 152 files passed, 12 skipped; 2189 tests passed, 77 skipped, 0 failed (no timeouts this run);
  - e2e share annotations on the D2 fixture: 390×844 60.9% (board 514 px), 412×915 64.0% (585 px), 360×640 48.5% (310 px); Classic 60.9% and 48.5%;
  - bundle: main JS 1,709.85 → 1,713.94 kB (gzip 511.52 → 512.80), CSS 411.60 → 412.78 kB;
  - CSS lint: system sheet tokens only; old sheets shrank (a11y 95→85, artWire 40→38, paper 834→807, theme09 627→602, v05 332→313, v06 396→381, v08-board 74→71).
- **Phone e2e** (local config on port 4843, `--retries=1`, `--trace off`): full run 90 passed, 1 flaky (tabs 8h, a tap timeout under load, passed on retry), 1 skipped. Two failures, the fight panel's axe at both sizes, were real: under the battle overlay the strip, now a button, had its text skipped (`content-visibility`), which made it a nameless button. It is now `visibility: hidden` there. After that fix, a11y, raid-room, qa-v011 and first-session: 28 passed.
- **Screenshots** (DSF 2), looked at: `/tmp/claude-0/s/497567161513/scratchpad/raidroom/`:
  - `before-diorama-*.png` and `after-diorama-*.png` at 412×915, 390×844 and 360×640;
  - `after-diorama-*-whole.png` (the whole board);
  - `after-diorama-390x844-mode.png` (the pop-over) and `-party.png` (the Party file);
  - `before-classic-390x844.png` and `after-classic-390x844.png`.

## Outstanding decisions / defects / handoff
- **Package D merge:** RaidView's control row now ends with the mode chip instead of the speed group (the line after the roll button's `</button>`). The `BoardStage` call is unchanged, but the status block now sits just above it. Expect a small, adjacent-line conflict there.
- **Classic board:** its boss-room sticky notes ("Supervisor on Duty") also overflow. This was there before (see `before-classic-390x844.png`); it is a FloorPlan / paper.css stack and was left alone.
- **Per-biome camera presets** (doc 53 §P3) are not done. The whole-board view uses the family camera.
- **Narration:** the strip keeps two lines (flavour and mechanic), not one, so the number ("−38 HP each") stays visible without a tap. One line would give the board about 18 px more.
- **Chips:** a party with Winded and several skills wraps the strip's chips to a second line (+18 px). Nothing is clipped.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261225-claude-raidroom-001 -->`
