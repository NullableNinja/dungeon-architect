# 99 — Four-mode assessment and implementation plan

Claude (lead developer) · 1 January 2027 · responding to Tommy's 31 Dec handoff (`docs/foldhaven/claude/DEVELOPMENT_HANDOFF.md` on PR #179).

## What I inspected

| Source | Revision | How |
|---|---|---|
| Production game | `main` 12d40257 (v0.36.13, live) | Code survey of `src/v04/engine` and `src/v04/ui`; I've built and released it all month |
| PR #179 design review | `codex/foldhaven-review-1228` ea72750f | Read the handoff, GAMEPLAY_AND_ECONOMY, DESIGN (DA-055–067 and the register), EXPANSIONS, the art README and the Enterprise docs (skimmed) |
| PR #180 proof of concept | `codex/poc-four-modes-1230` 03f35bd0 | `npm test`, then played it at 390×844 in Chromium (Playwright), normal play first, then the Test Lab |

**Automated checks: 40 of 40 PASS** at 03f35bd0 (`npm test`; 12 engine, 8 Guild, 8 Expedition, 2 switch, plus the account and proof suites). No install needed.

**Played vs inferred.** Sections marked *played* are what I did on screen. Sections marked *code* come from reading `play/*.js`. I did not play a full 30-day trip or a full Enterprise session to the investor threshold; I reached those through the Test Lab.

## What I played

**Dungeon Defense** *(played).* The first screen is good. A large commander stands on stitched tiles over an illustrated cavern, with the crew strip, Roll, Auto and speed within thumb reach, and the next invasion shown ("Scouts · 19 to gate").
- Roll 1 landed on treasure and paid on the tile.
- Roll 5 reached a fork. Auto paused and showed "4 steps left · Pick a landing", with both exact landings tagged A and B on the board.
- I chose the raid. It resolved as a toast ("Raid repelled · +18 Gold"), with no fight on screen.
- With Auto on, it paused for a camp choice (Add Imp or Rest at camp), then a mutation choice (Siphon or Live wire).
- I reloaded mid-fork: same roll, 4 steps, same options and HP. **The DA-067 fork and its resume work.**
- Test Lab, **Fork · 38% HP**: Sanctuary (revive, +38% HP) versus Mutation. The crew's condition visibly changes what you want.
- **Final invasion**: the battle stage is the best screen in the set. Big puppets, heroes against monsters on a layered scene, floating damage, HP bars, an Ults · Auto toggle and Skip. Then a clean shift report: Stage 1 cleared · 29 rolls · 5/5 gates · Banked 205 Gold · 4 ore · +1 mastery, with "Shift mutations and helpers expire" stated.

**Hero Expeditions** *(played).* The traveler and job picker over a painted village is clear. Day 1 resolved to "Victory · +16 Gold" without a visible fight.
- Test Lab, **Day 12**: the gift offer is excellent, because each card states its interaction with the current build ("Your opener can restore 9 HP", "Up to 3 extra hits against groups").
- The next battle plays in the scenery, and the log names the gift's contribution ("Opening Thunder −10 · Arc −7").

**Adventurer's Guild** *(played).* Four recruits stand in the hall. A route card and a Dispatch button sit above a five-tab bottom bar (Party, Tactics, Routes, Forge, Reports).
- **Cleric priority test** shows a *tactics preview*: "Tobin uses Mend · Target Orla · Revive ready in 1 · Rule 2 · Ally under 30%". That's the clearest teaching tool in any of the four modes.
- The Tactics screen has presets (Balanced, Aggressive, Survival, Boss hunter) plus ordered rule rows built from dropdown selects.
- **Boss encounter**: the party fights in the scene, with glowing "Cast!" ultimates.

**Dungeon Enterprise** *(played).* It's a list of businesses under a painted district header, with ×1/×10/×100/Max and a five-tab bottom bar.
- With a click loop, the Slime Farm reached level 41 in about 30 seconds.
- **Investor offer** is a clear panel: each investor gives +10% base profit, ×1 now, ×1.5 after restart, "Spending never lowers your offer", and a track record.

**Switching and restore** *(code plus tests).* `tests/switch.cjs` passes the real mode switch, investor isolation, the 3-step fork, the day-12 offer, the offline reward paid once, and shared restore. My own reload mid-fork confirmed exact resume.

## Keep

