# 20261226-claude-final-qa-007

- Change ID: 20261226-claude-final-qa-007
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (QA lead; the lead asked for the open Mediums fixed before the cut)
- Task ID and branch: VQ29-01 · `claude/v1-final-qa`
- Base commit / target branch: 81855d7 · hand-back to the lead
- Scope: `src/v04/engine/stars.ts`, `src/v04/engine/outcomeHooks.ts`; test `tests/v029-vq29-01.test.ts`.
- Status: ready for review.

## Cause
`repairStars` kept a page for any whole n ≥ 1, and `claimStarChest` / `acceptReview` never checked that the dungeon was ever reached. A hand-edited save with a full page at D1000 paid +3.7e98 souls; at D5000 `chestSoulsAt` overflowed to Infinity and the next load reset souls to 0 (Vera, `tests/audit-probes/vera29/save-fields.test.ts` SF1).

## Fix
- `starReach(c)`: the deepest dungeon whose page can be real, i.e. the deepest Headquarters dungeon or the best clear across runs plus one. The book is kept through an Investor Buyout, so this can't be today's dungeon list alone.
- Repair drops pages past it (`repairStars(raw, maxN)`, passed from `repairPackageA`); both claims refuse past it.
- `chestSoulsAt` and the souls added by a chest go through `finiteCap` (identity for every finite value: no balance change).

## Evidence
- New `tests/v029-vq29-01.test.ts`: 3 of 4 failed before (page kept, claim allowed, Infinity souls); the 4th (the book survives a buyout) passed before and after, guarding against over-filtering. 4/4 after.
- The 40 test files that touch stars, saves or golden fixtures: 579 passed, 1 skipped.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-final-qa-007 -->`
