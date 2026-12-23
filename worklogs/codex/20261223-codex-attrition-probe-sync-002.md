# 20261223-codex-attrition-probe-sync-002

- Change ID: 20261223-codex-attrition-probe-sync-002
- Date/time (timezone): 2026-12-23 UTC
- Actor / role: Codex QA
- Task ID and branch: Doc 33 C3, `codex/v08-attrition-probe`
- Base commit / target branch: Claude `ec5033b169ba590b7a7d6985577d6ad169f4829c`, `claude/focused-ptolemy-0g8hln`.
- Scope / owned paths: Synchronize the existing package with Claude’s runtime art release. No changes to the package files.
- Status: verified and ready for review.

## Work performed

- Merged the latest Claude target with topic commit `308392d` first. The ledger was the only conflicting file. Retained Claude’s full new ledger and appended the original package receipt and first synchronization receipt in order.
- Confirmed that the incoming art drop did not change the package paths.

## Evidence & reproducible steps

- `npx vitest run --config tools/sim/vitest.config.ts` passed 1/1 in 10.81 s. `cmp` verified all 144 trial results remained byte-identical to `tools/sim/baselines/e36457f.json`.
- Focused verification covers the package impact of the runtime art release.

## Outstanding decisions / defects / handoff

- Claude owns review and integration. This package remains independent of the other Doc 33 PRs.

## Commit record

- PROJECT_LEDGER.md change marker: `<!-- change: 20261223-codex-attrition-probe-sync-002 -->`
- Commit message contains the same change ID.