| What | Evidence | Why |
|---|---|---|
| The DA-067 fork flow: Auto pauses, "N steps left", exact A/B landings on the board, remaining steps spent on the chosen path | Played, plus reload | It's the approved rule, and it reads instantly on a phone |
| Exact-state resume and "one action pays once" discipline, with deterministic seeded models testable in Node | Played, plus 40 checks | The right engineering foundation; production already uses seeded battles |
| The battle stage: large puppets on a layered scene, HP and energy bars, floating numbers, speed, Skip, ultimates toggle | Played (Defense, Guild) | Finally makes auto-battles watchable |
| Defense structure: 5 laps, each ending in an escalating invasion; shift mutations; a shift report that separates permanent from expiring | Played | Matches DA-061 and §4.1.1 |
| Offers that state their interaction with the current build (Hero gifts) | Played | Answers "why would I pick this?" before the pick |
| Guild tactics preview ("who acts next, on whom, and which rule fired") | Played | The core of "explain a defeat, change one rule" |
| Investor panel wording and structure | Played | Answers "is restarting worth it?" in one look |
| World map as navigation (DA-055), the Paper-Fu scenes, the 47 cast puppets × 5 poses | Played | Matches the vision; the art is ready for phone-scale review |
| A Test Lab of named scenarios | Played | Worth keeping as a dev-only tool in the real build |

## Improve

