# 20261222-claude-v05-floorplan-001

- Change ID: 20261222-claude-v05-floorplan-001
- Date/time (timezone): 2026-12-22 14:56 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: V05-RAID-BOARD (DEC-038); claude/focused-ptolemy-0g8hln
- Base commit: 9fc32d0
- Status: see ledger entry

## Work performed
- Tommy: board like the Dojo Deckbuilder story board. The raid board is now a floor plan: the themed top-down dungeon art with an outer corridor loop and two shortcut corridors drawn as dotted paths, round tile nodes, boss-room cards inside the room, a Here/Ahead strip and step numbers for every reachable tile. At a fork the move pauses (new 'fork' stage, saved and reload-safe) and the dungeon chooses which way to herd the party (tap the glowing node or the labelled button). A big die tumbles across the board before the party walks its route. Autopilot: Off / Auto-roll / Auto-path (herds toward your staffed rooms and traps, away from campfires) / Auto-continue (also takes picks and opens the next raid, stopping at an unstaffed dungeon); saved in settings. Older ring boards keep working. Also: survivors who leave surrender one item (ChatGPT/Tommy rule); only downed heroes drop everything and give souls.

## Evidence & reproducible steps
- npm test all green; new tests/v05-board.test.ts (layout connectivity, fork stop/continue, reload mid-fork, legacy ring); browser at 390×844: floor plan, dice roll and fork screenshots reviewed; Auto-continue ran hands-off for 150 s, finished raid 1 (won) and opened raid 2 by itself; zero console errors.

## Outstanding decisions / defects / handoff
- Merge PR #10 (design docs), publish v0.5.1.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-v05-floorplan-001 -->`
