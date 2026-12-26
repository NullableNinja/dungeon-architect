# 20261226-claude-redesign-l1-006

- Change ID: 20261226-claude-redesign-l1-006
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (Redesign v2, Lane 1 designer: the core loop)
- Task ID and branch: Redesign v2 Lane 1, round 3: the orchestrator's round-2 folder mapping and the D1 intro final (doc 74) · `claude/redesign-v2-lane1`
- Base commit / target branch: lane 1 at b4a3af5 · hand-back to the orchestrator; no PR
- Scope: docs only, lane 1 folder. No src/.
- Status: ready for review.

## Changes
- Home folders follow the orchestrator's mapping: town-a = a quieter street (was town/), town-b = office tower (was town-a), town-c = the ledger (was town-b). `town/` is now a redirect to the current pick (A) that keeps the state hash (the kit bar's id). Summaries and cross-links relabelled.
- D1 intro (doc 74 final): one boss room (the Heart) at roll 12 in the intro raid states; Speed at 2×; "Tour N of 12" on the raid HUD; shipped story party names (The Unpaid Investigators, The Pocket Patrol, the rematch, The Platinum Inspectors with Dame Terribly Professional); Mosswick Dampwell, Acting supervisor; D1 escapes use the FILED stamp and show no stars or star ladder; Dungeons intro.b11 shows only the Heart, "Cleared · Mosswick Dampwell earns" and the Ready words "Your crew out-powers its boss ×1.3".
- The orchestrator's round-2 words (bones, manager, Daily Briefing, Case Files, desk) were already fixed in c989211/b4a3af5; the Dungeons Endless card, K.ready and Staff-sheet links were done in b4a3af5.
- A10 (results sideways after a loss): not reproduced on the local v0.30.0 build (3h and 8h loss statements: scrollWidth 390, scrollX 0, also with Get stronger opened and closed).

## Tests
- review.cjs: battle 5, dungeons 6, raid 13, results 8, town (redirect → A) 6, town-a 6, town-b 6, town-c 6 states — fails 0, banned 0, errors 0 (review.json/md deleted).
- Playwright screenshots of raid intro.b6, results intro.b3, dungeons intro.b11 checked by eye.
- `python3 scripts/check_ledger.py --staged`.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l1-006 -->`
