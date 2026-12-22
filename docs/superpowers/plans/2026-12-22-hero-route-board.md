# Hero-Route Board Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the token dice board with a dungeon floor that heroes walk by dice (traps fire on pass, guards fight on landing), and ship it to GitHub Pages.

**Architecture:** A pure `route.ts` module defines the floor, dice, fork choice, odds and auto-placement. Combat gains a route walk that emits `roll`/`move` events into the existing deterministic battle stream, so playback, saves and resume are unchanged. The quarter gains a route mode (card incidents, `place` command, save schema 7), and the UI gains a `RouteFloor` that replaces `Board` for route shifts.

**Tech Stack:** TypeScript 5.9, React 19, Vite 8, Vitest 5. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-22-hero-route-board-design.md`

## Global Constraints
- No new npm dependencies.
- Legacy save schemas 1–6 and all 173 existing tests keep passing unchanged.
- Dice randomness only from `createRng(seed, 'hero-route:<incident>:<n>')`; fork coin flips from `createRng(seed, 'hero-route:fork:<incident>')`.
- Squares, in route order: `s1 s2 s3 s4`, left `a1 a2 a3`, right `b1 b2 b3`, `s5 s6 s7 s8`, then the King.
- Class dice: PALADIN/CLERIC 4, WARRIOR/MAGE/RANGER 6, ROGUE 8; every champion 4.
- Player-facing copy says "Incident n/15", never "Shift n/15", for incident counts.
- No HQ/economy/meta changes.

## Review Focus
- Rooms > squares on a branch: auto-placement must never put two rooms on one square or drop a room (test in Task 1).
- Removing a room that a support is attached to, then placing: support stays valid or detaches as today (test in Task 3).
- Reload in the middle of a hero walk, during a roll pause: resumes at the same square and roll (test in Task 3 save round-trip at every cursor).
- A hero who cannot be hurt by an unstaffed path (all corridor squares): always terminates by reaching the King (test in Task 2).
- An old v0.3 (schema 6) company save with an in-progress board shift still loads and plays (existing tests plus one explicit test in Task 3).

---

### Task 1: Route rules module

**Files:**
- Create: `src/engine/route.ts`
- Test: `tests/route.test.ts`

**Interfaces:**
- Produces:
  - `type SquareId = 's1'|'s2'|'s3'|'s4'|'a1'|'a2'|'a3'|'b1'|'b2'|'b3'|'s5'|'s6'|'s7'|'s8'`
  - `const SQUARES: readonly SquareId[]` (the order in Global Constraints)
  - `type Branch = 'a'|'b'`
  - `routeSquares(branch: Branch): SquareId[]` → `s1..s4, <branch>1..3, s5..s8` (11 squares)
  - `heroDie(hero: Hero, champion: boolean): 4|6|8`
  - `chooseBranch(run: RunState, hero: Hero): {branch: Branch; reason: string}` (deterministic; reason is player copy, e.g. "Greedy: heads for the treasure.")
  - `landingOdds(die: 4|6|8, branch: Branch|null): Record<SquareId, number>` (probability 0–1 that the hero ever lands on each square; `null` = average of both branches with 0.5 weight on branch squares)
  - `firstEmptySquare(rooms: RoomInstance[]): SquareId|null`
  - `withSquares(run: RunState): RunState` (gives every path room without a square the first empty square; supports never get squares)

- [ ] **Step 1: Write failing tests** in `tests/route.test.ts`:
  - `routeSquares('a')` equals `['s1','s2','s3','s4','a1','a2','a3','s5','s6','s7','s8']`.
  - `heroDie` returns 4 for PALADIN, 6 for MAGE, 8 for ROGUE, and 4 for any class when `champion=true`.
  - `landingOdds(6,'a').s1` ≈ 1/6, `.s2` ≈ 7/36 (within 1e-9); `b1..b3` are 0 for branch `'a'`; every value is in [0,1].
  - `landingOdds(4,null).a1 === landingOdds(4,null).b1`.
  - `chooseBranch`: GREEDY picks the branch holding a `VAULT_DESK`; CAUTIOUS picks the branch with fewer occupants; LAZY always `'a'`; equal branches give the same answer for the same seed and incident every call.
  - `withSquares` on a run with 3 square-less path rooms and 1 support assigns `s1, s2, s3` in room order, leaves the support without a square, and is a no-op when called again.
  - `withSquares` with 14 path rooms fills every square exactly once.
- [ ] **Step 2: Run** `npx vitest run tests/route.test.ts`. Expected: FAIL (module missing).
- [ ] **Step 3: Implement `src/engine/route.ts`.** `landingOdds` is the standard dice DP: `p[0]=1` at the entrance and `p[k] = Σ_{j=1..die} p[k-j]/die` over route positions. Branch rule details are in the spec table; "treasure rooms" = `VAULT_DESK`, `MIMIC_NEST`, or a room with trap `TOLL_GATE`; "guards" = total occupant count on the branch.
- [ ] **Step 4: Run** `npx vitest run tests/route.test.ts`. Expected: PASS.
- [ ] **Step 5: Commit** (with a ledger entry and work log, per repo rules).

### Task 2: Hero walk in combat

**Files:**
- Modify: `src/engine/state.ts` (`RoomInstance.square?: SquareId`; `RunState.heroRoute?: true`)
- Modify: `src/engine/combat.ts`
- Modify: `src/encounterPresentation.ts`, `src/Motion.tsx` (accept new event kinds without crashing)
- Test: `tests/route-combat.test.ts`

**Interfaces:**
- Consumes: Task 1 (`routeSquares`, `heroDie`, `chooseBranch`).
- Produces: `BattleEvent.kind` adds `'roll' | 'move'`; `BattleSnapshot.square?: SquareId | 'entrance' | 'king'`. `roll` events carry `amount` = rolled value. `move` events carry `targetId` = square. A fork choice emits a `status` event whose message starts `Fork:`. Fights in a landed room are bracketed by the existing `entry`/`exit` events; passing emits no `entry`/`exit`.

- [ ] **Step 1: Write failing tests:**
  - A run with `heroRoute: true`, one Goblin Barracks on `s2` (2 guards) and a Spike Corridor on `s1`: for a seed where the first roll is ≥2, the event list contains a `trap`/`damage` from the corridor with no `entry` for it. Whenever the hero's square after a roll equals the barracks square there is an `entry` with `targetId` of the barracks; otherwise there is none.
  - Same seed and run → identical `events` (deep equal) on two calls.
  - All-corridor run (one path room with no occupants, entry damage 0): battle ends with the hero at `square: 'king'` and a lord fight, within 12 `roll` events.
  - For 200 seeds × 3 layouts the battle always ends in `settlement`, and the `roll` count ≤ 11.
  - A run without `heroRoute` produces exactly the same events as before (compare against `simulateBattle` on an existing fixture from `tests/combat-slice.test.ts`).
- [ ] **Step 2: Run** `npx vitest run tests/route-combat.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** In `simulateBattle`, when `run.heroRoute`: build `route = routeSquares(chooseBranch(...).branch)`. Loop: roll (`heroDie`), then hop square by square emitting `move` and updating `snapshot.square`. On each hop over a room-bearing square call `visitRoom(room, landed = isLastHopOfRoll)`. Stop at the end of the route (`square: 'king'`) and run the existing lord fight. Refactor the existing per-room body into `visitRoom(room, landed)`: pass effects always (first-room region effects, arcane, adjacency, entry damage, trap); occupant fight only when `landed`. For adjacency, "previous room" = the room on the previous route square, if any. The non-route path keeps calling the same body with `landed = true` in array order, so legacy output is identical.
- [ ] **Step 4: Run** `npm test`. Expected: all old tests plus the new ones pass.
- [ ] **Step 5: Commit.**

