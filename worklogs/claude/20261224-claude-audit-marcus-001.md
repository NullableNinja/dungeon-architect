# 20261224-claude-audit-marcus-001

- Change ID: 20261224-claude-audit-marcus-001
- Date/time (timezone): 2026-12-23 (America/Chicago); 2026-12-23 UTC
- Actor / role: Claude sub-agent, "Marcus" persona (principal systems designer), overnight audit
- Task ID and branch: overnight game audit (Tommy: systems, compatibility, balance, pacing, progression, decision quality); worktree branch `worktree-agent-a592d14a9a688921c`, reset to `origin/claude/focused-ptolemy-0g8hln`
- Base commit: b60d5a2 (live v0.9.1 plus the Vera audit). v0.10 was read on local `v10-int` at a0487f7 (docs/40 and its simulator tables); no v0.10 code ran here.
- Status: see ledger entry

## Work performed
- Read AGENTS.md, docs/02, 26, 27, 34, 35, 36 and 38, the Vera audit, the 2026-12-23/24 ledger entries and docs/40 on `v10-int`.
- Mapped every system's inputs, outputs and currency competition:
  - the engine modules under `src/v04/engine`;
  - raids, battles, staffing, supervisors, tiles, Remodel, gear, the Forge and Treasury, the roster, talents, Directors, divisions and buyout;
  - the Daily Briefing, Case Files, Red Tape, Exit Interview, the Temp Agency and Item Audits.
- Wrote a session-aware, buyout-aware policy driver around the stock simulator: `tools/sim/marcus.ts`, with its runner `tools/sim/marcus.sim.ts` (skipped unless `MARCUS_STUDY=1`).
  - It reuses `spend`, `playRaid` and `canRaid` unchanged.
  - It adds a real clock for offline supervisor pay, repeated buyouts, a timeline of events and a rollout-respecting player.
  - `safeSpend` works around a stock-simulator crash when soul tuning is capped (reported as MARCUS-17).
- Wrote report-only probes M-01 to M-10: `tests/audit-probes/marcus-probes.test.ts`, skipped unless `MARCUS_PROBES=1`.
- Wrote the report: `docs/audits/2026-12-24-marcus-systems.md`, with 18 findings (High 6, Medium 8, Low 4) and a ranked top 10.
- No gameplay code changed.

## Evidence & reproducible steps
- **Policy study** (4 seeds pace-a..d, 40 h of active play; about 3–8 min per policy on 4 cores):
  ```
  MARCUS_STUDY=1 MARCUS_POLICIES=<names> MARCUS_HOURS=40 MARCUS_OUT=<dir> npx vitest run --config tools/sim/vitest.config.ts tools/sim/marcus.sim.ts
  ```
  - Policies run: active, attentive, remodel, idle, commuter, merge, rollout (6 seeds, 20 h), buyout@5/8/12/20/30 and buyout-ladder.
- **Probes:**
  ```
  MARCUS_PROBES=1 npx vitest run tests/audit-probes/marcus-probes.test.ts --silent=false
  ```
  - 10 probes. Without the variable the file is skipped.
- **Checks:** `npx tsc --noEmit` and `npx tsc --noEmit -p tools/sim/tsconfig.json` both exit 0.
- **Key numbers:**
  - **Pacing, active:** D5 7.2 h; D10 13.7 h; D20 21.1 h; D57 at 40 h. Clears per hour 0.8 → 2.0.
  - **Pacing, idle** (3 × 20 min a day): D10 at 5.9 active h; D81 at 40 h.
  - **Win rate** 54% → 93%. **Gold per hour** 11k (0–3 h) → 3.1 × 10¹³ (30–40 h).
  - **M-03 (D8, 12 h):** crew stats ×2: 95.8% → 95.8%; traps at Lv 1: 0%.
  - **M-07:** a level-1 crew with no gear: 95.8%.
  - **M-08:** gold find +232% (3 h) → +2,120% (20 h).
  - **M-09:** hero HP is Infinity at D97, and the raid is won in 1 roll.
  - **Buyouts:** every plan ends shallower at 40 h than never buying out (best D30 against D56.5).
  - **M-04:** Sewer Director +29 to +33 points; the other auras about 0.
  - **M-01:** untouched boards have 1–3 synergies, 0 of 100 at the +16% cap.
  - **M-10 and the remodel policy:** free swaps (Chain Reaction) take D5 from 50% to 95.8%. The designing player is at D196.5 at 40 h, wins 100% from 8 h and clears D97 at 26–29.5 h.

## Outstanding decisions / defects / handoff
- Every recommendation changes gameplay or rules, so each needs Tommy's approval. The report's top 10 gives the order: MARCUS-01 board fatigue, -15 trap-row fire code, -02 gold find, -04 overflow guard, -05 buyout re-clears, -06/-10 rollout table.
- MARCUS-04 (the D97 Infinity) is a correctness guard and can ship alone.
- The simulator's soul-tuning crash (MARCUS-17) is in `src/v04/engine/simulate.ts`. It was not fixed here (no engine edits in this audit).

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261224-claude-audit-marcus-001 -->`
