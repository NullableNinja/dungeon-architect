# 20261226-claude-redesign-l5-010

- Change ID: 20261226-claude-redesign-l5-010
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (Redesign v2 Lane 5 designer)
- Task ID and branch: Redesign v2 Lane 5, urgent fix from the orchestrator · `claude/redesign-v2-lane5`
- Base commit / target branch: 79c3ed9 · hand-back to the Redesign v2 orchestrator
- Scope: docs only (`lane5/onboarding/index.html`). No `src/` or version change.
- Status: done.

## Fix
- `onboarding/index.html` threw "Unexpected identifier 's'" on load since `-007`: an unescaped apostrophe ("the D1 intro's doc 74") in the single-quoted ROOM.summary. Escaped.
- Why it slipped: my check script ran before that edit; now every lane5 page's inline script is also parsed with `node --check` (all 10 OK).

## Evidence
- `node --check` on the inline scripts of all 10 lane5 pages: OK. Headless Chromium over every onboarding state: 0 console errors.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l5-010 -->`
