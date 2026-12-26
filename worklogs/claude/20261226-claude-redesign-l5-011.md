# 20261226-claude-redesign-l5-011

- Change ID: 20261226-claude-redesign-l5-011
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (Redesign v2 Lane 5 designer)
- Task ID and branch: Redesign v2 Lane 5, re-skin to Tommy's mock-ups (LANGUAGE §6b, kit 2d79bd7 §25) · `claude/redesign-v2-lane5`
- Base commit / target branch: 23813f5 · hand-back to the Redesign v2 orchestrator
- Scope: docs only (`docs/proposals/redesign-v2/lane5/`). No `src/` or version change.
- Status: ready for review.

## This commit
- Kit §25 restyles every room automatically (paper panel on a dark frame, cream HUD pills, display titles, deep-red primary, dark bar). Room-level changes on top:
  - Memo: goals are gold-framed rows (`--gold-frame`), a filed goal drops its frame; the long title fits the title bar on one line.
  - Settings: tools (Back up first, Load a code) use `.ds-btn--outline`.
  - Handbook: questions are cream rows.
  - Where did it go?: the "kept" line no longer names the retired Case Files.
- Onboarding coach marks and Menu unchanged (already paper + display titles).

## Evidence
- `node docs/proposals/redesign-v2/kit/tools/review.cjs`: all 10 lane5 rooms 0 fails, 0 errors. Banned-word hits remain only in the superseded reference rooms and in "Where did it go?" (whose job is to name the retired rooms: Bones, Daily Briefing).
- Headless Chromium over memo, settings, handbook, moved: 0 console errors.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l5-011 -->`
