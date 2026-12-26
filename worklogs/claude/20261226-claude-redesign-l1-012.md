# 20261226-claude-redesign-l1-012

- Change ID: 20261226-claude-redesign-l1-012
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (Redesign v2, Lane 1 designer: the core loop)
- Task ID and branch: the lead's request: build town-a4 to Tommy's mock and make the mock the art request's primary reference · `claude/redesign-v2-lane1`
- Base commit / target branch: lane 1 at d7be0fa (plus merges of claude/redesign-v2) · hand-back to the lead (@parent); no PR
- Scope: docs only: new `lane1/town-a4/` (index.html, six shots), `lane1/_shared/street4.css`, `lane1/reference/tommy-chatgpt-street-mock.webp` (a WebP copy of the PNG on claude/focused-ptolemy-0g8hln at 8854868), `TOWN_ART_REQUEST.md`, README. No src/, no tools/, no art-source changes (the masters are only referenced).
- Status: done; layout built, art pending the repaint.

## What was done
- town-a4: one place per screen (scroll-snap slots at 78% width, neighbours peek in), arrows with a to-do count each way, swipe, arrow keys; head with district, n of N and to-dos; Directory sheet (rows jump to the place); place card with name, status, second line and Go in; takings with Collect on the Dungeons card; HUD "+" (opens the wallet). States fresh, 3h, 20h, ready, caught, intro.b4 from town.js real data.
- Scene: edge-free masters for facades, lamp, road and bunting; dusk sky; two back rows of facades as the skyline with lit windows and CSS chimney smoke; haze; kerb; wet cobbles with each facade's flipped reflection and warm pools.
- TOWN_ART_REQUEST.md: the mock is the primary style reference (the mock wins on conflict); facades 560–720 × 900 framed for one per screen, full scene pieces on transparent, no headroom, emblem and door boxes instead of the sign plate, chimney-smoke part, bunting tile with a sag, single-head lamp, a mock side-by-side in acceptance; the prompt opens the mock and town-a4 first.

## Tests
- review.cjs over lane1: town-a4 6 states, fails 0, banned 0, errors 0 (all other lane rooms unchanged at 0).
- Playwright flow: arrows step 1 → 2 → 3 and update the head and card; a swipe moves one place; Directory → Memo jumps; the end lot reads "Temp Agency opens after Dungeon 3"; Collect moves the HUD 410 → 7,834 gold, 1 → 26 souls; no page errors.
- `python3 scripts/check_ledger.py --staged`.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l1-012 -->`
