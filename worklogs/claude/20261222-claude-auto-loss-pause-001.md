# 20261222-claude-auto-loss-pause-001

- Change ID: 20261222-claude-auto-loss-pause-001
- Date/time (timezone): 2026-12-22 17:13 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: V05-RAID-BOARD (DEC-038); claude/focused-ptolemy-0g8hln
- Base commit: 00c884a
- Status: see ledger entry

## Work performed
- Playtest audit: unattended Auto-continue kept replaying a losing raid, bleeding gold and a rare item to thieves. It now pauses after 3 consecutive losses with an explanation of what to do (staff, gear, upgrades, or replay an easier dungeon). Ruling made for Tommy (he delegated product calls while away); easy to retune via AUTO_LOSS_LIMIT.

## Evidence & reproducible steps
- Suite green; new streak test; tsc clean.

## Outstanding decisions / defects / handoff
- Economy package; designer pipeline.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-auto-loss-pause-001 -->`
