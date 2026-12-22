# 20261222-claude-v07-buyout-engine-001

- Change ID: 20261222-claude-v07-buyout-engine-001
- Date/time (timezone): 2026-12-22 16:42 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: V05-RAID-BOARD (DEC-038); claude/focused-ptolemy-0g8hln
- Base commit: 3838107
- Status: see ledger entry

## Work performed
- Investor Buyout (design v0.7 §5, earlier unlock approved by Tommy with the economy package): unlock after dungeon 5 is cleared; shares = floor((deepest − 3)^1.8); each share +2% gold (raids, consolation, supervisors), XP, bones and monster stats. Resets gold, rank, training, dungeons, counters, tavern, monster levels; keeps monsters (identity, rarity, career, stars, gear), inventory, souls, soul tuning, talents, bones, gems, chests, Directors, Case Files, lifetime stats, daily briefing. New run seed so parties differ. Top three employees by rank open the new Dungeon Heart. Blocked during a raid or an open audit. Save repairs shares/buyouts.

## Evidence & reproducible steps
- tests/v07-buyout.test.ts 4/4; full suite green; tsc clean.

## Outstanding decisions / defects / handoff
- Buyout ceremony UI; more agents per Tommy.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-v07-buyout-engine-001 -->`
