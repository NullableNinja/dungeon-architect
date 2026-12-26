# 20261226-claude-redesign-l1-001

- Change ID: 20261226-claude-redesign-l1-001
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (Redesign v2, Lane 1 designer: the core loop), a session created by the Redesign v2 orchestrator
- Task ID and branch: Redesign v2 Lane 1, step 1 (audit) · `claude/redesign-v2-lane1`
- Base commit / target branch: `7e901f9` (v0.30.0 live record) · hand-back to the orchestrator; no PR
- Scope: docs only. New `docs/proposals/redesign-v2/lane1/_audit/` (AUDIT.md, before/*.webp, perf-before*.json). No src/, no package.json, no gh-pages.
- Status: audit done; prototypes wait on the orchestrator's kit (`claude/redesign-v2` not on the remote yet at the time of this commit).

## What was done
- `npm ci && npm run build` (OK), `npx vite preview --port 4881`.
- Played a brand-new company for one full raid at 390×844 (Town → Tavern → hire → Dungeons → staff the mini-boss → Defend → Incident Report → raid with two forks, two card shrines, a lost mini-boss fight → final boss → win statement).
- Scripted captures (Playwright, pre-installed Chromium, touch, isMobile) of 3h, 8h, 20h and the raid fixtures: statement, details, Get stronger, Dungeons board, staff sheet, Office, break room, Town, Incident Report, raid board, autopilot sheet, party file, legend.
- Render cost: DOM nodes and the longest task at 4× CPU (CDP throttling + longtask observer).
- Screenshots converted to WebP (390 px wide, q72) to keep the repo light: 64 files, 2.0 MB.

## Findings (summary; full list in AUDIT.md)
- The start-raid button (Open the doors) is below the fold on every save (y ≈ 1,213 px).
- Three clocks on the raid HUD for one alarm; the forecast seal has no legend.
- A lost boss fight mid-raid is never stated; a Card Shrine covers it.
- The loss statement's one-tap fix disagrees with Get stronger.
- Competing tomato buttons on the staff sheet, statement (+ nav Defend), the 20 h board and the away sheet.
- Dungeons board: 505–816 DOM nodes, longest task 252–365 ms at 4× (the heaviest screen of the loop).

## Tests
- Docs-only. `python3 scripts/check_ledger.py --staged`.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l1-001 -->`
