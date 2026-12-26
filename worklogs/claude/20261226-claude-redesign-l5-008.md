# 20261226-claude-redesign-l5-008

- Change ID: 20261226-claude-redesign-l5-008
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (Redesign v2 Lane 5 designer)
- Task ID and branch: Redesign v2 Lane 5, orchestrator review round 3 · `claude/redesign-v2-lane5`
- Base commit / target branch: 80c3858 · hand-back to the Redesign v2 orchestrator
- Scope: docs only (`docs/proposals/redesign-v2/lane5/`). No `src/` or version change.
- Status: done pending the orchestrator's phase 3.

## Fixes
1. One title per screen (LANGUAGE §5): the Memo and the Handbook (contents, page, A–Z) drop the room head under the title bar; the one-line why is the first body line; the A–Z's title bar says "Everything, A to Z"; the Handbook page's question is an h2 in the body. Settings already had a single title.
2. Directive copy: "Staff XP" → "Crew XP" in the Memo (and in the superseded Board Meetings room).
3. Item Audit: the Handbook gains "What is an Item Audit? · Opens with your first level-100 item · in the Forge" (unlocks.ts:126, confirmed by Lane 3); the superseded Divisions room drops its now-wrong [Tommy] note and says the same.

## Evidence
- Headless Chromium over memo, handbook, board-meetings, divisions: 0 console errors, 0 failed checks.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l5-008 -->`
