# 20261225-claude-ladder-001

- Change ID: 20261225-claude-ladder-001
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, engineer (cloud session delegated by the lead; ChatGPT queue item 24 taken over while ChatGPT is offline)
- Task ID and branch: ChatGPT queue item 24 (docs/63 §1) → claude/v1-ladder-autopick
- Base commit / target branch: d91288e / claude/v1-ladder-autopick
- Scope / owned paths: tools/sim/ladder.sim.ts, tools/sim/marcus.ts (the `branch` option, from the WIP), tools/sim/zzprobe.sim.ts (deleted), docs/proposals/pkg-C/LADDER_TUNING.md and sim/2026-12-25-ladder-* (new), docs/43 (decision row), docs/CHATGPT_QUEUE.md (row 24), PROJECT_LEDGER.md, this log
- Status: done. **No values pass; rules batch 1 stays off** (the brief's fallback)

## Work performed
- **Reviewed the WIP snapshot.** I kept `ladder.sim.ts` (drive and save per variant, the Package B dedicated case, the 20 h Level-all catch-up) and `marcus.ts`'s `DriverOptions.branch`, which is applied and restored like `rules`.
  - Added a `LADDER_SCREEN` mode: continuous players, 8 seeds, frontier win at 10–12 h with raid counts, export and the 8–12 h gold books.
  - Deleted the WIP's scratch probe `zzprobe.sim.ts`.
- **Re-measured before / as built on this tree:**
  - roaming 73.7% / 92.6%, dedicated 64.0% / 85.7% at 10–12 h;
  - as built now also fails 30–40 h ≤ 80% (80.9%).
- **Screened 33 variants** of τ0, level growth, q and milestone spacing at 20 h on 8 seeds. Confirmed the closest (growth 1.15) on the full 4-player, 40 h, 4-seed table.
- **Diagnosed why:**
  - the hire price is coupled to τ0 and growth, so a slower ladder stops hiring;
  - souls and dust at min(level, 20) give most of the lift (as built roaming 88.8% → 80.8% with the cap at 5; q 0.25 still 91.5%).
- **The 20 h save's Level all:** 2 promotions and 0–5 levels, +1–2% takings, on both ladders.

## Evidence & reproducible steps
- Full table: 48 runs (`LADDER_STUDY`, variants today, c2, g115; one process per seed), merged with `EMPIRE_MERGE`. Output: docs/proposals/pkg-C/sim/2026-12-25-ladder-guard-table.md and -guards.json.
- Screen: `LADDER_SCREEN=1 LADDER_SEEDS=pace-a,…,pace-h LADDER_HOURS=20 LADDER_VARIANTS='{…}' npx vitest run --config tools/sim/vitest.config.ts tools/sim/ladder.sim.ts`. The numbers are in LADDER_TUNING §3.
- Catch-up: `LADDER_CATCHUP=1 LADDER_SEEDS=pace-a,pace-b LADDER_VARIANTS='{"c2":{},"g115":{"branch":{"levelGrowth":1.15}}}' …`.
- Gates: see the ledger entry.

## Risks / handoff
- **Guard slip:** b577274 (pushed) holds only the zzprobe deletion, because a failed \`git add\` was followed by an unconditional commit. It lacks a ledger entry and fails \`check_ledger.py --commit\`. The follow-up commit carries this change in full; I did not rewrite history.
- **No runtime change.** `EMPIRE_RULES` and `BRANCH` are untouched, the tests that pin batch 1 off are unchanged, and the in-tray, R1–R6 and Package A's levers are untouched.
- **Noise:** the 10–12 h band on 4 seeds has about ±5 points of noise (about 150 raids). Whichever rules change comes next should be screened on 8 seeds and centred in the band.
- **Open, for the lead and Tommy:** decouple the hire price (`hireMult`, `hireLevel`), re-key souls and dust (`legacyLevelCap`), re-rule the band, or wait for batch 2's review re-key.
