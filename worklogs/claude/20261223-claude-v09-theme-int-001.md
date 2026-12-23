# 20261223-claude-v09-theme-int-001

- Change ID: 20261223-claude-v09-theme-int-001
- Date/time (timezone): 2026-12-22 23:14 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: v0.9 theme integration; v09-int
- Status: done

## Evidence & reproducible steps
- Playwright 390×844 DSF 2 screenshots of Home (3h save), the Incident Report (state-outcome, raid intro) and a fresh raid board; DOM measurement of .v5-board-wrap vs .v5-board-viewport (279–602 vs 331–631 before; 279–631 after).
- npx vitest run --maxWorkers=2: 1,196 passed. tests/e2e with local Chromium: 40 passed.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261223-claude-v09-theme-int-001 -->`