### Task 3: Route shift mode, commands, saves

**Files:**
- Modify: `src/engine/quarter.ts`, `src/engine/save.ts`, `src/engine/companySave.ts`
- Test: `tests/route-shift.test.ts`

**Interfaces:**
- Consumes: Tasks 1–2.
- Produces:
  - `createRouteShift(seed, bonuses, tier, plan, campaign?) : QuarterState` (same params as `createCompanyShift`); the state has `route: {version: 1}`, no `board`, and `run.heroRoute: true`.
  - `QuarterState.route?: {version: 1}`.
  - Command `{type: 'place'; roomId: string; square: SquareId}`: free-edit windows only; moves a path room to the square, swapping with any room there; rejects supports, unknown squares and no-op moves.
  - `routeHeroPreview(state): {die: 4|6|8; branch: Branch; reason: string} | null` for the UI.
  - Save: schema 7, `mode: 'route-shift'`, keys as schema 5/6 (plus `campaign` when present).

- [ ] **Step 1: Write failing tests:**
  - `createRouteShift('t1', …)` starts at stage `'starter'`. After choosing a starter, the room has square `s1` and the next stage is `'choice'` or `'ready'` (never `'roll'`).
  - A scripted full shift (always choose the first legal option, start every battle, advance to the end, `next`) reaches `stage: 'complete'` for 50 seeds without throwing.
  - At incidents 3, 7 and 11 the doctrine card appears first. After choosing it, the same incident's card follows.
  - `place` moves a room from `s1` to `a2`. Placing onto an occupied square swaps them. `place` during `combat` throws.
  - Building a room via `build-room` auto-places it on the first empty square.
  - Encode → decode at every journal prefix of one scripted shift gives an identical `run`, `stage` and `battle.cursor`.
  - `encodeCompany`/`decodeCompany` accept a company with a route quarter. A schema-6 board quarter still decodes.
  - The `vault` option and loot carrying work in route mode (a raid offer has `lootId`).
