# 20261225-codex-character-rollout-4-001

- Change ID: 20261225-codex-character-rollout-4-001
- Date/time: 2026-12-25 UTC
- Actor / role: Codex, source art production and QA
- Task ID and branch: queue item 16, Doc 52 §10, rollout 4 of 6, `codex/v1-character-rollout-4`
- Base commit / review target: `369ee0f`, `codex/v1-character-rollout-3`
- Scope / owned paths: `ranger_b.webp`, `barbarian_a.webp`, `barbarian_b.webp` under `art-source/v05/character-library`, the ledger and this log
- Status: ready for review

## Work performed

- Replaced Ranger B and both barbarian sheets with P-B sprites. Ranger bow hands stay clear of leafy cloaks. Barbarian poses change from shoulder carry to a forward axe swing.
- Preserved the bows, quivers, double-bit axes, fur collars and recognizable hair, face and clothing details for every original pair.
- Ranger B keeps the grip and nocking hand visible. Barbarian A preserves both original strike variations (forward swing and low wide wind-up); Barbarian B preserves the forward swing in each action cell.

## Evidence and reproduction

- Applied the existing pilot cell validation to every updated RGBA source cell. The whole-library geometry scan accounted for 216 IDs and 432 mapped positions. The three updated sheets contain 72 unique valid cells. Art heights: [189, 190] px. Baselines: [225]. Maximum measured gold share across the three sheets: 3.82%.
- Used the existing runtime slice and outline functions in a read-only check. All 36 two-pose slices matched source pixels and the radius-9 outline fits every updated cell.
- `node node_modules/vitest/vitest.mjs run tests/v05-art.test.ts --maxWorkers=2` passed 19/19.
- Examined each pose pair at 57 and 85 px on cream and basalt. Local visual proofs and per-cell metrics are under `/workspace/scratch/dungeon-character-rollout/batch4/`.

## Handoff

- This is source art. Claude owns runtime processing and phone verification.
- The rollout branches are stacked so the ledger and art changes can land in order.

## Commit record

- PROJECT_LEDGER.md change marker: `<!-- change: 20261225-codex-character-rollout-4-001 -->`
