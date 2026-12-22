# 20261222-claude-v05-drops-review-001

- Change ID: 20261222-claude-v05-drops-review-001
- Date/time (timezone): 2026-12-22 14:36 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: V05-RAID-BOARD (DEC-038); claude/focused-ptolemy-0g8hln
- Base commit: c6bc009
- Status: see ledger entry

## Work performed
- Tommy's calls: theme-weighted drop pools (per-theme deterministic loot table, favourites ×3) and the Soda Dungeon rule — every hero carries gear and drops it the moment they go down (kept even on a lost raid; never re-stolen); souls are paid per hero downed and a fallen hero becomes a glowing collectable soul in battle and on the party panel. Battle stage grounded: fighters stand on the floor band in front/back rows with contact shadows and nameplates, sized by crowd. Review fixes: 'Next dungeon' no longer starts an unstaffed dungeon (startRaid refuses; outcome offers 'Staff the new dungeon'); speed change mid-tumble no longer freezes the raid; memo heal never lowers HP; Collect re-stamps a clock that ran fast; hero slots re-indexed; loss screen shows dropped gear. Version 0.5.0.

## Evidence & reproducible steps
- npm test 31 files / 332 tests incl. pacing; browser: 4× pressed mid-tumble → raid continues; grounded stage screenshots reviewed; zero console errors.

## Outstanding decisions / defects / handoff
- Publish v0.5 to GitHub Pages and verify live.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-v05-drops-review-001 -->`
