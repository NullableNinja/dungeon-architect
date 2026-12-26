# 20261226-claude-redesign-l2-009

- Change ID: 20261226-claude-redesign-l2-009
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, Redesign v2 Lane 2 designer
- Task ID and branch: Redesign v2 Lane 2: round 2 follow-ups; `claude/redesign-v2-lane2`
- Base commit / target branch: 20261226-claude-redesign-l2-008
- Scope / owned paths: `docs/proposals/redesign-v2/lane2/shared/lane2-model.js`
- Status: done pending phase 3

## Work performed
- Draft grade rungs now match lane 3: common D1, uncommon D2, rare D3, epic D5, legendary D7, mythic D10, absurd D13.
- Checked: the monster file's bottom-bar Defend is the full tomato whenever its primary is a paper button ("Move <name>"), from -008.

## Evidence & reproducible steps
- Playwright on file://: monster-file 3h and the Merge tab both render `ds-defend ds-press` (not compact). The lock chip reads "Level cap 45 · rises at · Dungeon 4".
- No golden-save state reaches a grade lock in the Merge tab: every triple's target grade is already unlocked at its frontier. The chip appears only when the target's dungeon is past the frontier.

## Outstanding decisions / defects / handoff
- Kit: `K.lock(what, n)` adds " · " before "Dungeon n", so "rises at" reads "rises at · Dungeon 4". Reported to the orchestrator.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l2-009 -->`
