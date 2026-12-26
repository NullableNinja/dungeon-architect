# 20261225-claude-v1-balance-001

- Change ID: 20261225-claude-v1-balance-001
- Date/time (timezone): 2026-12-25/26 UTC
- Actor / role: Claude, balance engineer (cloud session delegated by the lead)
- Task ID and branch: v1.0 criterion C5 (the 8–12 h frontier band) → claude/v1-balance
- Base commit / target branch: 478f79c (claude/v1-next: v0.26.0 + Dungeons board first) / claude/v1-balance
- Scope / owned paths: src/v04/engine/activeStreak.ts (`maxPct`), tests/v1-active-streak.test.ts, tests/v10-balance.test.ts (new LONG_GUARDS band test), tools/sim/c5.sim.ts and tools/sim/c5-report.mjs (new), docs/44 §10, docs/43 (decision row), PROJECT_LEDGER.md, this log
- Status: done; for the lead's review and Tommy's playtest

## Work performed
- **Measured the base** with a new per-process runner (`c5.sim.ts`), which dumps a whole `drive` run, and a pooler (`c5-report.mjs`) for any window or seed set:
  - 40 h on 16 seeds for roaming, dedicated and idle roaming; idle dedicated on 12 seeds;
  - 12 h on 48 seeds (`pace-a`…`x`, `x-a`…`x`) for roaming and dedicated.
  - Checked that a 12 h run matches a 40 h run's first 12 hours exactly (`pace-b`, dedicated).
- **Found why the guard passed:**
  - no `LONG_GUARDS` test asserts the 8–12 h or 10–12 h band; they assert 30–40 h, the ratio, idle and staffing;
  - the guard seeds include the two hardest roaming seeds of 16 (`pace-a` 44% and `pace-b` 50% at 10–12 h);
  - the per-seed SD is 7.5 points at 8–12 h and 13 at 10–12 h.
  - Under the noise the band is exceeded a little. On 48 seeds: roaming 71.3 / 71.5, dedicated 68.2 / 69.0 (8–12 / 10–12 h).
- **Screened the levers in the lead's order:**
  - streak cap 0 and 5;
  - loot pools off;
  - HP growth 1.34 and 1.40;
  - attack growth 1.33 and 1.38;
  - armour growth 1.12.
- **Result of the screens:**
  - the hero curve hardly moves the roaming player: the within-dungeon ramp (×1.72 over 10 parties) is larger than the ×1.3 step (doc 44 §10.2);
  - the loot pools had no effect;
  - the streak cap at +5% brings both players into the band on 48 seeds.
- **Shipped `ACTIVE_STREAK.maxPct` 10 → 5.** Updated the streak test for the new cap.
- **Added the LONG_GUARDS test** "doc 41 band: frontier win at 8–12 h, 8 seeds, roaming and dedicated".
- Wrote doc 44 §10 and the doc 43 decision row.

## Evidence & reproducible steps
- One run: `C5_STUDY=1 C5_POLICY=real-dedicated C5_SEED=pace-e [C5_HOURS=12] [C5_TUNE='{"ACTIVE_STREAK":{"maxPct":5}}'] C5_OUT=/tmp/x.json npx vitest run --config tools/sim/vitest.config.ts tools/sim/c5.sim.ts`.
- Pooling: `node tools/sim/c5-report.mjs DIR TAG pace-a,…`.
- The source edit reproduces the `C5_TUNE` screen exactly (`pace-c` dedicated, hour by hour).
- Idle runs are identical hour by hour before and after (20-minute sessions reach +3% at most).
- Tables: docs/44 §10.1, §10.3 and §10.4.
- Gates: see the ledger entry.

## Risks / handoff
- The idle-depth guard keeps the smallest margin: 39 ÷ 27 = 1.44 against 1.5 on the guard seeds (was 1.34).
- The new band guard passes on `pace-a`–`h` by 1–1.7 points (68.3 / 69.0). Any source that lifts the 8–12 h stretch a couple of points will trip it, which is its purpose.
- The 10–12 h window on 8 seeds still reads 73.4 / 75.5. That is inside its ±9-point seed noise; on 48 seeds it reads 68.8 / 67.8. It is reported in doc 44 §10, not guarded.
- The battle replay fixture is unchanged: the streak never enters a fight (`REC_SKIP_COMPANY`). No hero growth number moved.
- Material call for Tommy: the desk bonus is half what was built (+5% after 30 min, was +10% after an hour).
