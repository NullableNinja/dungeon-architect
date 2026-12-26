# 20261226-claude-nav-test-001

- Change ID: 20261226-claude-nav-test-001
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, lead developer
- Task ID and branch: next-int → claude/focused-ptolemy-0g8hln
- Base commit / target branch: v0.29.0 live + 494f4b1 / claude/focused-ptolemy-0g8hln
- Scope / owned paths: tests/v10-navigation.test.tsx, PROJECT_LEDGER.md, this log
- Status: done

## Work performed
- Diagnosed a cold-cache race with the lazy Handbook chunk; preloaded the chunks in the test.

## Evidence & reproducible steps
- npx vitest run tests/v10-navigation.test.tsx --maxWorkers=1: 21/21 three times.
