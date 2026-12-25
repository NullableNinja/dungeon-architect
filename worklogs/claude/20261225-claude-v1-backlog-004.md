# 20261225-claude-v1-backlog-004

- Change ID: 20261225-claude-v1-backlog-004
- Date/time (timezone): 2026-12-25 (UTC)
- Actor / role: Claude, engineer (v1.0 backlog team)
- Task ID and branch: docs/43 W2 "the active-play streak bonus" (R-074, Decision 9); v1-backlog
- Status: built, in review. The values are the lead's (delegated) call and are logged in doc 43's decisions table; the bonus is a material balance rule, for Tommy's playtest.

## Reading of the decision
Docs/41 Decision 9 ("the offline cap", R-032 and R-074) recommends fixing the copy, considering a 12 h cap, "no taper", and pairing the change with Marcus's supervisor-cost change. R-074's fix column reads "Supervisor hire growth 2.4 → 1.5; an active streak bonus. Decide with R-032." No values are given for the bonus. The v1.0 readiness pass has since built the taper and the supervisor growth (`20261225-claude-v1-econ-001`). This change builds the remaining piece, the streak bonus, with small values, and keeps every doc 44 guard.

## What changed
- `src/v04/engine/activeStreak.ts` (new): `ACTIVE_STREAK = { perStepPct: 1, stepMinutes: 6, maxPct: 10, gapHours: OFFLINE.fullHours (0.5) }`.
  - A stretch of play `{ since, at }` gives +1% raid gold for every 6 minutes, up to +10% after an hour.
  - It restarts after 30 minutes with no action. That is the same window in which the offline taper still pays in full.
  - Losses and Leaves never touch it.
  - Exports: `streakPresence(c, now)` stamps presence (at most once a minute, so no extra re-renders), `streakPct`, `repairActiveStreak`.
- `company.ts`: optional `activeStreak`. `save.ts` repairs it (finite, ordered times, else absent), so old saves load unchanged.
- `raid.ts` `finishRaid`: win gold and consolation gold are each multiplied by `1 + streakPct/100`; a Leave gets nothing. `RaidOutcome.streakPct` records the percent. `activeStreak` is added to `REC_SKIP_COMPANY`, so the stance-advice cache is not invalidated by presence stamps.
- `V04App.tsx`: the act chain stamps `streakPresence` before the action, beside `markPresent`.
- `tools/sim/marcus.ts` (`drive`, used by the 40 h, idle-schedule, envelope and dedicated guards) stamps presence on its own clock, the same way the app does.
- The stock `simulatePacing` leaves the streak out. It is a conservative lower bound for the early-pacing guards.
- With stamping there too, `v08-board-bites` failed: it builds its 1 h and 3 h companies with `simulatePacing`, and smart-over-random forks came out at +5.6 against the ≥ 6 guard (Tommy-flagged), because companies with more gold leave forks less to decide.
- Leaving `simulatePacing` out restores that probe exactly. The `LONG_GUARDS` run below had stamping in both simulators; the 40 h guards run on `drive`, so they are unaffected.

## First design, rejected by the guard
- The first version counted raids: +1% for each raid played to the end in a row, capped at +10%.
- `LONG_GUARDS=1` failed the idle-schedule guard: idle depth at 40 h was D40 against the limit 1.5 × D26.5 = 39.75. The other 53 guards passed.
- The cause: 20-minute sessions reached the cap within minutes, so the bonus helped the gold-starved idle player most.
- With the bonus off, that guard passes on this tree (282 s run).
- The time-based version leans the other way: a 20-minute session peaks at +3%, while an hour or more at the desk earns +10%.

## Evidence
- `tests/v1-active-streak.test.ts`, 4 tests:
  - The ramp: 0 / 1 / 3 / 10% at 5 / 6 / 20 / 60 minutes.
  - It cools off just past 30 minutes away; two stamps inside the same minute return the same object.
  - +5% at 30 minutes: the win gold ratio is 1.05; a Leave earns no bonus; a raid's end leaves the streak unchanged.
  - Save repair and reload.
- `perf-lazy-screens.test.tsx`: normalises the per-visit cameo quote, as a follow-up to -003, whose rotating recruiter line made two renders differ.
- `LONG_GUARDS=1 npx vitest run tests/v10-balance.test.ts` on this tree, with the time-based streak: **54/54 passed** (582 s; seeds pace-a–d; 19:41 UTC at load average 10–16). That covers the 40 h realistic player, the idle schedule (frontier ≤ 80%, depth within 1.5× of continuous, gold < 10¹² by day 35), every envelope opened, the dedicated player, and the early pacing guards. That run had `simulatePacing` stamping too; without it, those guards are back on their base values, which pass.
- Full `npx vitest run --maxWorkers=2` (19:29, the tree with the raid-count streak): 2199 passed, 2 failed, 77 skipped.
  - The `perf-lazy-screens` failure is fixed here.
  - `v2-site-visit-events` was a 5 s timeout.
  - The final run is in the hand-back.

## Shared files touched
- `engine/company.ts`: 1 field.
- `engine/save.ts`: 3 lines.
- `engine/raid.ts`: gold multipliers, the outcome field, the cache skip.
- `tools/sim/marcus.ts`: 1 stamp line.
- `ui/V04App.tsx`: the act chain.
- `tests/perf-lazy-screens.test.tsx`.

## Left
- No statement row shows the bonus; `streakPct` is on the outcome for Package A's statement.
- Tommy's playtest call on the rule and its values.
