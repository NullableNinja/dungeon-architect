# 20261222-claude-v07-buyout-fix-001

- Change ID: 20261222-claude-v07-buyout-fix-001
- Date/time (timezone): 2026-12-22 16:43 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: V05-RAID-BOARD (DEC-038); claude/focused-ptolemy-0g8hln
- Base commit: 1f08467
- Status: see ledger entry

## Work performed
- The buyout engine commit landed before the suite finished: five save round-trip tests failed because load added shares/buyouts that new companies lacked. newCompany and the fresh-save default now start both at 0.

## Evidence & reproducible steps
- Full suite 50 files / 576 tests green (was 5 failing at 1f08467).

## Outstanding decisions / defects / handoff
- Buyout UI.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-v07-buyout-fix-001 -->`
