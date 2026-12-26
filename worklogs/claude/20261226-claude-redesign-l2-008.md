# 20261226-claude-redesign-l2-008

- Change ID: 20261226-claude-redesign-l2-008
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, Redesign v2 Lane 2 designer
- Task ID and branch: Redesign v2 Lane 2: the remaining round 0 and round 1 items; `claude/redesign-v2-lane2`
- Base commit / target branch: 20261226-claude-redesign-l2-007
- Scope / owned paths: `docs/proposals/redesign-v2/lane2/`
- Status: ready for review round 2

## Work performed
- The ladder (LANGUAGE §3b L1), with draft rungs from the orchestrator's update 1 (until the economy table lands). Level cap is about 15 per dungeon; grades unlock common at D1, uncommon D2, rare D3, epic D4 and so on.
  - The monster file shows "Level cap 45 · rises at Dungeon 4" on 3 h, and "195 · Dungeon 14" on 20 h, marked "draft numbers".
  - The Merge tab shows "<Grade> unlocks at Dungeon N" when a merge would pass the grade unlocked so far.
- Defend: the full tomato tab wherever the room has no tomato of its own (monster file without a primary; Crew when caught up). The compact tab is kept only when the dock holds the tomato.
- Words: sheet title "Fill every post" (Crew, hand-off); the reveal says "Hire #25"; the Tavern link reads "Posts sheet".
- C7: the Posts room opens on one line ("13 of 35 posts filled"); the rule moved into its "?" sheet. Temp Agency: "Temps: 70% strength · no levels · no gear".

## Evidence & reproducible steps
- `node docs/proposals/redesign-v2/kit/tools/review.cjs`: crew 5, monster-file 5, staffing 5, tavern 5, temp-agency 4 states; fails 0, banned 0, errors 0 (generated review files not committed).

## Outstanding decisions / defects / handoff
- Replace the draft ladder rungs with the economy designer's table when it lands (claude/economy-v2).
- Tommy: P-L2-1, P-L2-2, P-L2-3.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l2-008 -->`
