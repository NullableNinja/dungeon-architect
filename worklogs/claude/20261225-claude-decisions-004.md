# 20261225-claude-decisions-004

- Change ID: 20261225-claude-decisions-004
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, lead developer
- Task ID and branch: v1-int
- Base commit / target branch: 4cab248 / claude/focused-ptolemy-0g8hln
- Scope / owned paths: merge resolutions (src/v04/engine/data05.ts, tests/fixtures/css-baseline.json, tests/v07-dir-audit-ui.test.tsx), docs/43_V1_PLAN.md, PROJECT_LEDGER.md, this log
- Status: done

## Work performed
- Merged Package C and resolved four files. Decided to keep the batch 1 rules off and tune them rather than re-rule the band (Tommy's "too hard" note is answered by the cheaper-staffing work; a 90% frontier win at 12 h overshoots).

## Evidence & reproducible steps
- tsc clean; 43/43 on the touched suites. The full suite runs in release.sh.
