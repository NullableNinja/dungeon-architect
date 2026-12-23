# 20261223-claude-v08-int-bites-perf-001

- Change ID: 20261223-claude-v08-int-bites-perf-001
- Date/time (timezone): 2026-12-22 21:22 (America/Chicago)
- Actor / role: Claude, integration engineer (subagent for the lead developer)
- Task ID and branch: v0.8 integration of board bites WP-01/15 (a143cba) and the mobile performance audit (626b3eb); worktree-agent-a74ea801bef3afaa1
- Base commit: v08-int 99a8bc2
- Status: see ledger entry

## Work performed
- Merge 1, c88831b (a143cba, board bites):
  - `raid.ts`: the boss alarm keeps the v0.8 events `ev` and adds the Winded line. The vault keeps the capped `dungeonCareerPct` (X-06) and its event delta, plus the WP-01 no-heal guard. Burn-out campfires log `ev` deltas.
  - `simulate.ts`: `SimOptions` has both `forks` (smartFork) and `policy` (docs/36 hooks, off by default; merge gold still booked as 'merge').
  - `FloorPlan.tsx`: the legibility chit (role/aria, long-press tooltip, `data-cat`, `v8b-chit`) plus `v8-ash`. The tooltip gets `burnt` and names a burnt-out campfire (`tileInfo(…, burnt)`).
  - `RaidView.tsx`: art-wire imports plus `WindedIcon`. `bestBranch` stays the landing-aware `bestFork`, and `forkChoice.ts` now treats a burnt-out campfire as harmless, which was WP-01's auto-path intent.
  - Cold ashes show an info event card ("Cold ashes") and no landing quote.
  - `tests/v08-board-bites.test.ts` probe guards are rebaselined to the integrated base: tile share 0.35 → 0.33 and the smart-fork gap 7 → 6. The numbers are in the test comments. No tuning changed.
- Merge 2, 3f40bed (626b3eb, performance):
  - `equip.ts` takes the perf autoEquip/itemScore.
  - The perf post index in `dungeon.ts` is renamed `postIndexOf`, so the economy code's `postsOf(d)` is untouched.
  - `vite.config.ts` keeps the build stamp and the `.claude/**` exclude, and adds `assetsInlineLimit: 0`.
  - `art.tsx`/`art05.tsx` keep the art wiring (`artFiles.ts` v05 table, `data-art="strip"`) and add `data-baked`.
  - `v06.css` keeps the v0.7.2 flash fix: glow and tone stay in the sprite's own chain, with no filter on fighter wrappers. Baked arena sprites keep `var(--glow) var(--tone)`.
  - `V04App.tsx`: Suspense/lazy tabs and the save scheduler, added on top of v0.8.
  - Ran `python3 -I tools/bake-paper-outline.py` for the 48 v0.7 monster sprites added since the perf base. 483/483 are now baked; `perf-lazy-screens` requires every combat look to be baked. I checked archdemon_vp_01 visually.
  - `tests/e2e/session.mjs`: `readCompany` fires `pagehide` first, so the smoke tests read the coalesced save. Without this the first-session smoke failed 2/40 ("outcome after 0 rolls").

## Evidence & reproducible steps
- After each merge: `npx tsc --noEmit` clean, and `npm run build` OK (entry gzip 369.5 → 306.8 KB after perf; 0 base64 images; build stamp present).
- `npx vitest run --maxWorkers=2`: 77 files / 1,088 tests after merge 1, and 79 files / 1,095 tests (17 skipped) after merge 2. `npx tsc --noEmit -p tools/sim/tsconfig.json` clean.
- Phone smoke: `cd tests/e2e && npx playwright test --workers=2 --trace off` with a local, uncommitted config adding `launchOptions.executablePath: /opt/pw-browsers/chromium`. Result: 40/40 after merge 1, and 40/40 after merge 2 with the `readCompany` flush.
- `npx vitest run --config tools/sim/vitest.config.ts` (attrition probe, defaults), D1 champion median attempts: 99a8bc2 **4** → merge 1 **1** → merge 2 **1**.

  | Probe (99a8bc2 → integrated) | 1h random | 1h landing | 3h random | 3h landing |
  |---|---|---|---|---|
  | Wins | 50% → 19% | 44% → 25% | 56% → 28% | 50% → 50% |
  | Final HP | 82.7% → 79.1% | 77.2% → 73.4% | 69.5% → 59.3% | 59.8% → 51.5% |
  | Heal ÷ damage | 117% → 40% | 74% → 21% | 61% → 19% | 29% → 8% |
  | Landing Δ | — | −5.6 → +5.6 pp | — | −5.6 → +22.2 pp |

- Pacing, `simulatePacing(pace-a…pace-j, 8 h)` medians from a throwaway scratch runner (not committed). Merge 2 is byte-identical to merge 1:

  | Measure | 99a8bc2 | Integrated |
  |---|---|---|
  | D1 cleared | 0.78 h | 0.59 h |
  | D2 cleared | 1.54 h | 1.77 h |
  | D3 cleared | 2.98 h | 3.29 h |
  | D4 cleared | 5.39 h | 5.56 h |
  | Rank 3 | 3.14 h | 3.13 h |
  | Monster #20 | 2.44 h | 2.54 h |

- WP-01 in-suite probe (12 exp seeds, random forks; 99a8bc2 without WP-01 → integrated):
  - heal ÷ damage 0.88 → 0.41;
  - tile share 19% → 34%;
  - HP at the final boss 69% → 62%;
  - smart-fork gap +15.3 → +6.9 points. On 4b522fb it was +9.7 → +10.4.

## Outstanding decisions / defects / handoff
- For Tommy:
  - The D1 champion now falls in a median of 1 attempt (target ≤2; it was 4 after the exploit fix).
  - D1 clears faster (0.59 h). D2–D4 are 0.2–0.3 h slower.
  - On this base WP-01 halves the smart-fork advantage (+15 → +7 points), so the ≥12-point brief target is further away. It needs WP-03/WP-12 board content, as the WP-01 log says.
- New v0.7 art must be re-baked with `tools/bake-paper-outline.py` after processing.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261223-claude-v08-int-bites-perf-001 -->`
