# 20261225-codex-character-rollout-3-001

- Change ID: 20261225-codex-character-rollout-3-001
- Date/time: 2026-12-25 UTC
- Actor / role: Codex, source art production and QA
- Task ID and branch: queue item 16, Doc 52 §10, rollout 3 of 6, `codex/v1-character-rollout-3`
- Base commit / review target: `ae3f5a3`, `codex/v1-character-rollout-2`
- Scope / owned paths: `rogue_a.webp`, `rogue_b.webp`, `ranger_a.webp` under `art-source/v05/character-library`, the ledger and this log
- Status: ready for review

## Work performed

- Replaced both rogue sheets and Ranger A with rounded P-B sprites. Ranger bow hands stay in front of the leafy shoulder cloaks, with a visible draw on action.
- The rogue dagger thrusts, hood shapes and variant details, and the ranger bows, quivers and cloak variants carry the source identities through both poses.
- The whole-sheet redraws mapped all 24 poses per atlas in order. Removed low-opacity backing and underfoot shading from Rogue B before packing. Checked that the bow grip and drew arrow read outside the leafy cape on Ranger A.

## Evidence and reproduction

- Applied the existing pilot cell validation to every updated RGBA source cell. The whole-library geometry scan accounted for 216 IDs and 432 mapped positions. The three updated sheets contain 72 unique valid cells. Art heights: [189, 190] px. Baselines: [225]. Maximum measured gold share across the three sheets: 3.97%.
- Used the existing runtime slice and outline functions in a read-only check. All 36 two-pose slices matched source pixels and the radius-9 outline fits every updated cell.
- `node node_modules/vitest/vitest.mjs run tests/v05-art.test.ts --maxWorkers=2` passed 19/19.
- Examined each pose pair at 57 and 85 px on cream and basalt. Local visual proofs and per-cell metrics are under `/workspace/scratch/dungeon-character-rollout/batch3/`.

## Handoff

- This is source art. Claude owns runtime processing and phone verification.
- The rollout branches are stacked so the ledger and art changes can land in order.

## Commit record

- PROJECT_LEDGER.md change marker: `<!-- change: 20261225-codex-character-rollout-3-001 -->`
