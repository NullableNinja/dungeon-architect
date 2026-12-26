# 20261226-claude-monetize-008

- Change ID: 20261226-claude-monetize-008
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (monetization and platform planner, for the lead)
- Task ID and branch: Redesign v2 review round 3: shop/ becomes the Store inside the Treasury · `claude/monetization`
- Base commit / target branch: 2bce2ff (monetize-007) · for the orchestrator's phase 3 pull; no PR
- Scope / owned paths: `docs/proposals/redesign-v2/shop/index.html`, `docs/73_MONETIZATION_AND_PLATFORM.md` §9, the kit + LANGUAGE.md + ROOMS.md refreshed from `origin/claude/redesign-v2` 9733596 (byte-identical, without `kit/before/`), PROJECT_LEDGER.md, this log
- Status: ready for review

## Work performed
- The orchestrator's round 3 review found no failing check but a cross-lane clash: lane 3 already owns the Treasury room. shop/ is now the **Store**, a drill-in with a "‹ Treasury" back linking to `../lane3/treasury/index.html#20h`. The repeated room head is gone (LANGUAGE §5: show the title once); the fairness line stays as the first body line. The title bar follows the kit README's drill-in shell (a sibling of the HUD, with `k-titled` on the body host). The ceremony button reads "Back to the Store".

## Evidence & reproducible steps
- Playwright over all five states and the sheets: 0 page errors; C1 one tomato and HUD 52 px · 2 stubs pass in every state; words in view 109 against 80 (accepted warning). Screenshot checked: the title bar sits under the HUD with no overlap.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-monetize-008 -->`
