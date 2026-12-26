# 20261226-claude-redesign-l1-007

- Change ID: 20261226-claude-redesign-l1-007
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (Redesign v2, Lane 1 designer: the core loop)
- Task ID and branch: Redesign v2 Lane 1, round 3 notes from the orchestrator (9733596) and LANGUAGE @ 0657917 · `claude/redesign-v2-lane1`
- Base commit / target branch: merge of `origin/claude/redesign-v2` 0657917 into lane 1 · hand-back to the orchestrator; no PR
- Scope: docs only, lane 1 folder. No src/.
- Status: ready for review.

## Changes
- Glossary: the mini-boss room "Supervisor on Duty" → **Duty Office** (L1.room, battles.js): Dungeons plates, the boss-room sheet and the battle header.
- Decisions approved by the orchestrator: Auto-pick + the visible Auto-continue stop rule, the N8 odds mapping, Petty Cash out of the statement — moved from [Tommy] proposals to "changed" in the raid notes and the README.
- D1 intro alignment: locked places are hidden (not greyed) in the fresh and intro states of all three home directions; new `intro.b4` Town state (only the Tavern lit; HQ and Crew tabs hidden via K.bar hide).
- LANGUAGE 0657917 words: the raid's reserved event chip is "Multiplier ×1" (Multiplier ×2 / ×5, paid with Red Tape); the Memo line reads "Today's Job waiting".
- Checked: no lane 1 screen has a title bar plus a repeated room head (§5 one title).

## Tests
- review.cjs: battle 5, dungeons 6, raid 13, results 8, town 7, town-a 7, town-b 7, town-c 7 states — fails 0, banned 0, errors 0 (review.json/md deleted).
- `python3 scripts/check_ledger.py --staged`.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l1-007 -->`
