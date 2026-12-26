# 20261226-claude-hotfix-004

- Change ID: 20261226-claude-hotfix-004
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, hotfix engineer (sent by the lead developer)
- Task ID and branch: v0.31 hotfix bug 4 → claude/hotfix-v031
- Base commit / target branch: 7d9b755 / claude/hotfix-v031
- Scope / owned paths: src/v04/ui/CrewScreen.tsx, tests/hotfix-v031.test.tsx, PROJECT_LEDGER.md, this log
- Status: done

## Cause
- In `StaffDock` (CrewScreen.tsx), with no desk open both the title (`!hires.openDesks`) and the second line (`reason`, the same words) read "Every desk is staffed", so the disabled dock repeated itself.

## Fix
- When the reason is the title, the second line reads "Nobody idle with a desk to go to", the copy the pre-R6 dock already used for this state. The notice a tap shows is unchanged ("Every desk is staffed").

## Evidence & reproducible steps
- tests/hotfix-v031.test.tsx "hotfix-004": the 8h save with every desk filled (staffEveryDesk at 1e15 gold, openDesks 0). The disabled dock contains the phrase exactly once. It failed before the fix (2 matches) and passes after. pkgB-crew passes. tsc 0.
