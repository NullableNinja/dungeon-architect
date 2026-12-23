# 20261223-claude-v09-autocontinue-leave-001

- Change ID: 20261223-claude-v09-autocontinue-leave-001
- Date/time (timezone): 2026-12-22 23:01 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: Tommy bug report; v09-int
- Status: fixed

## Evidence & reproducible steps
- npx vitest run tests/v09-autocontinue-leave.test.tsx: 2/2 with the fix; 1 failed without it (countdown rendered after an abandoned raid).

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261223-claude-v09-autocontinue-leave-001 -->`
