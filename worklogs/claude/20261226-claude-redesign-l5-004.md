# 20261226-claude-redesign-l5-004

- Change ID: 20261226-claude-redesign-l5-004
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (Redesign v2 Lane 5 designer)
- Task ID and branch: Redesign v2 Lane 5 · `claude/redesign-v2-lane5`
- Base commit / target branch: e8951ec · hand-back to the Redesign v2 orchestrator
- Scope: docs only (`docs/proposals/redesign-v2/lane5/`). No `src/` or version change.
- Status: in progress (all eight rooms built; the help audit's findings follow).

## This commit
- `handbook/index.html`: question-first chapters, one search for rules and rooms, an answer-first page with "Go there", locked topics that say when, Everything A–Z with LANGUAGE §2 place names.
- `onboarding/index.html`: the first 20 minutes as six one-line steps (boot, a party arrives, roll, fork, result, first hire) plus "after the guide". The 274-word Incident Report (AUDIT F-01) becomes a 25-word popup; memos queue behind the result.
- Page facts are from `src/v04/content/handbook.json`, docs/58 §9.1 (Intel sources) and the live first raid (Repelled, +270 gold, +2 souls, 1 gear; 2 of 3 stars).

## Evidence
- Headless Chromium over every state: 0 console errors, 0 missing files; kit checks pass on C5, HUD, C9, A11-1, A11-2.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l5-004 -->`
