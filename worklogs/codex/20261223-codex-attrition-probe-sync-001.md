# 20261223-codex-attrition-probe-sync-001

- Change ID: 20261223-codex-attrition-probe-sync-001
- Date/time (timezone): 2026-12-23 UTC
- Actor / role: Codex QA
- Task ID and branch: Doc 33 C3, `codex/v08-attrition-probe`
- Base commit / target branch: Claude `708c22122fb2daa3c64094e52d839537c95ad185`, `claude/focused-ptolemy-0g8hln`.
- Scope / owned paths: Existing C3 package and its recorded history, project ledger and this synchronization log.
- Status: verified and ready for review.

## Work performed

- Merged Claude’s build-stamp advance into the published topic with its prior tip `b9fd10f` as first parent. Reconciled the ledger append by retaining Claude’s incoming history and the original package entry. Compared the package files with its first parent and found them unchanged.

## Evidence & reproducible steps

- `npx vitest run --config tools/sim/vitest.config.ts` — 1 passed (1). `npx tsc --noEmit -p tools/sim/tsconfig.json` exited 0. `cmp` confirmed the 144-trial output still matches `tools/sim/baselines/e36457f.json` byte for byte.

## Outstanding decisions / defects / handoff

- Claude owns review and integration of the original package. The topic stays independent of the other Doc 33 PRs.

## Commit record

- PROJECT_LEDGER.md change marker: `<!-- change: 20261223-codex-attrition-probe-sync-001 -->`
- Commit message contains the same change ID.
