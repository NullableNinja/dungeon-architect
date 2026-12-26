# 20261226-claude-redesign-l5-001

- Change ID: 20261226-claude-redesign-l5-001
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (Redesign v2 Lane 5 designer: side games and help)
- Task ID and branch: Redesign v2 Lane 5, rooms competitor-analysis, special-projects, board-meetings, divisions, menu, settings, handbook, onboarding · `claude/redesign-v2-lane5`
- Base commit / target branch: 7e901f9 (v0.30.0) · hand-back to the Redesign v2 orchestrator (kit from `origin/claude/redesign-v2` 6ada89b, not merged; only `lane5/` is committed here)
- Scope: docs only. No change to `src/`, `package.json` or gh-pages.
- Status: in progress (first room ready for review).

## This commit
- `docs/proposals/redesign-v2/lane5/_audit/competitor-analysis/`: the "before" audit of v0.30.0 (FINDINGS.md, 23 screenshots at 390×844).
- `docs/proposals/redesign-v2/lane5/competitor-analysis/index.html`: the v2 prototype, built on the orchestrator's kit (K.hud, K.titlebar, K.sheet, K.next, ds-*/k-* classes). Nine states (locked, first visit at 20 h, chapter 4 at 40 h, walk/roll, event, level up, Field Report, Intelligence Division, briefs) plus the dossier, agent, Contract Terms and Hall of Records sheets. Before/after toggle against the audit screenshots.

## Evidence
- Live build: `npm ci && npm run build` on 7e901f9, `npx vite preview --port 4885`; Playwright at 390×844 touch on `fresh`, `3h`, `20h`, `v022-40h`, `v022-visit-*`, `v022-intel-agents`. CPU 4× throttle via CDP for long tasks.
- Before: start a visit 5 taps + a scroll; agent sheet 464 DOM nodes; Field Report open 154 ms longest task; Auto 4× visit 185 ms, 59 fps.
- Prototype check (headless Chromium, every state): 0 console errors, 0 missing files; kit live checks pass on C5, HUD, C9, A11-1 and A11-2 in every state; word counts over the board budget on the list-like tabs (Intel, Briefs) are noted.
- Found a copy bug in the live build: the Field Report prints a raw ID ("Arcane Memo hit chimera_liaison for 128").

## Risks / open
- The kit has no layout helper for a title bar (`.ds-titlebar` is absolute); the prototype adds `.l5-titled`/`.l5-nobar` with tokens only. Reported to the orchestrator.
- Overtime is provisionally handed to the Endless Dungeon designer (claude/endless-pvp); awaiting the orchestrator's confirmation.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l5-001 -->`
