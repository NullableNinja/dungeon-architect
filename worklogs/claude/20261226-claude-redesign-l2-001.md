# 20261226-claude-redesign-l2-001

- Change ID: 20261226-claude-redesign-l2-001
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, Redesign v2 Lane 2 designer (the crew rooms)
- Task ID and branch: Redesign v2 Lane 2 audit; `claude/redesign-v2-lane2`
- Base commit / target branch: 7e901f9 (v0.30.0); no PR (orchestrator session integrates)
- Scope / owned paths: `docs/proposals/redesign-v2/lane2/` (AUDIT.md, before/, audit-tools/). No `src/` change.
- Status: audit done; prototypes wait for the orchestrator's kit

## Work performed
- Played the Crew room, monster file, Tavern, Staffing plan, Arrange posts, the Dungeons-board staffing tray, the Temp Agency and the Interim Supervisor on the fresh, 3 h, 20 h and state-temps golden saves (plus a scratch copy of fresh with an interim seated; no golden save has one). 40 "before" screens in WebP.
- AUDIT.md: 36 confusions by room, taps for 8 key tasks, render cost at 4× CPU on 24, 30 and 306 monsters.
- Finding for the brief: the 20 h save has 30 monsters and 306 desks; the 306-monster state was reached with the game's own Staff every desk.

## Evidence & reproducible steps
- `npm ci && npm run build` exit 0; `npx vite preview --port 4882` (assets at `/`, not `/dungeon-architect/`).
- `node docs/proposals/redesign-v2/lane2/audit-tools/run.cjs <save> < steps` (Playwright, Chromium, 390×844, touch, DPR 1).
- `node audit-tools/perf.cjs 20h|3h`, `node audit-tools/perf300.cjs`: CDP CPU ×4, longtask observer. Numbers in AUDIT.md §3.
- Not done: physical device, 360×640.

## Outstanding decisions / defects / handoff
- Live-build bugs seen (not fixed; design phase, no src/): the disabled dock repeats "Every desk is staffed" twice; the auto-merge sheet prints "24 → 1212 leave" (missing separator); an interim seated with a `since` an hour ago shows Collect 0 · 0.
- Next: build the five prototypes from the kit (`claude/redesign-v2`).

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l2-001 -->`
