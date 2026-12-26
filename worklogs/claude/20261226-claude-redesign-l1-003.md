# 20261226-claude-redesign-l1-003

- Change ID: 20261226-claude-redesign-l1-003
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (Redesign v2, Lane 1 designer: the core loop)
- Task ID and branch: Redesign v2 Lane 1, steps 3–4: the other four rooms and the cross-room flow · `claude/redesign-v2-lane1`
- Base commit / target branch: lane 1 after `-002` · hand-back to the orchestrator; no PR
- Scope: docs only. New `lane1/town/`, `lane1/raid/`, `lane1/battle/`, `lane1/results/` (kit ROOM pages), `lane1/_shared/battles.js` (real fight logs), `lane1/README.md` (the hand-back summary). No src/, no package.json, no gh-pages.
- Status: all five Lane 1 rooms ready for the orchestrator's review.

## What was done
- Raid (board): status = party HP + goal, one alarm clock with the three boss rooms and the engine's odds on LANGUAGE N8's scale; canvas board with a walking pawn and a die; forks as a choice card with both routes drawn and "Good for you / Good for them" tags; card shrine, build permit and memo as sheets; autopilot sheet; speed pop-over; Leave in the ⋯ menu with its consequence; the first raid starts from a folder card (Defend → Roll).
- Battle (board): real `battle.events` played event by event (fresh first-raid Mini-boss, raid-battle room fight, raid-build played on to the D2 Mini-boss, the 40 h Lord raid with Walkout and Audit incidents); HP numbers per unit, team totals, stake line, incidents only when warned, result card with what/why/next.
- Results (ceremony → summary): C10 order; the biggest fix is Get stronger's row 1; named stars; one progress block; Petty Cash envelopes with the odds ladder; the stop cue on a clear; the bar hidden.
- Town (hub): only open places on the street, the rest folded into one sign; one takings envelope with one Collect; one Next card with "+N more"; place names per LANGUAGE §2.
- battles.js and the first-raid numbers: a temporary vitest script under tools/saves/ drove the engine (startRaid, rollDie, choosePath, pickOffer, chooseMemo, chooseBuild, resolveRaidBattle) and was deleted, not committed.

## Tests
- `node docs/proposals/redesign-v2/kit/tools/review.cjs`: lane1 battle 4 states, dungeons 4, raid 9, results 6, town 5 — fails 0, banned words 0, console errors 0 (review.json/md were generated outside lane 1 and deleted, not committed).
- Remaining live-check notes (checks, not fails): words in view over the type budget on some states; C7 one long block on the first-raid folder card and the statement.
- Playwright screenshots of every room checked by eye at 390×844 (file://).
- `python3 scripts/check_ledger.py --staged`.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l1-003 -->`
