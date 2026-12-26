# 20261226-claude-final-qa-005

- Change ID: 20261226-claude-final-qa-005
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (QA lead, final re-check)
- Task ID and branch: merge `origin/claude/v1-next` (e29eebf) into `claude/v1-final-qa`, at the lead's request (merge commit, no rebase)
- Base commit / target branch: `claude/v1-final-qa` 3b33938 · hand-back to the lead
- Scope: the merge brings `20261225-claude-v0290-live-001`, `20261225-claude-perf-003` (the Defend button's first threat read deferred) and `20261226-claude-nav-test-001` (v10-navigation preloads the lazy Handbook chunk). Only PROJECT_LEDGER.md conflicted (append-only tail): both histories kept, upstream entries first.
- Status: ready for review.

## Gates on the merged tree
- tsc 0; vitest 187 files / 2531 passed / 180 skipped / 0 failed; build OK; full phone e2e 153 passed / 1 skipped / 0 flaky (local config, `vite preview --port 4873`, `--retries=1 --trace off`); `LONG_GUARDS=1` v10 + pkgA + replay 62/62.
- The audit's findings and verdict (docs/audits/2026-12-26-v029-final-qa.md) are unchanged by the merge: it touches only the Defend button's first-frame text and a test.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-final-qa-005 -->`
