# 20261223-claude-v08-recruiting-001

- Change ID: 20261223-claude-v08-recruiting-001
- Date/time (timezone): 2026-12-23 (America/Chicago)
- Actor / role: Claude, v0.8 recruiting implementation agent
- Task ID and branch: docs/36 D1 + D2 (Tommy: "Approve the fee cut and Exit Interview"); worktree-agent-ad9b848bc47820a0a
- Base commit: v08-int cbc1e8a
- Status: see ledger entry

## Work performed
- D1: `PROMOTE.feeBase` 250 → 150 (`src/v04/engine/data07.ts`). Every displayed fee (RosterUi Promote panel, StaffingPlan Auto-merge preview, handbook, advice, goals) already reads `promoteFee`; no hard-coded fee copy found.
- D2 Exit Interview (fenced `v0.8 recruiting D2`):
  - `EXIT_INTERVIEW = { chance: 0.25, cap: 3 }` in data07.ts.
  - `finishRaid` (raid.ts): `won && !r.replay && !d.cleared && held < cap` rolls `createRng(r.seed, 'v08-exit-interview')`; the clearing win counts; division frontier dungeons count (doc 36 "a dungeon not cleared before that raid"). Outcome field `exitVoucher` = vouchers now held.
  - `CompanyState.exitVouchers?: number`; `repair` in save.ts clamps to a whole number 0–3, absent stays absent.
  - `hire(c, i, { voucher: true })` (actions.ts): spends a voucher instead of gold, otherwise identical to a paid hire (same recruit, level, tavern replacement, `stationBest`, `stats.hires`). Refused with no voucher, and on an already-free hire (fewer than 5 on staff) so a voucher is never wasted. `exitVouchers(c)` helper.
  - UI: raid statement (DungeonsScreen `Outcome`) adds an "Exit Interview voucher n/3" ledger row and "Exit Interview: one of the heroes wants a job. Voucher for a free hire (n/3). Use it on the Hire tab." The statement isn't a `withReward` action, so no reward reveal. Hire tab (TavernScreen): "Exit Interview vouchers: n/3" box on the board (with a how-to-earn line at 0) and a "Hire free (voucher)" button under each candidate's paid button while any are held. Styles in v08.css; buttons measure 350×44 at 390 px.
  - Rollout: earnable from the first raid (brief); hiring is `always` in unlocks.ts. Doc 36 §6/§8 had said "from dungeon 2"; flagged for Tommy.
- Exploit check: Leave/loss never roll (won only); replays never roll; turn-0 Leave still leaves the tavern alone (X-03); the roll is keyed to the raid seed (counter-based, as X-02 gear). Per dungeon the awards are bounded by its frontier wins (`partiesToClear`). After an Investor Buyout the new run's dungeons are uncleared again, so they can award again (unlike X-07 gems); judged acceptable (free hires on a reset company, cap 3) and noted for Tommy.
- Simulator: `spend` uses a voucher when it wants a desk filled or holds 3 (`voucherCandidate`: highest tier, then dearest, never a free hire). `tools/sim/recruiting.ts`: the `defect` option now patches the engine's `EXIT_INTERVIEW` (the harness's own voucher roll removed), study players spend vouchers at once on their free pick, all doc 36 variants run on `PRE_V08` (fee 250, chance 0), and `v08/current|balanced|merge-focus` run the shipped rules. README updated.
- Tests: tests/v08-recruiting.test.ts (14): fee table; 25% rate over 4,000 raid seeds; determinism (and through a save round trip); clearing win counts; replay never; Leave (turn 0) and losses never, tavern unchanged; cap 3; from the start; voucher hire free, same recruit and desk as a paid hire, head count +1; refusal cases; save round trip, old save, repair; default sim player earns and spends; Hire tab and raid statement markup.
- Doc 36: "Approved and shipped in v0.8" note with the before/after table.

## Evidence & reproducible steps
- `npx tsc --noEmit` exit 0; `npx tsc --noEmit -p tools/sim/tsconfig.json` exit 0.
- `npx vitest run --maxWorkers=2`: 80 files passed, 2 skipped; 1,109 tests passed, 17 skipped (base 79 files / 1,095). No existing test or pacing guard changed.
- `npm run build` OK.
- Phone smoke: `cd tests/e2e && npx playwright test --config <local config importing ./playwright.config.mjs, launchOptions.executablePath /opt/pw-browsers/chromium, port 4297> --workers=2 --trace off`: 40 passed (2.2 min). Local config not committed.
- Screenshots (390×844, DPR 2), looked at: /tmp/claude-0/s/497567161513/scratchpad/v08-recruit/outcome-voucher.png (statement with the row and line, 1/3), /tmp/claude-0/s/497567161513/scratchpad/v08-recruit/hire-vouchers.png (2/3 and both buttons), /tmp/claude-0/s/497567161513/scratchpad/v08-recruit/hire-vouchers-after-tap.png (after tapping one: 1/3, 33 → 34 on staff, no gold spent, the next uncommon 631 → 676). Saves built from tests/fixtures/saves/8h.json.
- Recruiting study, 12 seeds pace-a..l, 20 h, 4 shards of 3 seeds: before = `RECRUIT_VARIANTS=current,merge-balanced,merge-focus` on a detached worktree of cbc1e8a; after = the same plus `v08/current,v08/balanced,v08/merge-focus` on this change. The pre-v0.8 variants on this change match the base run seed for seed (first Rare, first Epic, every clear hour).

  | Player | First Rare | First Epic | D1 | D5 | D8 | free recruits | starved 0–3 h |
  |---|---|---|---|---|---|---|---|
  | default before | 17.07 h | 1/12 seeds (19.6 h) | 0.62 | 7.81 | 13.38 | 0 | 6.0% |
  | default after | 15.85 h (−0.98 paired, 12/0) | 6/12 seeds (18.6–19.8 h) | 0.63 | 7.89 (−0.22 paired, 8/4) | 13.21 (−0.27, 7/5) | 33 | 4.7% |
  | balanced before → after | 3.75 → 2.36 | 11.39 → 8.19 (−3.36, 9/3) | 0.67 → 0.61 | 8.38 → 8.12 | 12.82 → 12.85 | 0 → 36 | 7.4 → 14.0% |
  | merge-focus before → after | 1.89 → 1.41 | 6.53 → 4.26 (−1.78, 9/3) | 0.60 → 0.60 | 9.12 → 8.69 | 14.01 → 12.70 | 0 → 38 | 33 → 42% |

  Default player dungeon 5 per seed after: 6.94–8.50 h (before 7.36–8.55 h).

## Outstanding decisions / defects / handoff
- Tommy: rollout from the first raid (brief) vs doc 36's "from dungeon 2"; vouchers re-earnable after a buyout.
- Copy pass (ChatGPT, doc 33 vocabulary) for the outcome line, the Hire tab box and a handbook page; none added here.
- Auto-continue (`autoContinuePrep`) does not spend vouchers (it only takes gold-free hires); the player chooses.
- Default player's fastest dungeon 5 is 6.94 h, a little under the doc 26 "not faster than ~7.5 h" note (median 7.89 h).

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261223-claude-v08-recruiting-001 -->`