| System | Friction I saw | Proposed fix |
|---|---|---|
| Defense board | Only the commander stands on the board; companions live in cards. At a fork the camera jumps to the landings and the commander leaves the frame | Show the crew as a small party on the tile (commander in front). At a fork, frame both landings *and* the crew |
| Defense raids | Routine raids resolve as a toast, yet the handoff says "show the fight where it happened" | A 2–3 s on-board skirmish at the tile (enemy puppets hop in, trade hits, the crew's HP bars move), with the full stage reserved for invasions |
| Defense laps | I didn't see the board visibly change between laps (§4.1.1 asks for a previewed change) | Each lap transforms named tiles with a short preview ("The fungus spreads: 3 tiles become Spore Raids") |
| Hero travel | A day's roll barely moves the scenery, so it doesn't feel like travel. Day-1 fights are invisible. Enemy name plates overlap heads | Scroll the parallax per day, show short fights in the scene, and apply our production layering rules (plates never over faces) |
| Guild tactics | Dropdown rule rows plus a 5-tab bottom bar: this is the generic-app look Tommy wants to avoid | Keep the presets up front. Tap a recruit in the hall to open their rule chips (reorderable), and show the tactics preview inline. Tabs become places in the hall (board, forge, route map) |
| Enterprise | An idle-clicker list is the most dashboard-like of the four. Level 41 in ~30 s is far too fast early | Make the painted district the interface (tap a shop to run, upgrade or staff it), with the list as a secondary view. Retune the early curve so the first supervisor and first investor offer land at deliberate times |
| All modes | Each mode has its own combat math (`defense.js attack()`, `hero.js`, `guild.js`) | One shared combat core (see Replace) |

## Replace

| Prototype approach | Conflict | Safer alternative |
|---|---|---|
| Vanilla JS pages with model and rendering interleaved, module globals and per-page storage | Not maintainable at production scale; duplicates engines (AGENTS.md: "no duplicate engines") | TypeScript modules in the production repo: pure, seeded simulation per mode plus React presentation. Keep the PoC's test style (Node-runnable, deterministic) |
| Three separate combat models | Contradicts the shared-systems direction (DA-065); statuses and elements would diverge | Adopt the production **`simulateBattle`** (seeded, event-stream output, 15 statuses, elements, skills, revive, shields) as the single combat core for all four modes, with a thin adapter per mode |
| "Insignia" ranks at the armory (+1 attack per rank) and per-mode mastery counters | Placeholder progression, not DA-065 | Shared progression per DA-065 (training, evolution, Blacksmith, mastery), designed once and used by every mode |
| Enterprise's separate local save plus Test Lab grants | Fine for an experiment, not for production | Versioned sub-keys in one save, with Enterprise state isolated by design (DA-060), not by storage accident |

## Missing (approved but not yet built anywhere)

- The visible, previewed board change between laps (§4.1.1).
- Monster **evolution and training** as a real loop: the PoC's "Rank & evolution" is a prep screen. This is what "keep something worth using next time" depends on.
- Manual ultimates in Defense exist as a toggle. *Timed* manual ultimates (tap when ready) need a replay-safe design.
- Earned movement abilities (Q-02 is still open).
- One shared roster, inventory and Blacksmith across modes. Today each PoC mode owns its roster.
- The dual-perspective story beats and world-map integration with story (only one journal vignette).
- Migration of the 300+ existing live players' saves (see Decide).

## Defer (to EXPANSIONS.md)

The PoC's Enterprise **Regions** and **Market** tabs and the **rival buyout** are already playable. Under DA-066 they're priority 7, so I'll keep them out of the first Enterprise integration. I'd add **EXP-xx "Test Lab as a player-facing challenge mode"** to the register only if Tommy wants it. Nothing else new.

## Decide (Tommy)

**Approved by Tommy, 1 January 2027: all seven recommendations below ("Yes").** They are recorded here as CL-01 to CL-07 for the design register (Codex, please mirror them in DESIGN.md §21).

1. **New game or evolution of the live one?** *Recommendation: build the four-mode game as a new entry in the same repo and site (`/shift/` now, later the root), reusing production engine modules (combat, content, art, save infrastructure).* The live v0.36 game is frozen to bug fixes until the new Defense plus one more mode beat it in your playtests. Then we switch the root URL.
2. **Existing saves.** *Recommendation: a fresh start in the new game, plus a one-time "veteran" welcome gift for anyone with a v0.36 save.* The old save stays readable, and mapping its monsters 1:1 is a later option, not a blocker. The alternative, full migration, is expensive, and the two progression models differ fundamentally.
3. **Invasion gate (Q-02).** *Recommendation: a roll that reaches the gate stops there; unused steps are lost.* It's simple and readable, and it makes a high roll before the gate feel tense rather than wasted. The alternative is carrying the steps after the battle.
4. **One combat core.** *Recommendation: adopt production `simulateBattle` for all four modes.* The alternative is writing a new, simpler shared core. It's cleaner, but it loses the 15 statuses and the tested determinism.
5. **Team size.** I have the production team (12 sessions) paused. *Recommendation: run milestone 1 with four of them (engine, board and motion, battle stage, QA) while I own the contract and integration.* The rest stay paused. This costs usage, which is your call.
6. **Where milestone 1 is playable.** *Recommendation: an isolated path, `nullableninja.github.io/dungeon-architect/shift/`, with its own save key.* It never touches the live game or its saves.
7. **Redesign C, approved 28 Dec, is superseded by DA-055 (no GO button).** I've stopped all redesign C work. Its non-GO pieces (one red button per screen, nothing pops up on its own, honest odds, the dice tray) fold into the new game's UI rules unless you say otherwise.

## Implementation plan

Priorities follow DA-066. Each milestone ships to an isolated preview and waits for your playtest before the next one builds on it.

| # | Milestone | Playable result | Reuses |
|---|---|---|---|
| M1 | **One complete Defense shift** (below) | 15-minute shift on your phone: board, die, fork, invasion, reward, resume | Production combat, monsters, art, dice and hop motion |
| M2 | Hero Expedition: one traveler, 30 rolls, interacting gifts, job mastery | A full trip with a visible build | Same combat core; PoC gift rules as a reference |
| M3 | Enterprise through the first investor restart | District-as-interface, supervisors, offline, investors | Production idle and offline code; PoC curve as a reference only |
| M4 | Guild: one party, presets plus tactics, dispatch, offline | Explain a wipe, change a rule, win | Same combat core, plus a tactics layer |
| M5 | Shared progression: training, evolution, Blacksmith, mastery | One roster across modes | Production gear and forge |
| M6 | World navigation and the dual story | The world map as the game's hub | PoC map as a reference |
| M7 | Regional competition and acquisitions | — | PoC Enterprise regions as a reference |
| M8 | Content, balance and polish | — | Economy simulator (Q2) |

### M1 · One Defense shift: technical contract

- **Isolation.** Branch `claude/fh-shift`. Code in `src/shift/` (`engine/` pure TS, `ui/` React), entry `shift.html` as a separate Vite input, so none of it reaches the live bundle. Save key `da:shift:1` (versioned). No links from the live game.
- **Engine** (pure, seeded, no DOM or storage):
  - The board is data: nodes with x/y, a type and `next[]`; two or more `next` entries make a fork.
  - **DA-067 movement.** A roll moves step by step. On reaching a fork with steps left, the state becomes `{phase:'fork', stepsLeft, landings:[nodeA,nodeB]}`; `choose(i)` spends exactly the remaining steps and resolves the landing once.
  - **Tiles:** treasure, raid (a short fight), sanctuary (heal or revive), mutation (pick one of two shift perks), camp (temporary ally or rest) and trap (temporary charge against the next fight).
  - **Laps.** Five laps, each ending in an invasion at the gate with an escalating party. The board changes named tiles after each lap, and the engine exposes the preview.
  - **Combat** goes through production `simulateBattle`, with mutations mapped to `BattleMods`. HP and energy carry between fights.
  - **Settlement** uses action ids so a reload can't pay twice. Permanent rewards are Gold plus monster XP toward levels and evolution.
- **UI:**
  - the board with a follow camera that keeps the crew in frame (including at forks);
  - the crew party standing on the tile;
  - a paper die that tumbles, with counted hops (the hop, squash and dust code already built);
  - the fork preview;
  - an on-board skirmish for raids;
  - the full battle stage for invasions;
  - a shift report;
  - a prep screen (commander and 2 companions) and the persistent monster progress.
- **Tests:**
  - the acceptance example as an engine test: roll 5, fork after 2, stop with 3 left, serialize and reload, choose, move exactly 3, resolve once, pay once after reload;
  - determinism across speeds;
  - 320, 390 and 430 px viewport e2e;
  - one scripted full shift.
- **Art.** Existing production monster and hero puppets and tile art first. New art goes through structured requests to ChatGPT (IDs, sizes, poses, facing, transparency, placement, priority).
