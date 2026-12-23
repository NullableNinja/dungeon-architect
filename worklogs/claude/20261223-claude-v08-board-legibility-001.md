# 20261223-claude-v08-board-legibility-001

- Change ID: 20261223-claude-v08-board-legibility-001
- Date/time (timezone): 2026-12-23 (America/Chicago)
- Actor / role: Claude, mobile UI engineer (board readability)
- Task ID and branch: V05-RAID-BOARD (DEC-038); worktree-agent-a131f6d694fc77ec3 off v08-int
- Base commit: 362e9b1
- Status: see ledger entry

## Brief
Tommy: "I also worry about the small icons on the board ... on an actual phone screen... not so great." Presentation only; no gameplay change; papercraft art direction kept (docs/09, docs/30–31). Coordinator follow-up: Tommy is dropping the dark "corporate hell" panel look, so every colour (category rings, tooltip card, legend) lives in CSS custom properties defined once.

## Measured before (preview build, Playwright, deviceScaleFactor 1)
| Viewport | Board | Chit | Icon | Staff badge |
|---|---|---|---|---|
| 390×844 | Basement 24 / Crypt 26 / 40-tile | 46 px | 30 px | 24×11, 9.3 px type |
| 360×640 | same | 46 px | 30 px | 24×11, 9.3 px type |
Engine layouts: ring tiles are spaced evenly by arc length, so pairs straddling a corner are ~30% closer. Closest pair at a 330 px board: 66 px (24 tiles), 55 px (26), 34 px (38 tiles), 40 px (40 tiles) — 46 px chits overlapped from dungeon 6 up.

## Work performed
- `src/v04/ui/boardLegibility.tsx` (new): tile categories for all 14 tile kinds + 3 boss gates; bold one-colour glyphs on a 24 px grid; `plotTiles` (display-only spreading of ring tiles along their walls so neighbour pairs reach 97% of the ring's average step; START fixed; links, forks and engine positions unchanged; chit = 94% of the closest pair, max 64 px, button box min 44 px); `tileInfo` + `TileTipCard` + fixed-position `TileTip` (flips below when no room above); `createLongPress` (450 ms, 10 px slop, swallows the click after a long-press) and `useTileTips` (long-press on touch, hover with a mouse, keyboard focus-visible; closes on the next press, Escape, scroll, resize or when the party moves); `legendEntries`, `BoardLegend` sheet and `LegendButton`.
- `src/v04/ui/v08-board.css` (new): one `:root` block of tokens (`--tile-danger/help/loot/perk/boss/neutral`, keyline, paper edge, face, glyph ink, badge colours, `--tooltip-bg/ink/dim/edge`); chit = dark keyline + paper edge + 4–6 px category band + dark face; glyph tag 24 px (22 px on tight boards); number tags 11.5 px (10.5 px, tucked inside, on tight boards); tooltip card and legend styles; reduced motion removes the tooltip animation.
- `FloorPlan.tsx`: tiles drawn from `plotTiles` (paths, token and promo use the same points), `data-cat` + glyph tag per chit, crown tag on boss rooms, tooltip handlers on every tile (non-button tiles get `role="group"` + `aria-label` instead of a native `title`), `aria-describedby` while the card is open.
- `RaidView.tsx`: Legend button at the right of the Here/Ahead strip (44 px tap box).

## Measured after
| Viewport | Board | Chit (box) | Icon | Staff badge |
|---|---|---|---|---|
| 390×844 | Basement 24, Crypt 26 | 64 px | 45 px | 28×17, 11.5 px |
| 360×640 | Basement 24, Crypt 26 | 60 px | 42 px | 28×17, 11.5 px |
| 390×844 / 360×640 | 40-tile (vault theme) | 44 px box (circle 44 / 41) | 30 / 28 px | 24×15, 10.5 px |
Contrast (from the CSS tokens vs board luminance sampled behind the ring on all 8 painted boards): ring boundary ≥ 4.87:1 on every board; category band vs keyline 6.5–12.8:1, vs face 5.8–11.5:1; glyph ink on tag 6.3–12.4:1; tooltip text 15.5:1.

## Evidence & reproducible steps
- `npx tsc --noEmit` exit 0.
- `npx vitest run --maxWorkers=2`: 71 files passed, 1 skipped; 994 tests passed, 2 skipped. New `tests/v08-board-legibility.test.tsx` 17/17: category map covers every kind; tokens only in `:root`; contrast numbers; no chit overlap and ≥ 44 px box for dungeons 1–13 × chords 0/3 × widths 280/330/360/460; route order kept; tooltip content for rooms (staff names, downed, empty), traps and campfires; legend lists all kinds (division tiles when asked); raid header has the Legend button; long-press timing, click swallowing, slop and cancel.
- `npm run build` OK.
- Browser (Playwright 390×844 and 360×640 touch, CDP touch events; 1280×900 mouse): long-press on a minion room shows the card ("The Quiet Wing · Danger · Level 1 · Clobber · 1/1 desks"), the lift opens no drawer; the next short tap closes the card and opens Manage; hover shows/hides on desktop; Legend lists 13 entries; no console errors.
- Phone smoke `tests/e2e` (`npx playwright test`): 10 passed, 30 failed — the same failures occur on baseline v08-int (checked with `--project=phone -g "fresh phone session|raid-fork.json"`: 2/2 fail identically): `.v8-away-scrim` intercepts the HQ tap and `Open for raids` never becomes stable. Not caused by this change.
- Screenshots: `/tmp/claude-0/s/497567161513/scratchpad/board-legibility/` (before-*/after-* for basement24, crypt26 and a vault-theme 40-tile board at both sizes, 1× crop sheets, long-press, legend, desktop hover, home).

## Outstanding decisions / defects / handoff
- Home plan has tooltips but no Legend button (its header has no free space); add one if Tommy wants it there.
- v0.8 phone smoke blockers above (Away scrim over HQ; animated Open-for-raids button) need their owner.
- On 36–40-tile boards at 360 px the board stays busy (chit circle 41 px); glyph tags carry the reading there.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261223-claude-v08-board-legibility-001 -->`
