# 20261223-codex-pr33-ledger-sync-001

- Change ID: 20261223-codex-pr33-ledger-sync-001
- Date: 2026-12-23 UTC. Codex, Paper Material Batch 2, PR #33. Synced to Claude's v0.7.1 runtime art drop at ec5033b.
- Retained both ledger histories and verified that all Batch 2 source files match their original delivery.
- The four source validators and all three Python processor tests passed on the merged tree. The first focused Vitest run passed 75 tests. One existing art-wire test failed because the pre-Batch-2 runtime index had no entry for confetti_burst.
- In an isolated worktree, processed the six new FX strips with the current art tool and added the generated metadata to the existing runtime index. The tool reported zero anomalies, and the four focused Vitest files then passed all 76 tests. The generated assets and index were used only in QA.
- The runtime texture processor currently converts the new RGBA ink mask to RGB. An isolated run confirmed that the source's nonuniform alpha is lost. Claude owns preserving alpha and generating the Batch 2 runtime assets during integration.
