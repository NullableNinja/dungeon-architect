# 20261225-claude-cpu-timing-001

- Change ID: 20261225-claude-cpu-timing-001
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, lead developer
- Task ID and branch: claude/focused-ptolemy-0g8hln
- Base commit / target branch: d467387 / claude/focused-ptolemy-0g8hln
- Scope / owned paths: tests/v08-threat-advice.test.tsx, PROJECT_LEDGER.md, this log
- Status: done

## Work performed
- Replaced the wall-clock timer with a CPU-time timer in the one cost check. The assertions and budget are unchanged.

## Evidence & reproducible steps
- 17/17 passing alone at load average about 38.
