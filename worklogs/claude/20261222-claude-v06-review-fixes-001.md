# 20261222-claude-v06-review-fixes-001

- Change ID: 20261222-claude-v06-review-fixes-001
- Date/time (timezone): 2026-12-22 15:45 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: V05-RAID-BOARD (DEC-038); claude/focused-ptolemy-0g8hln
- Base commit: af5d641
- Status: see ledger entry

## Work performed
- Fresh-reviewer findings fixed: C1 auto-equip oscillation (bare-stat scaling + keep-current margin), I1 Gear badge cost (gearBadge + memo), I2 autopilot paused while any drawer is open (drawer-open store), I3 raid board gets the flexible space, M6/M1 re-graded Important and fixed (double-tap chest purchase; supervisor promotion collects waiting income at the old rate first). Deferred minors M2–M5, M7, M8 and the auto-equip Undo recorded in the plan ledger.

## Evidence & reproducible steps
- C1 and I1 tests RED→GREEN; suite 37 files / 410 tests; browser 360×640: auto-roll holds at turn 0 with a drawer open and resumes after; board 47% of viewport; zero page errors.

## Outstanding decisions / defects / handoff
- Publish v0.6.0.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-v06-review-fixes-001 -->`
