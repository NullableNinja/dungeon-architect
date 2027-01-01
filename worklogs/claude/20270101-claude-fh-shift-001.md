# 20270101-claude-fh-shift-001

- Change ID: 20270101-claude-fh-shift-001
- Date/time (timezone): 2027-01-01 UTC
- Actor / role: Claude, lead developer
- Tommy's 31 Dec handoff (PR #179): assess the four-mode PoC (PR #180) and the current game, then start an isolated Dungeon Defense shift (M1).
- Played PR #180 at 03f35bd0 on Chromium at 390×844 (Defense: normal play, resume mid-fork, Fork 38% HP, Final invasion, Rank & evolution; Hero: Day 12 gift and battle; Guild: Cleric priority, Tactics, Boss; Enterprise: normal play and Investor offer). npm test: 40/40 PASS.
- docs/99_FOUR_MODE_ASSESSMENT.md: Keep/Improve/Replace/Missing/Defer/Decide, plan M1–M8, the M1 technical contract.
- src/shift/engine: a pure seeded engine for one Defense shift (types, rng, boards with validation, shift state machine with the DA-067 fork pause, save and idempotent settlement). Isolated save key da:shift:1. Not imported by the live game.
- Evidence: npx vitest run src/shift → 7/7 passed (board valid; the DA-067 acceptance example: roll 5, fork after 2, 3 left, reload identical, choose spends exactly 3, resolves once; pays once after reload; gate stop and invasion; HP/energy carry; loss keeps earnings; camp/mutation; determinism).
- Redesign C work stopped across the team (DA-055 supersedes GO).