- [ ] **Step 2: Run** `npx vitest run tests/route-shift.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - `openIncident` for route: doctrine card if due; else `routeIncidentOffer(run)`, which uses `CONTENT.incidentSchedule`. Random slots use the weights raid 45, event 25, upgrade 10, merchant 10, recruit 5, vault 5, renormalised over eligible kinds; heroes go through `expeditionOffer`.
  - Doctrine `choose` in route mode → `openIncident` without the doctrine (use a `doctrineTaken` check so it doesn't loop).
  - Treat route like `board.version===3` for loot and vault.
  - After every accepted command in route mode, `run = withSquares(run)`.
  - `companySave` accepts `quarter.board || quarter.route`. `save.ts` encodes and decodes schema 7.
  - `requireFreeEdit` also allows stage `'choice'` in route mode, so players can arrange rooms with a card open (there is no `'roll'` stage).
- [ ] **Step 4: Run** `npm test`. Expected: PASS.
- [ ] **Step 5: Commit.**

### Task 4: Balance pass

**Files:**
- Create: `tests/route-balance.test.ts` (prints a table and asserts loose bands)
- Modify: tuning values only (`route.ts` constants, or champion/threat numbers in `content.ts` behind `heroRoute` where needed)

- [ ] **Step 1:** Write a simulator policy: starter Goblin Barracks; always build when affordable, preferring Goblin Barracks and then Spike Corridor; place guard rooms on the squares with the highest `landingOdds` for D6; assign recruits to rooms with space; take the first doctrine and upgrade. Run 200 seeds on stage 1 and print win rate, mean final core and champion pass rate.
- [ ] **Step 2:** Tune until the policy wins 50–70% of shifts and the core loses ≥10 HP on average. Record the numbers in the work log.
- [ ] **Step 3:** Assert the band (40–80% wins) so regressions show up. Run `npm test`. Commit.

### Task 5: Floor UI

**Files:**
- Create: `src/RouteFloor.tsx`, `src/route.css`
- Modify: `src/App.tsx` (start with `createRouteShift`; render `RouteFloor` when `quarter.route`; playback pause at `roll` events unless auto-roll; open the battle sheet only while inside an `entry`…`exit` segment or at the King; HUD "Incident n/15"), `src/main.tsx` (import css)
- Test: `tests/route-ui.test.tsx` (static render: floor renders 14 squares + entrance + king; odds labels present in planning)

**Interfaces:**
- Consumes: Task 3 `routeHeroPreview`, `landingOdds`, `place`, `build-room`.
- Produces: `<RouteFloor quarter snapshot selected onSelect onPlace onBuildAt rolling />`.

- [ ] **Step 1:** Write the failing render test. **Step 2:** Run it (FAIL).
- [ ] **Step 3: Implement.**
  - The floor is a vertical, portrait layout: a column for s1–s4, two side-by-side lanes for a1–a3/b1–b3, a column for s5–s8, then the King chamber.
  - Room squares show room art (`AtlasArt rooms`), occupant count and a trap badge. Corridor squares are plain paper.
  - The pawn sits on `snapshot.square`. The current roll shows the `Die` component, tumbling on new `roll` events.
  - In planning, each square shows its odds %, and the predicted branch is highlighted with the reason text.
  - Tap a room → selected; tap another square → `place`. Tap an empty square with nothing selected → build sheet for that square (`build-room`, then `place`).
- [ ] **Step 4:** `npm run build && npm test` PASS. **Step 5:** Commit.

### Task 6: Browser playtest and deploy
- [ ] Play one full route shift at 390×844 in Chromium via Playwright. Fix blocking issues. Capture screenshots.
- [ ] Build with the Pages base path. Publish `dist` to `gh-pages` (replace the root; v0.3 stays in gh-pages history). Verify the live URL loads, start a shift, refresh and resume.
- [ ] Ledger entry plus work log with evidence; push the branch.
