# 20261226-claude-redesign-l1-004

- Change ID: 20261226-claude-redesign-l1-004
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (Redesign v2, Lane 1 designer: the core loop)
- Task ID and branch: Redesign v2 Lane 1, step 5: follow LANGUAGE v1.2 and the ROOMS.md hand-offs · `claude/redesign-v2-lane1`
- Base commit / target branch: merge of `origin/claude/redesign-v2` (6ff66eb: LANGUAGE v1.2, kit fixes, review round 1) into lane 1 · hand-back to the orchestrator; no PR
- Scope: docs only, lane 1 folder: results, town, dungeons, raid, battle, README. No src/.
- Status: ready for the orchestrator's round 2.

## Changes
- Results: bones removed (fold into gold); Petty Cash state and envelopes removed (moved to live events); "Acting supervisor"; Equip best; the fresh statement's quote is now Garran's real line from the live brief (a draft line of mine used a banned word and was not real copy).
- Town: Daily Briefing + Case Files → one Memo from the Board building; bones gone from the Forge line; quiet Nunito labels instead of brush sign-boards; at most three badges on screen (none on the bar); the badge-dot strip removed (LANGUAGE §6 "tacky").
- Dungeons: cross-dungeon posting ("22 empty posts in D1 and D2") opens lane 2's shared Staff sheet `#d=3`; power with K.num suffixes; no "Staff" on controls.
- Raid: first-raid tip as one K.coach line; a reserved Roll ×1 chip (live-events roll multiplier, Red Tape) linking to events/; k-nobar shell; "earns gold" on the Air Vent build card.
- Battle: k-nobar shell.

## Tests
- `node docs/proposals/redesign-v2/kit/tools/review.cjs` (v1.2 banned list): lane1 battle 4, dungeons 4, raid 9, results 5, town 5 states — fails 0, banned 0, errors 0. review.json/md deleted (outside lane 1).
- `python3 scripts/check_ledger.py --staged`.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l1-004 -->`
