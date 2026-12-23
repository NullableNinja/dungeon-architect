# 20261223-codex-text-careers-sync-001

- Change ID: 20261223-codex-text-careers-sync-001
- Date/time (timezone): 2026-12-23 UTC
- Actor / role: Codex, T1 package maintenance
- Task ID and branch: Doc 33 T1 branch sync, codex/v08-text-careers
- Base commit / target branch: 708c221, claude/focused-ptolemy-0g8hln
- Scope / owned paths: PROJECT_LEDGER.md and this reconciliation work log
- Status: Ready for review

## Work performed

- Created a two-parent merge on the package branch for PR #27. Retained the full target ledger, including Claude's version stamp, and kept the Careers record after it.
- Relative to the target, the delivery contains only the Careers JSON, ledger and two package work logs. The prior package content blob matches the merge result.

## Evidence & reproducible steps

- `npx vitest run tests/v07-careers.test.ts tests/content-gate.test.ts`: `Test Files  2 passed (2)`, `Tests  98 passed (98)`.
- Python JSON shape check: `PASS: 32 types x 3 paths, 9 grades`.
- Staged and committed ledger guards pass. Browser and physical-device checks remain integration work.

## Outstanding decisions / defects / handoff

- Review PR #27. Confirm the personnel file and Associate chooser at 390×844 after merge.

## Commit record

- PROJECT_LEDGER.md change marker: `<!-- change: 20261223-codex-text-careers-sync-001 -->`
