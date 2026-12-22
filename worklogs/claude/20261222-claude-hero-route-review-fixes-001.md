# 20261222-claude-hero-route-review-fixes-001

- Change ID: 20261222-claude-hero-route-review-fixes-001
- Date/time (timezone): 2026-12-21 18:57 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: HERO-ROUTE (DEC-036); claude/focused-ptolemy-0g8hln
- Base commit: 326b2c5
- Status: see ledger entry

## Work performed
- Independent whole-branch review: no critical findings; legacy battle equivalence confirmed across 2,442 settled battles. Fixed: hero preview/odds now only while a hero is pending or walking (not in review after a fight); battle theatre opens only for guarded rooms and the King (routeFightOpen); fork names upper/lower to match the drawing; workshop builds close the sheet only after a successful tapped-square build (afterBuildAt). Ruled out #5 (stale build square) as unreachable: the sheet is a modal dialog and every close path clears it. Deferred minors #6-#9 listed in the work log.

## Evidence & reproducible steps
- Four new failing tests turned green; full suite 211/211; tsc and vite build OK; browser: tapped-square build lands on B2 and closes the sheet; full 15-incident browser shift with no page errors.

## Outstanding decisions / defects / handoff
- Republish to Pages and re-verify live.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-hero-route-review-fixes-001 -->`

## Deferred minors (from review, not fixed in this pass)
- Stale room selection after removing that room gives "Only path rooms can be placed on the floor."
- Support build option label shows the internal room id; doctrine card still says "then you roll as usual"; trap offer labels name the square at offer time and go stale if the room is moved while the card is open.
- Roster ATK display omits the route-only +1 home-turf bonus; the Dungeon sheet path list is in build order, not walk order.
- No populated-journal schema-6 fixture test (risk covered by the reviewer's legacy equivalence run).
