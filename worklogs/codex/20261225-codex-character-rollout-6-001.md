# 20261225-codex-character-rollout-6-001

- Change ID: 20261225-codex-character-rollout-6-001
- Date/time: 2026-12-25 UTC
- Actor / role: Codex, source art production and QA
- Task ID and branch: queue item 16, Doc 52 §10, rollout 6 of 6, `codex/v1-character-rollout-6`
- Base commit / review target: `b612d31`, `codex/v1-character-rollout-5`
- Scope / owned paths: `paladin_b.webp`, `special_a.webp`, `special_b.webp` under `art-source/v05/character-library`, the ledger and this log
- Status: ready for review

## Work performed

- Replaced Paladin B and both mixed-class Special Cases sheets with P-B sprites, closing the source-art rollout. Paladin actions push the original square hammer forward.
- The Special Cases retain their original class mix, positions, weapons, hair, outfits and signature casts or attacks. The revised ranger bow grips and cleric cool cloth carry into these sheets.
- Replaced the single Special A cleric pair with its blue/navy costume correction while preserving the original sun-staff and spell shapes. The closing stacked branch passed the pilot validator checks for all 432 hero cells plus three busts. The actual runtime slicer preserved all 216 two-pose strips exactly and the radius-9 outline fits all 435 cells.

## Evidence and reproduction

- Applied the existing pilot cell validation to every updated RGBA source cell. The whole-library geometry scan accounted for 216 IDs and 432 mapped positions. The three updated sheets contain 72 unique valid cells. Art heights: [190] px. Baselines: [225]. Maximum measured gold share across the three sheets: 3.71%.
- Used the existing runtime slice and outline functions in a read-only check. All 36 two-pose slices matched source pixels and the radius-9 outline fits every updated cell.
- `node node_modules/vitest/vitest.mjs run tests/v05-art.test.ts --maxWorkers=2` passed 19/19.
- Examined each pose pair at 57 and 85 px on cream and basalt. Local visual proofs and per-cell metrics are under `/workspace/scratch/dungeon-character-rollout/batch6/`.

## Handoff

- This is source art. Claude owns runtime processing and phone verification.
- The rollout branches are stacked so the ledger and art changes can land in order.

## Commit record

- PROJECT_LEDGER.md change marker: `<!-- change: 20261225-codex-character-rollout-6-001 -->`
