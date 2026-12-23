# 20261222-claude-paper-material-001

- Change ID: 20261222-claude-paper-material-001
- Date/time (timezone): 2026-12-23 (America/Chicago)
- Actor / role: Claude, art director for the Paper Material reskin (sub-agent of the lead developer)
- Task ID and branch: Paper Material reskin; worktree-agent-a744064638aca64e8 (base claude/focused-ptolemy-0g8hln 369c756)
- Base commit: 369c756
- Status: see ledger entry

## Work performed
- **Phase 1 (art direction):**
  - built the game, ran `vite preview` and drove it with Playwright at 390×844 through Home, the raid (tour, dice, forks, build site, level-up), a boss battle, the outcome, every Home drawer, Crew and the Personnel File, Gear (Item File, Forge, Treasury, 5 chest openings), Hire and Company (Strategy Board, Case Files, Directors, Buyout, Handbook);
  - wrote the Paper Material language: elevation, materials, shapes, motion, lighting, standees, the diorama board;
  - wrote a 62-row audit with KEEP / PAPERIFY / REPLACE verdicts.
- **Delivered-art review:** contact-sheet review of the merged Codex stack (ui-kit, biome, gear, trap, fx, portrait, director, company). Everything passes except the Postal and Kitchen boards and tiles: an isometric floating diorama and isometric platforms, which do not match the six approved boards or the walkway-ring layout.
- **Phase 2 (this commit):**
  - docs/30, the ChatGPT request (5 batches: doc 29 remainder plus v0.8 WP needs plus 1 redo), with exact ids, paths, sizes, manifests, validators and acceptance checks;
  - docs/31, the engineering spec, consistent with phase-1 §4.

## Evidence & reproducible steps
- Screenshots: /tmp/reskin-art/ (session-local).
- Margin measurement: every cell of art-source/v05/monster-library and character-library has ≥ 22 px clear margin (min 22, median 33), so a 6 px baked edge never clips.
- `python3 scripts/check_ledger.py --staged` exit 0.

## Outstanding decisions / defects / handoff
- **Bugs found in the audit (for the integrator):**
  - the Home REPLAY RAID button renders above the Handbook drawer;
  - small crimson titles with a crimson offset are illegible;
  - level-up toasts cover the statement title;
  - the Daily Briefing is cramped;
  - "Executive Search" overlaps its gem count.
- Status id `winded` and the tiles `break_room`, `records` and `furnace` are provisional until WP-01 and WP-12 land.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-paper-material-001 -->`
