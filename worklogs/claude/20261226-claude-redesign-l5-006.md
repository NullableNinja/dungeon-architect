# 20261226-claude-redesign-l5-006

- Change ID: 20261226-claude-redesign-l5-006
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (Redesign v2 Lane 5 designer)
- Task ID and branch: Redesign v2 Lane 5, orchestrator review rounds 1–2 · `claude/redesign-v2-lane5`
- Base commit / target branch: 467b9a4 · hand-back to the Redesign v2 orchestrator
- Scope: docs only (`docs/proposals/redesign-v2/lane5/`). No `src/` or version change.
- Status: ready for review.

## Review fixes
- Already in 467b9a4: menu search returns new homes (no retired names); Settings "Do Not Disturb sign" row → `../../shop/`; `superseded:` on the four reference rooms; onboarding's D1 states (boot…result) removed in favour of the post-D1 guide.
- This commit: Handbook "staffed rooms" → "rooms with crew posted", "Spend bones" → "Spend gold"; the Menu search row no longer names the retired Daily Briefing; onboarding's D1 state links to `../../intro/index.html`.

## Evidence
- Headless Chromium over handbook, menu, onboarding: 0 console errors, 0 failed checks.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l5-006 -->`
