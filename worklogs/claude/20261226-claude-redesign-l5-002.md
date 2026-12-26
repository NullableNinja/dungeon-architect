# 20261226-claude-redesign-l5-002

- Change ID: 20261226-claude-redesign-l5-002
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (Redesign v2 Lane 5 designer)
- Task ID and branch: Redesign v2 Lane 5 · `claude/redesign-v2-lane5`
- Base commit / target branch: 6456be2 · hand-back to the Redesign v2 orchestrator
- Scope: docs only (`docs/proposals/redesign-v2/lane5/`). No `src/` or version change.
- Status: in progress.

## This commit
- Audits (a sub-agent's read-only walk of v0.30.0, checked by me): `_audit/special-projects/`, `_audit/board-nemesis/`, `_audit/divisions-audit/` (FINDINGS.md and 55 screenshots).
- Prototypes on the kit: `special-projects/index.html` (7 states: locked, hub, rolling, milestone crate, result, no approvals, after a buyout) and `board-meetings/index.html` (7 states: locked, envelope, letter, open letter waiting, directive in force, Nemesis wall, Nemesis returns).
- Competitor Analysis: `.ds-bar` fills now draw (the kit's bar scales `--v`; the room sets width) and bars are block-level.
- One rule proposal, marked [Tommy] in the Special Projects notes: scale the raider's HP to three laps of damage (or add 150%/200% milestones). At 20 h a run ends in ~8 rolls in lap 1.

## Evidence
- Headless Chromium over every state: 0 console errors, 0 missing files; kit checks pass on C5, HUD, C9, A11-1, A11-2; C1 "check" (0 tomato) only where a sheet or popup is the reading surface.
- Live before: Takeover start 165 ms / 1,419 DOM nodes (a second board over Home); Board Meeting tile 137 ms.
- Live bug recorded: an opened, undecided Board letter disappears from the HQ tile ("0 envelopes") and the in-tray.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l5-002 -->`
