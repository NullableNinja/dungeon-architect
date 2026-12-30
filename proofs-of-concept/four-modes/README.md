# Dungeon Architect · Four-mode proof of concept

> **For testing only. Tommy has not approved this build as the game design.** The playable examples explore how it feels to switch modes, make decisions and resume a run. Treat the layouts, economy, progression, characters, names, story, artwork placement and code as experiments.

## For Claude and other contributors

Use the [design review in PR #179](https://github.com/NullableNinja/dungeon-architect/pull/179) and Tommy’s recorded decisions for scope. If the demo differs from a decision, follow the decision. Record playtest findings separately and get Tommy’s approval before adopting any behavior. Keep the prototype outside the production build, shared assets and save migrations. Passing tests only describe this experiment.

## Play

From the `proofs-of-concept/four-modes` folder in this branch, run `python -m http.server 8080 --directory play` and visit http://localhost:8080/ in a modern browser. Keep one active tab. Saves belong to that site and browser profile. Clearing site data removes them.

Tap a landmark on the map. Use World to switch at any time. The labels show your last position. Tap the Gold counter for the armory, the flask for Test Lab, or the book for a sample incident told from both sides.

| Landmark | First experiment | Fast comparison in Test Lab |
| --- | --- | --- |
| Dungeon Defense | Roll across stitched spaces with your monster crew. Try Auto Roll, inspect where each route lands, then time an ultimate in combat. | Compare Fork · 38% HP and Fork · Full HP. Does changing the crew’s health change your decision? Try Final invasion or Rank & evolution. |
| Hero Expeditions | Take a traveler and job on a 30-day route. Roll, fight and build a set of temporary abilities. | Replay Day 12 · lightning build with two different gifts. Try Final guardian and Last chance rescue. |
| Adventurer’s Guild | Dispatch four adventurers. Watch the first legal order fire. Edit the order of the rules and dispatch again. | Try Cleric priority test, then 15 min away. Inspect the battle record and the rewards from automated play. |
| Dungeon Enterprise | Start a batch, upgrade a shop, hire a supervisor and expand to the next region. | Try Rival buyout, then Investor offer. Compare the restart against continuing to grow. |

## What persists

Defense and Expeditions wait at your current decision. A running Guild dispatch and staffed businesses can progress while you play elsewhere. Open their destinations to settle elapsed time. Away time uses normal speed and caps at 24 hours. Paused dispatches wait.

Adventure Gold buys insignias at the armory. Each rank adds one attack to heroes or monsters on their next departure. Every eight mastery XP adds one attack per character, up to five. A traveler can gain mastery in both Guild and Expeditions. Heroes can serve concurrently so one mode cannot lock the other. Enterprise keeps its original Revenue, investors and local save key. Its restart affects only the company.

The first adventure scenario or Gold grant captures one shared checkpoint. Further tests keep that same original checkpoint. **Restore adventure saves** rolls back all three adventures together, including any subsequent rewards and purchases. A running Guild party can then settle the elapsed time. The company has its own **Restore my company** control. Test Lab includes local notes and a downloadable report. Company reports and adventure reports are separate.

## A reproducible integration test

1. Start a Guild dispatch. Leave it running.
2. Leave Defense at a fork with steps remaining. Open Expeditions and stop at an ability choice.
3. Record the Gold balance. Use Test Lab to add 500 test Gold. Try a different expedition, purchase an insignia, and try an Enterprise investor restart inside its own sandbox.
4. Restore adventure saves. Check the same fork, remaining steps, unchosen ability and pre-test Gold. Then return to the Guild for elapsed-time rewards. Reopening immediately should never pay the same rewards twice.
5. Return to Enterprise and restore the company. Check the adventure saves again.

## Implementation guide

- `play/index.html` and `play/map.js` handle world navigation and the journal. Each destination has its own HTML entry and style sheet.
- `play/account.js` owns the adventure ledger, local progression and single checkpoint. `play/core.js` handles browser storage, the armory, notes, audio, common controls and scenarios. The adventure key is `da.poc.four-modes.world.1`.
- `play/defense.js`, `play/hero.js` and `play/guild.js` include deterministic models and their presentation. Each model also loads in Node. Seeded runs make speed and reload comparisons repeatable.
- `play/engine.js` and `play/game.js` run Enterprise. See ENTERPRISE.md and API.md for the economy and control details.
- `play/assets` contains illustrations, project character poses, local fonts and their licenses.
- Run `npm test` from `proofs-of-concept/four-modes` for all 40 checks. Use `node tests/switch.cjs` for integration and sprite checks or `node tests/proof.cjs` for labels and save isolation. No package installation is required.

The playtest uses a limited roster, routes, encounters and one journal vignette. It does not simulate a complete campaign. Watch for dominant abilities, stale fork choices, repeated tactics and idle income that makes active play feel unrewarding. Check real-time pacing at 1× before changing the balance.
