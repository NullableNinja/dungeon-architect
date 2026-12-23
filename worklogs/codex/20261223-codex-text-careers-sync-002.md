# 20261223-codex-text-careers-sync-002

- Change ID: 20261223-codex-text-careers-sync-002
- Date/time (timezone): 2026-12-23 UTC
- Actor / role: Codex, T1 package maintenance
- Task ID and branch: Doc 33 T1 branch sync, codex/v08-text-careers
- Base commit / target branch: ec5033b, claude/focused-ptolemy-0g8hln
- Scope / owned paths: PROJECT_LEDGER.md and this reconciliation work log
- Status: Ready for review

## Work performed

- Merged Claude's art wiring and art drop into PR #27's branch. Kept the complete target ledger, then retained both existing Careers revision entries in order.
- The Careers JSON blob matches the previous PR head. The PR adds no runtime changes relative to the updated target.

## Evidence & reproducible steps

- `npx vitest run tests/v07-careers.test.ts tests/content-gate.test.ts --maxWorkers=2`: `Test Files  2 passed (2)`, `Tests  98 passed (98)`.
- Python JSON shape check: `PASS: 32 types x 3 paths, 9 grades`.
- Staged and committed ledger guards pass.

## Outstanding decisions / defects / handoff

- Review PR #27. Personnel file and Associate chooser checks at 390×844 remain integration work.

## Commit record

- PROJECT_LEDGER.md change marker: `<!-- change: 20261223-codex-text-careers-sync-002 -->`
