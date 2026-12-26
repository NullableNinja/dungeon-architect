# 20261226-claude-redesign-l5-003

- Change ID: 20261226-claude-redesign-l5-003
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (Redesign v2 Lane 5 designer)
- Task ID and branch: Redesign v2 Lane 5 · `claude/redesign-v2-lane5`
- Base commit / target branch: baa76d4 · hand-back to the Redesign v2 orchestrator
- Scope: docs only (`docs/proposals/redesign-v2/lane5/`). No `src/` or version change.
- Status: in progress.

## This commit
- `divisions/index.html`: Divisions list (locked, 20 h), the Postal sheet and board, Item Audit setup, a floor and the report.
- `menu/index.html`: the Menu sheet as the help hub (search for rooms and rules, the "What should I do next?" card, quick Text size / Sound / Motion, three destinations); fresh, 3 h, 20 h and a search state.
- `settings/index.html`: six groups of 56 px rows, a self-previewing Motion control, device status as yes/no rows, a typed confirm for "Start a new company"; befores from the help audit's screenshots (pushed with the help room).
- One [Tommy] note in Divisions: the Item Audit's unlock copy ("first level 100 item") disagrees with the engine (any item).

## Evidence
- Headless Chromium over every state: 0 console errors, 0 missing files after replacing one wrong art path; kit checks pass on C5, HUD, C9, A11-1, A11-2.
- Live copy bug recorded: Settings shows "Compare this with the latest release Claude announces…" (V04App.tsx:564), an internal tool name in player copy.
- Item Audit mastery read from `engine/forge.ts` (stats use level + mastery), so "+1 mastery = one level higher" is the real rule.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l5-003 -->`
