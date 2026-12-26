# 20261226-claude-redesign-l1-013

- Change ID: 20261226-claude-redesign-l1-013
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (Redesign v2, Lane 1 designer: the core loop)
- Task ID and branch: the orchestrator's re-skin round (Tommy's mock-ups, kit §25) · `claude/redesign-v2-lane1`
- Base commit / target branch: lane 1 at abedc49; kit, reference/ and LANGUAGE.md taken from claude/redesign-v2 at 2d79bd7 · hand-back to the orchestrator; no PR
- Scope: docs only: kit, reference/ and LANGUAGE.md re-taken unchanged from 2d79bd7; lane1 `town-a4/` → `town-d/` (town-a4 and town forward to it); `_shared/street4.css`; dungeons, raid, battle and results restyled; TOWN_ART_REQUEST.md paths; README. No src/, no tools/ change.
- Status: done.

## What was done
- town-d: kit street pieces (.k-arrow, .k-place, .ds-btn--outline), display face for the head and place name, no "+" on the HUD pills (§6b), Defend as the dark tab; links to reference/tommy-chatgpt-town-street.png (identical to the PNG on claude/focused-ptolemy-0g8hln; my WebP copy removed). Shots regenerated.
- dungeons: Next button → deep-red primary; outlined lens; board top inset measured from the Endless card; run plates placed inside the board area; the plate's power suffix no longer wraps.
- raid: paper status and dock; outlined Autopilot / Multiplier / Speed; gold-framed fork and shrine cards; the back pill readable on the new cream.
- battle: paper stake and team strips; outlined Speed and Skip to the result.
- results: outlined Details and Get stronger.

## Tests
- review.cjs over every room (lane1 rows reported in the hand-back): fails 0, banned 0, errors 0.
- Visual pass at 390×844: town-d fresh/3h/20h/ready/Directory; dungeons fresh/3h/20h/ready; raid roll/fork/pick/event/intro.b1; battle fresh; results fresh/20h after the reveal.
- `python3 scripts/check_ledger.py --staged`.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l1-013 -->`
