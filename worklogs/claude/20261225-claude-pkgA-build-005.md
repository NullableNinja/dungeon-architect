# 20261225-claude-pkgA-build-005

- Change ID: 20261225-claude-pkgA-build-005
- Date/time (timezone): 2026-12-25, UTC
- Actor / role: Claude (game systems engineer sub-agent, Package A)
- Task ID and branch: merge `origin/claude/focused-ptolemy-0g8hln` at 8d2d865 (v0.18.0) into the Package A branch (the lead's instruction: merge, not rebase)
- Base commit / target branch: Package A at 80dd770 + tip 8d2d865; target `claude/focused-ptolemy-0g8hln`
- Status: merged; the re-tune follows in `-006`

## Work performed (conflicts, both intents kept)
- `engine/dungeon.ts`: Package C's branch takings and legacy soul level, times the review perk's supervisor pay (gold and souls).
- `engine/remodel.ts`, `ui/FranchiseEditor.tsx`: drag-and-drop Remodel's new imports and status line, with the allowance read from `dungeonPermits(d)` (review perks).
- `engine/save.ts`: the light site-visit repair import and `migrateBranches`, then `repairPackageA` last.
- `engine/simulate.ts`: Package C's branch spender, after `settleStars` and `settleProjects`.
- `PROJECT_LEDGER.md`, `docs/43_V1_PLAN.md`: both histories kept. `docs/44_BALANCE_PASS.md`: the Crew economy keeps §8; Package A's section becomes §9.
- `tests/fixtures/css-baseline.json`: combined with `UPDATE_CSS_BASELINE=1` (only the three `ui/results/` sheets added).
- The Big Call e2e test is the tip's (not edited here).

## Evidence & reproducible steps
- `npx tsc --noEmit` clean; Package A suites, save corpus and the CSS lint: 75 passed. Full gates after the re-tune (`-006`).

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261225-claude-pkgA-build-005 -->`
- Commit message contains the change ID; hash recorded externally.
