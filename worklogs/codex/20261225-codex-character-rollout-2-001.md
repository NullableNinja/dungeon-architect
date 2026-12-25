# 20261225-codex-character-rollout-2-001

- Change ID: 20261225-codex-character-rollout-2-001
- Date/time: 2026-12-25 UTC
- Actor / role: Codex, source art production and QA
- Task ID and branch: queue item 16, Doc 52 §10, rollout 2 of 6, `codex/v1-character-rollout-2`
- Base commit / review target: `b33173e`, `codex/v1-character-rollout-1`
- Scope / owned paths: `mage_b.webp`, `cleric_a.webp`, `cleric_b.webp` under `art-source/v05/character-library`, the ledger and this log
- Status: ready for review

## Work performed

- Replaced the second mage sheet and both cleric sheets with P-B sprites. Clerics now have ivory and ink-navy uniforms with teal or sky-blue cloth, and their small paper spell marks read against warm floors.
- Mage hats, staffs, open books, original spell shapes and hairstyle variants still match the references. Cleric faces, hoods, maces and two casting choreographies match the source pairs.
- Used one full-grid Mage B redraw and two exact source-referenced grid halves for each cleric sheet. Checked the sky/teal garments on cream and basalt and retained detached spell effects inside their own cells.

## Evidence and reproduction

- Applied the existing pilot cell validation to every updated RGBA source cell. The whole-library geometry scan accounted for 216 IDs and 432 mapped positions. The three updated sheets contain 72 unique valid cells. Art heights: [190] px. Baselines: [225]. Maximum measured gold share across the three sheets: 3.92%.
- Used the existing runtime slice and outline functions in a read-only check. All 36 two-pose slices matched source pixels and the radius-9 outline fits every updated cell.
- `node node_modules/vitest/vitest.mjs run tests/v05-art.test.ts --maxWorkers=2` passed 19/19.
- Examined each pose pair at 57 and 85 px on cream and basalt. Local visual proofs and per-cell metrics are under `/workspace/scratch/dungeon-character-rollout/batch2/`.

## Handoff

- This is source art. Claude owns runtime processing and phone verification.
- The rollout branches are stacked so the ledger and art changes can land in order.

## Commit record

- PROJECT_LEDGER.md change marker: `<!-- change: 20261225-codex-character-rollout-2-001 -->`
