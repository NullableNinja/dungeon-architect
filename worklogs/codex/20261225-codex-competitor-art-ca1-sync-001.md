# CA-1 ledger reconciliation

- Change ID: 20261225-codex-competitor-art-ca1-sync-001
- Date 2026-12-24 America/Chicago. Codex, item 18 CA-1, `codex/competitor-art`, PR #69.
- Preserved the original published topic parent `ac6dddf30036ecf400e5981655237e736d16f245` and merged Claude’s `ec28f7bf6b0abe39f8a9cd5f13d8dd4c1a1f7bba` into the topic. The sole overlapping path was `PROJECT_LEDGER.md`. The resolved ledger keeps Claude’s board-build and v0.13.0 entries, the original CA-1 delivery entry and this reconciliation.
- `git diff --cached --exit-code -- art-source/competitor-library` confirms exact CA-1 art and validator bytes relative to the first parent. The index matches Claude’s runtime and public files.
- The source validator passes with 21 files, 71 IDs, 56 icon cells, 50 jamb joins and three clean CEO cells. Staged and committed ledger guards pass.
