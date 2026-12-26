# 20261226-claude-redesign-l2-005

- Change ID: 20261226-claude-redesign-l2-005
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, Redesign v2 Lane 2 designer
- Task ID and branch: Redesign v2 Lane 2, the orchestrator's review round 0; `claude/redesign-v2-lane2`
- Base commit / target branch: merges `origin/claude/redesign-v2` 3637b58 (orch-003…010: LANGUAGE v1.2, the ladder, the merge map, kit promotions, glossary rows Acting supervisor and Paying post)
- Scope / owned paths: `docs/proposals/redesign-v2/lane2/`
- Status: ready for review round 1

## Work performed
- Merged the orchestrator's branch; PROJECT_LEDGER.md conflict kept both histories (orch entries, then l2).
- Fixes from orch-008: banned words on screen gone (sheet title "Staff every dungeon" → "Posts in every dungeon", "Staff" screen → "Posts", room title Staffing → Posts, "open desks" → "empty posts", "Employee #" → "crew no."); the level shows as "Lv 26" with the L1 lock chip "Level cap 175 · +25 at your next promotion" (cap = 25 × rank, MONSTER_LEVEL_CAP); tiles carry the kit's `.k-tile`; the file's hero is `.k-hero--row` with `.k-power`; the title-bar shell is the kit's `k-titled`.
- Glossary: "Fill every paying post" (orch-007).
- C7: shortened every block that ran past two lines (Posts sheet intro, drag-board status, Temp Agency cards, Tavern lines).

## Evidence & reproducible steps
- `node docs/proposals/redesign-v2/kit/tools/review.cjs`: crew 5 states, monster-file 5, staffing 5, tavern 5, temp-agency 4: fails 0, banned 0, errors 0. Remaining warnings are soft (no tomato on read-only or caught-up states, words in view, no HUD on the reveal ceremony). The generated review.md/json were not committed (orchestrator's files).

## Outstanding decisions / defects / handoff
- Lane 1 hand-off confirmation still pending.
- Tommy: P-L2-1, P-L2-2, P-L2-3.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l2-005 -->`
