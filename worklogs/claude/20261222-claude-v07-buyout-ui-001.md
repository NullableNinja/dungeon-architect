# 20261222-claude-v07-buyout-ui-001

- Change ID: 20261222-claude-v07-buyout-ui-001
- Date/time (timezone): 2026-12-22 16:46 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: V05-RAID-BOARD (DEC-038); claude/focused-ptolemy-0g8hln
- Base commit: 2155031
- Status: see ledger entry

## Work performed
- Company tab entry 'Sell to investors' shows the live offer (new shares and the resulting bonus) or the unlock rule; the drawer is a stamped term sheet with the share ledger, what resets and what is kept, and a two-step confirm. Toasts the result.

## Evidence & reproducible steps
- tests/v07-buyout.test.ts 5/5; full suite green; tsc clean.

## Outstanding decisions / defects / handoff
- Merge agent work as it lands; v0.7 review and publish.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-v07-buyout-ui-001 -->`
