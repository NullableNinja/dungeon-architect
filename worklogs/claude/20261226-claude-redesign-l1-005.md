# 20261226-claude-redesign-l1-005

- Change ID: 20261226-claude-redesign-l1-005
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (Redesign v2, Lane 1 designer: the core loop)
- Task ID and branch: Redesign v2 Lane 1, round 2: Tommy's Town note, orchestrator review round 1, the D1 intro beat states · `claude/redesign-v2-lane1`
- Base commit / target branch: merge of `origin/claude/redesign-v2` a28c97e into lane 1 · hand-back to the orchestrator; no PR
- Scope: docs only, lane 1 folder: new town-a/, town-b/, _shared/town.js; town/, dungeons/, raid/, battle/, results/, README.md. No src/.
- Status: ready for the orchestrator's round 3 and Tommy's pick of a home direction.

## Changes
- Home directions (Tommy: the Town "looks tacky"): A office tower (floors are departments), B the ledger (today's page + department tabs), C the quieter street (town/, kept at the kit bar's id). Same data in _shared/town.js; each summary says why it reads less tacky (LANGUAGE §6). All have the "Ready for Dungeon 14" state (L3).
- Dungeons (review round 1): Endless Dungeon entrance card (locked before D3; the endless designer's words; draft numbers 20 h: tier D12, floor 11, ~15.6K gold); Ready for Dungeon 14 state outranking the Next card with a tab badge; "Hire more at the Tavern" links to lane2/tavern#fresh; Staff sheet links as lane2/staffing/index.html?d=<n>#<state>. "power" was already spelled out.
- Intro beat states (draft copy): raid intro.b1, intro.b1-speed, intro.b6, intro.b7 (Skip tour on the HUD, chips appear per beat, one K.coach at a time); battle intro.b1 at 1× (stand-in real log until the staged seed exists); results intro.b2, intro.b3 (safe escape, next = Hire, [Tommy] nothing stolen in D1), intro.b9 (D1 clear, Acting supervisor, Collect); Dungeons intro.b11 (Ready for Dungeon 2). Intro party names left as "staged … (draft)" rather than invented.
- F-18 (Town sideways shift): not reproduced on the local v0.30.0 build (no save, 3h, 20h; open, Walk right ×4, a CDP touch swipe): scrollWidth 390 = innerWidth, scrollX 0.

## Tests
- review.cjs at a28c97e rules: battle 5, dungeons 6, raid 13, results 8, town 6, town-a 6, town-b 6 states — fails 0, banned 0, errors 0 (review.json/md deleted).
- Playwright screenshots of the new states checked by eye.
- `python3 scripts/check_ledger.py --staged`.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l1-005 -->`
