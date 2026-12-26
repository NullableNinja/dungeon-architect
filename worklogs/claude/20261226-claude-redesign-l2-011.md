# 20261226-claude-redesign-l2-011

- Change ID: 20261226-claude-redesign-l2-011
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, Redesign v2 Lane 2 designer
- Task ID and branch: Redesign v2 Lane 2: the economy ladder table (doc 70, LANGUAGE §3b, draft); `claude/redesign-v2-lane2`
- Base commit / target branch: merges `origin/claude/redesign-v2` 10e978a; ledger conflict kept both histories
- Scope / owned paths: `docs/proposals/redesign-v2/lane2/` (shared/lane2-model.js, crew/, monster-file/)
- Status: ready for the orchestrator

## Work performed
- Draft rungs replaced with the economy table:
  - Level cap is 15 per dungeon to D7, then +10 a dungeon (45 at D3, 160 at D13).
  - Grades unlock common D1, uncommon D3, rare D5, epic D7, legendary D9, mythic D11, absurd D13 (gear only).
- Lock chips, all marked "draft numbers":
  - Monster file: "Level cap 45 · rises at Dungeon 4" (3h), "Level cap 15 · rises at Dungeon 2" (fresh). At D13 the chip reads "Level cap 160" with no dungeon past the table.
  - Merge tab: "<Grade> unlocks at Dungeon N" when the target grade is past the frontier.
  - Crew filter sheet: the next locked grade ("Rare unlocks at Dungeon 5" on 3h).
- The kit's K.lock now drops the separator after "at", so the chip reads "rises at Dungeon 4".

## Evidence & reproducible steps
- Playwright on file:// read the chips' text in each state: crew 3h "Rare unlocks at Dungeon 5"; monster-file fresh/3h/20h as above.

## Outstanding decisions / defects / handoff
- The table is a draft pending Tommy (doc 70).

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l2-011 -->`
