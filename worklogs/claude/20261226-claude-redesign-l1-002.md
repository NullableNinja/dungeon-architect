# 20261226-claude-redesign-l1-002

- Change ID: 20261226-claude-redesign-l1-002
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (Redesign v2, Lane 1 designer: the core loop)
- Task ID and branch: Redesign v2 Lane 1, step 3 (prototypes), room 2 of 5: Dungeons · `claude/redesign-v2-lane1`
- Base commit / target branch: merge of `origin/claude/redesign-v2` (1b333f9, the kit) into lane 1 · hand-back to the orchestrator; no PR
- Scope: docs only. `docs/proposals/redesign-v2/lane1/_shared/` (saves.js: real numbers from the golden saves read through the v0.30.0 engine; l1.js: the canvas board and helpers, an extension of the kit) and `lane1/dungeons/index.html` (kit ROOM). No src/, no package.json.
- Status: Dungeons prototype ready for the orchestrator's review; four more rooms to follow.

## What was done
- Merged the orchestrator's kit branch (ledger conflict resolved by keeping both entries in order).
- saves.js generated once by a temporary vitest script under tools/saves/ (deleted, not committed): decodeSave, threatRead, getStronger, monsterPower, roomName, dungeonName, stars on fresh/3h/8h/20h and the raid fixtures.
- Dungeons: kit hub (K.hud, K.head, K.next, K.bar), the board on one canvas, boss plates, an idle-face tray with drag and tap-to-place, Undo toasts with power deltas, a lens pop-over, sheets for boss rooms and tiles, a Defend check for empty boss posts. LANGUAGE words (post, empty post, idle, on duty; N8 odds).

## Tests
- Kit live checks at fresh / fresh-posted / 3h / 20h: C1, C5, HUD, C9, C7, A11-1, A11-2, DOM, images pass; "words in view" 80–110 is over the hub's 60 (a check, not a fail: the boss plates' names). No console errors (Playwright, file://).
- `python3 scripts/check_ledger.py --staged`.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l1-002 -->`
