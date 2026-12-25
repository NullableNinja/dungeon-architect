# 20261225-codex-competitor-sim-sync-001

- Change ID: 20261225-codex-competitor-sim-sync-001
- Date: 2026-12-25 UTC
- Actor: Codex, queue item 19
- Topic: `codex/competitor-sim`, PR #72
- Published first parent: `5d3d0a7c23f5ec19164341855752a0b9147cbdfb`
- Integration parent: `6a32b1cd791d00c8fa95c674ecc0979195111b91`

The shared ledger was the only merge conflict. All 361 prior ledger entries were preserved across both parents. Claude’s guidance-test timeout adjustment and its work log came from integration. The simulator source is byte-identical to the first parent.

- Focused Vitest suite: four passed, one opt-in study skipped. `npx vitest run --config tools/sim/vitest.config.ts tools/sim/proposals/siteVisitV2.sim.ts --maxWorkers=1`
- Focused strict TypeScript check on `tools/sim/proposals/siteVisitV2*.ts` exited 0. The staged whitespace and ledger checks passed.
- The earlier 60-seed study on the same simulator source measured 29 of 40 passing balance guards. Its JSON digest is `c049b6ebb478ab9f3db9dedc2dd4822cbd62ce909b24b8830bf3223b2ba51856` and its results are recorded in PR #72. The synchronization did not rerun the opt-in study.
