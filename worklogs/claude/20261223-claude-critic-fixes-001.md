# 20261223-claude-critic-fixes-001

- Change ID: 20261223-claude-critic-fixes-001
- Date/time (timezone): 2026-12-22 18:03 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: V05-RAID-BOARD (DEC-038); claude/focused-ptolemy-0g8hln
- Base commit: 5f6695e
- Status: see ledger entry

## Work performed
- From the strategy critic's review: fork buttons named the first tile of each branch, so 'Outer → Campfire' could land on the player's own trap; they now show the landing tile for the rest of the roll (or 'then another fork'). Promoting by merge no longer silently empties a boss room: when the kept employee has no post, it takes over the first donor's post. The Director picker on Home floats as a dropdown instead of breaking the layout.

## Evidence & reproducible steps
- Full suite green (--maxWorkers=2); new roster test; tsc clean.

## Outstanding decisions / defects / handoff
- Designer brief once both critics report.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261223-claude-critic-fixes-001 -->`
