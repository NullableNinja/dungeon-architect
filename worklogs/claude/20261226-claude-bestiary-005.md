# 20261226-claude-bestiary-005

- Change ID: 20261226-claude-bestiary-005
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, Bestiary + story designer
- Task ID and branch: Bestiary re-skin to Tommy's mock-ups · claude/bestiary-story
- Base commit / target branch: 914af4c / claude/bestiary-story
- Scope / owned paths:
  - docs/proposals/bestiary/** (templates, bestiary.json copy, shots);
  - docs/proposals/redesign-v2/bestiary/** (rebuilt);
  - docs/proposals/redesign-v2/{kit,reference,LANGUAGE.md}, re-taken unchanged from claude/redesign-v2 @ 2d79bd7 as the orchestrator asked;
  - docs/75 §9, PROJECT_LEDGER.md, this log.
- Status: done; head sent to the orchestrator

## Work performed
- Re-skinned both rooms to LANGUAGE §6b and kit.css §25:
  - home: K.pcard wing cards and K.footbar (Claim all · +110 gems);
  - page grid: K.tabs for the five Crew Files pages, a toolrow with an outlined tool, K.pcard monster cards (layer tag, grade tint, silhouettes for seen types) and a footer with Hire;
  - dossier: the K.detail riveted panel (raids on duty, heroes downed and grade, each shown as now → next milestone, the next layer, and one primary), with the prose kept in sheets;
  - the ceremony Claim is now the deep-red primary;
  - drill-ins use the kit's k-titled body.
- The silhouette filter is forced over §25's filter reset, so a seen-but-not-hired type stays hidden in the detail panel too.
- Cleared review.cjs banned hits in lore that shows on screen:
  - Orc department → "Labour Relations";
  - Grundel career → "Night Foreman";
  - the D7 memo → "Parking for all monsters".
- Dropped the memo letterhead icon so D13 meets the sheet image budget.

## Evidence & reproducible steps
- `node docs/proposals/redesign-v2/kit/tools/review.cjs`: bestiary 12 states, fails 0, banned 0, errors 0; story-beat 3 states, fails 0, banned 0, errors 0. Its review.json and review.md were not committed.
- `python3 -I docs/proposals/bestiary/tools/validate.py .` PASS. Playwright at 390×844: no page errors, and the sheets open.

## Outstanding decisions / defects / handoff
- [Tommy] in LANGUAGE §6b: the baked white edge on the art. The prototypes inherit it.
- Otherwise unchanged: doc 75 §12, doc 76 §8, the economy cycle length.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-bestiary-005 -->`
