# 20261223-claude-v08-review-fixes-001

- Change ID: 20261223-claude-v08-review-fixes-001
- Date/time (timezone): 2026-12-22 22:10 (America/Chicago)
- Actor / role: Claude, senior engineer (subagent for the lead developer), v0.8 pre-publish fix pass
- Task ID and branch: v0.8 review findings I-1, I-2, M-1 to M-6; worktree-agent-aaf6e9149ba3e2dd5
- Base commit: v08-int cbc1e8a
- Status: see ledger entry

## Work performed
Each finding got a failing test first, in `tests/v08-review-fixes.test.tsx`, before the fix.
- **I-1, departments before they open:**
  - `staffing.ts`: `autoContinuePrep` and `relocateTeam` call `hireTemps` only when `isUnlocked(c, 'temp_agency')`.
  - `advice.ts` (Get Stronger): the "Call N temps" row needs `temp_agency`, the "Strategy Board: …" rows need `strategy_board`, and "Merger ready" needs `merging`.
  - `HomeScreen.tsx`: the Relocate subtitle says "temps cover the old desks" only when the agency is open.
  - Repro `review-x` (first win, then `autoContinuePrep(dismissOutcome(c), 1)`): 6 temps → 0. `temp_agency` stays locked, and the next outcome shows no temp payroll.
  - Import cycle: `staffing` → `unlocks` → `buyout` → `staffing`. `BUYOUT` moved to the leaf module `data07.ts`; `buyout.ts` re-exports it, so imports are unchanged.
  - Four older tests (`v08-qol`, `v08-threat-advice`) used temps on rank-1 companies. They now open the agency with Show all features; what they assert is unchanged.
- **I-2, tap targets:** `.v8-wallet-chip` gets `min-height: 44px`, with padding `6px 0 10px` and matching negative margins, so the pill keeps its size and place and the header stays 90 px. Measured with Playwright at 390×844 and 360×640 (DPR 3) on the build: buttons 28 → 44 px tall. Hit testing down each chip's centre line gives 44/44 px for all four chips, with no overlap with the Help button (36 px, unchanged). Pill boxes match the old CSS exactly.
- **M-1, clock debt:**
  - `claimIncome` records `clockForfeitMs`, an optional field for the stretch before the stamp that the offline cap did not pay. Save repair drops it when it is malformed, in `save.ts` and in the division repair.
  - `debtAfterClaim`: a rewind across that stretch adds no debt. A partial rewind keeps the rest of the stretch (`forfeitAfterClaim`).
  - 120 h fast on a 12 h cap, then corrected: debt 120 h → 12 h.
  - Repeated 120 h flips borrow at most the 120 h an honest collector earns, and all of it is owed back.
  - The X-08 ten-flip test is unchanged and green.
- **M-2, promotion gems:** there is no reliable past-rank signal. Lifetime stats have no rank, buyouts keep no rank history, Directors record dungeons, and soul levels and absurd items give only loose lower bounds. So the code is unchanged. `docs/34` "Fixed in v0.8" has a new "X-07 residual" row that accepts the one-time over-payment (at most 20 gems per rank, once per legacy save). It also has an "X-08 residual" row for M-1.
- **M-3:** `nowGoal` adds "Make your supervisor permanent (free)" for a cleared dungeon whose supervisor is still interim, right after Collect all. It links `{ office: n }`, which is the Supervisor chip's drawer.
- **M-4:** room-upgrade rows in Get Stronger use `roomName(d, tile)`.
- **M-5:** `lazyScreens.ts` adds `lazyScreen()`.
  - A failed chunk import is retried once.
  - A second failure renders "Couldn’t load this screen. Tap to retry" (`.v8-chunk-retry`) instead of throwing.
  - A tap swaps in a fresh lazy attempt. There is one lazy per attempt at module level, so a failure settles once.
- **M-6:** switching "Show all features" off marks every department that progress has already opened as announced. A department that opens later still gets its memo.

## Evidence & reproducible steps
- `npx tsc --noEmit` clean.
- `npx vitest run --maxWorkers=2`: 80 files passed, 2 skipped; 1,108 tests passed, 17 skipped.
  - `tests/v08-review-fixes.test.tsx` 13/13.
  - The tiered-rollout tests (`v08-unlocks`) and the exploit tests (`v08-exploit-fixes`) are green.
  - `EXPLOIT_PROBES=1 npx vitest run tests/exploit-probes`: 15/15.
- `npm run build` OK.
- Phone smoke: `cd tests/e2e && npx playwright test --config local.config.mjs --workers=2 --trace off`, with an uncommitted local config that adds `launchOptions.executablePath: /opt/pw-browsers/chromium`. Result 40/40; no wallet chip appears in the small-target report.
- Determinism: no randomness added. Saves: one new optional dungeon field and no new required fields; golden-save corpus green.

## Outstanding decisions / defects / handoff
- M-2: Tommy may prefer to seed `milestones.rank` from the loose lower bounds (soul levels → rank 2, an absurd item → rank 9). It is not done here because it would still be a guess.
- M-1: a player who moves the clock far forward can collect up to the time they jumped, early. Every hour of it is owed back before anything new is paid. Doc 34 records this trade-off.
- The Help and Settings icon buttons in the header are 36 px tall. They were outside this pass.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261223-claude-v08-review-fixes-001 -->`
