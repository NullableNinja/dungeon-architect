# 20261224-claude-v10-balance-002

- Change ID: 20261224-claude-v10-balance-002
- Date/time (timezone): 2026-12-23 UTC (v1.0 batch, dated 2026-12-24)
- Actor / role: Claude (systems designer-engineer sub-agent), the v0.10.3 balance follow-up (doc 43 W2)
- Task ID and branch: close the four doc 41 §4 metrics v0.10.1 missed, without breaking the seven it met. Worktree branch reset to local `v1-int` at ff637d2 (v0.10.2 live). Not pushed; version unchanged.
- Base commit: ff637d2
- Status: see ledger entry

## Work performed
- **Diagnosis.** On v0.10.2, crew hits needed to down a frontier hero:
  - by dungeon: 20 at D2, 91–675 at D4, 1,078–4,597 at D8, 137k–174k at D24–28;
  - so past D4 a fight (120 actions) was decided only by percent effects (board statuses, crit-doubling bleed, 20% Paladin self-heal), and doubling the crew moved nothing.
  - Warm Shift only heals at stalemates.
  - The Synergy Suite plan was refused on pre-fire-code boards (a bug).
  - The dead zones sit in D3, D4 (up to 33 raids) and D5–D7, not only D4.
- **Hero stats split past the cap** (heroes.ts `lateStatMult`; data05 `lateHpPower` 1.33, `lateDefPower` 1.05, `lateDefSizeRoot`):
  - attack and magic keep ×1.3 a dungeon;
  - a small party's armour takes the root size bonus;
  - D1–D4 parties are identical.
- **Milestone crate** (data05 `MILESTONE_CRATE`, raid.ts, dungeon.ts `crateRaids`, save repair):
  - every 8th raid that got somewhere in a Headquarters dungeon not yet cleared, from D2, opens a free Supply Crate;
  - never on the clearing raid, a turn-0 Leave, a replay or a division;
  - one statement row in DungeonsScreen.
- **Tuning and fixes:**
  - Chain Reaction 25% → 50% (one neighbour);
  - Hold −15/+20 → −10/+25, with its copy;
  - `designSwaps` counts fire-code rows per round (bug fix).
- **Simulator:** the Marcus driver logs milestone crates as `reward`, plus an `onRaid` hook.
- **Docs:** doc 44 §5 (new; old §5 is now §6), the doc 40 Hold row, doc 43 W2 status row.

## Evidence & reproducible steps
- `npx tsc --noEmit` clean; `npx tsc --noEmit -p tools/sim/tsconfig.json` clean.
- `npx vitest run --maxWorkers=2`: 101 files passed, 9 skipped; 1,556 tests passed, 53 skipped.
- `LONG_GUARDS=1 npx vitest run --maxWorkers=2 tests/v10-balance.test.ts`: 37/37, including the 40 h guards (≤ 80% at 30–40 h, clears/h ratio ≤ 1.2).
- `npm run build` OK.
- Phone smoke 42/42: `npx playwright test -c playwright.local.config.mjs` in tests/e2e. The local config imports playwright.config.mjs, uses chromium at /opt/pw-browsers/chromium and port 4391; it was not committed.
- New tests in tests/v10-balance.test.ts (9):
  - the split: D1–D4 untouched, the multipliers, and a solo D8 Paladin needing under a third of the hits;
  - the crate: pays on the 8th; counting rules; save repair; no 75 min gap for the realistic player on 4 seeds;
  - the pinned pace-d D5 board on which the Synergy Suite used to be refused. It fails without the fix.
- Re-ruled with evidence:
  - v10-balance and v08-franchise chain tests (25% → 50%);
  - v10-battle-controls stance table (Hold −10/+25).
  - audit-regressions "reload at every stage" needed the crate count placed before `chords` (key order), and passes unchanged.
- Balance study: `BALANCE_STUDY=1 BALANCE_PARTS=quick|stance|long BALANCE_RAIDS=48 npx vitest run --config tools/sim/vitest.config.ts tools/sim/balance.sim.ts`, 4 seeds. Before → after:
  - crew ×2: D8 +2.1 → +12.5, D19 +10.4 → +12.5;
  - 12 h company crew ×2 +12.5 → +30.2; 20 h +13.6 → +11.5;
  - D5 swap 0 → +10.4;
  - stances: D8 −3.1/+1.6 → −4.2/+3.1; 12 h −1.6/+2.1 → −2.6/+6.8;
  - gaps over 75 min in 10 h: longest 141 → none (3 policies);
  - 12 h frontier win (driver) 57.3 → 60.2%; probe 60.4 → 53.1%;
  - 40 h 67.1 → 77.8%; clears/h ratio 1.2 → 1.2; designing ÷ attentive 1.04 → 1.08;
  - gold find +297.5 → +299%; non-finite 0; D1 median 39.4 → 39.4 min.
  - 16-seed confirmation (pace-a…p): crew ×2 D8 +10.4, D19 +16.1, 12 h +20.3, 20 h +17.2; swap +4.4; 12 h probe 69.3%.
- Sweeps (curve, crate cadence, chain %, stance magnitudes and the per-party stance study) are in doc 44 §5.3 and §5.5. The scratch harnesses were kept out of the repo.

## Risks / blockers / outstanding work
- The hero-stat split changes every fight past D4. Like doc 44 §3.2, it is this pass's call for the lead to confirm, and it needs Tommy's playtest.
- Late depth is D32 at 40 h (was D26.5). D5 clears at 6.85 h (was 7.84) because of the crate and the chain.
- Still short:
  - crew ×2 at D8 (+12.5; 7 of 16 slots sit at 92–100%; Paladin self-heal is a threshold);
  - stance spread at D8 (±4);
  - the 4-seed 12 h probe at 53.1% (the driver is 60.2%; 16 seeds 69.3%).
  - Next knobs are in doc 44 §5.7.
- UI touched: one statement row (DungeonsScreen) and Hold's stance line. The accessibility team owns those components; no styling changed.

## Handoff
- Next owner/action: lead review of doc 44 §5 (the split and the crate); merge onto v1-int; Tommy's playtest of D5–D10.
- Related ledger entry: 20261224-claude-v10-balance-002
