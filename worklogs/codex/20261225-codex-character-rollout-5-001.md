# 20261225-codex-character-rollout-5-001

- Change ID: 20261225-codex-character-rollout-5-001
- Date/time: 2026-12-25 UTC
- Actor / role: Codex, source art production and QA
- Task ID and branch: queue item 16, Doc 52 §10, rollout 5 of 6, `codex/v1-character-rollout-5`
- Base commit / review target: `91710e9`, `codex/v1-character-rollout-4`
- Scope / owned paths: `bard_a.webp`, `bard_b.webp`, `paladin_a.webp` under `art-source/v05/character-library`, the ledger and this log
- Status: ready for review

## Work performed

- Replaced both bard sheets and Paladin A with P-B sprites. Bard performance shows a lifted head or open mouth with a readable lute, and paladins raise their hammers for a distinct action.
- Preserved the feathered caps, instruments, hammer emblems, ivory armor, and character-specific face and clothing details from the source pairs.
- Kept each bard lute and its original feather and costume distinction. The raised Paladin A hammers preserve the source action with more readable ivory and ink-navy armor.

## Evidence and reproduction

- Applied the existing pilot cell validation to every updated RGBA source cell. The whole-library geometry scan accounted for 216 IDs and 432 mapped positions. The three updated sheets contain 72 unique valid cells. Art heights: [190] px. Baselines: [225]. Maximum measured gold share across the three sheets: 2.68%.
- Used the existing runtime slice and outline functions in a read-only check. All 36 two-pose slices matched source pixels and the radius-9 outline fits every updated cell.
- `node node_modules/vitest/vitest.mjs run tests/v05-art.test.ts --maxWorkers=2` passed 19/19.
- Examined each pose pair at 57 and 85 px on cream and basalt. Local visual proofs and per-cell metrics are under `/workspace/scratch/dungeon-character-rollout/batch5/`.

## Handoff

- This is source art. Claude owns runtime processing and phone verification.
- The rollout branches are stacked so the ledger and art changes can land in order.

## Commit record

- PROJECT_LEDGER.md change marker: `<!-- change: 20261225-codex-character-rollout-5-001 -->`
