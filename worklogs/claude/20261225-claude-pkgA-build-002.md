# 20261225-claude-pkgA-build-002

- Change ID: 20261225-claude-pkgA-build-002
- Date/time (timezone): 2026-12-25, UTC
- Actor / role: Claude (game systems engineer sub-agent, Package A)
- Task ID and branch: Package A 05 Performance Stars (build order step 2) and the Petty Cash envelope (the lead's added scope); worktree branch from `claude/focused-ptolemy-0g8hln`
- Base commit / target branch: on top of `20261225-claude-pkgA-build-001`; target `claude/focused-ptolemy-0g8hln`
- Scope / owned paths: new `src/v04/engine/stars.ts`, `pettyCash.ts`, `outcomeHooks.ts`; new `src/v04/ui/results/Stars.tsx`, `stars.css`, `PettyCash.tsx`, `sfx.ts`, `DungeonsStrip.tsx`, `artSlots.ts`, `overlaySeam.ts`; tests `tests/pkgA-stars.test.ts`, `pkgA-petty.test.tsx`, `pkgA-ui.test.tsx`, `pkgA-balance.test.ts`, `tests/e2e/pkga.e2e.mjs`. Seams in shared files listed below.
- Status: ready for review (not pushed; version unchanged)

## Work performed
- **Stars** (`stars.ts`): Repelled (a win), Nothing stolen (no gold in the loot sack, nothing taken), Under par, Damage report on a loss (party under 50% HP). A party keeps its best stars for good, at most three (Damage report stands in for one). HQ only; random replays and Leaves earn none; a buyout's one-raid re-clear scores nothing beyond its roster.
- **Par (lead decision):** from the threat read of the party at the doors (`threat.gateThreat`, scratch seeds, 2 sims a gate): the alarm turn of the first boss room before the Heart the read gives the crew, else the turn before the Heart. Worked out only for a win downed between the first boss room and the Heart (before it the star is certain, at the Heart it is missed), so raid starts, Leaves and losses cost no battles. Handbook › Performance Stars.
- **Reviews and chests:** 9 / 18 / 27 stars (the proposal's 6 / 15 / 24, tuned for doc 44's 8–12 h band) (Regional Office, Divisional HQ, Flagship): a supply crate and one of three permanent perks for that dungeon (+1 permit, +10% supervisor pay, +1 Heart desk; each at most twice). Star chests at 10 / 20 / 30: supply, rare, rare (the proposal's legendary, tuned), with souls. Reviews wait for their pick; nothing expires; nothing is bought.
- **Perks** live in the book (`company.stars`, survives a buyout) and are mirrored onto the HQ dungeons (`DungeonState.perks`) by `syncPerks` on every raid end and every load, so desks, pay and permits read them from the dungeon.
- **Replay for the missing stars:** `startStarReplay` meets party k of a cleared dungeon at its original strength (a replay: no progress, crate, voucher or first-clear pay). Blocked before the clear, for a full party, for the Nemesis slot and when nobody is posted.
- **UI:** the statement's star row (pop-in, reduced motion static), the star bar with the next review and what waits; the Dungeons strip under the header with the rank track (★ 7/30 · office) opening the rank sheet (rail, chests, Case files party cards with Replay); the review ceremony on the v1.0 ceremony letter with a radio pick of three. Art paths in one table (`artSlots.ts`), stand-ins until queue item 20.
- **Petty Cash** (`pettyCash.ts`, `PettyCash.tsx`): ~1 in 6 frontier HQ wins from Dungeon 3 (doc 44 tuning: D1–D2 envelopes moved the 1 h / 3 h companies and broke the board-bites probe, HP at the final boss 0.678 > 0.66 and smart forks +4.9 < 6; from D3 0.616 and +8.3), from the raid's seed; three envelopes with the ladder shown first; odds 5 / 60 / 28 / 7%; prizes 5 / 12 / 35% of the gold the win paid; never two blanks in a row; Auto-continue picks at once; Next raid, Back and the next raid's end open an unopened set (never lost). Sound hooks `envelope_flip` / `jackpot` go to no-op stubs (`sfx.ts`). Generic `prizeDraw(rng, table, pity)` for the lead to unify with Competitor Analysis.
- **Simulator:** `spend` takes every due review (desk, then pay, then permit) and opens every ready chest; Petty Cash settles in the engine. New LONG_GUARDS test `tests/pkgA-balance.test.ts` (shares of raid gold, souls and gear).
- **v0.14.0 rules (coordinator):** styles only in the feature folder, on the system tokens with v9 fallbacks; every Package A popup and takeover asks through `results/overlaySeam.ts`, a stand-in for the shell's `useOverlay` (one line to swap at the merge).

## Shared files touched (one seam each)
- `engine/raid.ts`: `finishRaid` wraps its settled company in `afterRaid(…, r, c)` and the auto-equip branch reads `done.lastOutcome` (2 lines + 1 import).
- `engine/save.ts`: `repair` ends with `repairPackageA(…)` (1 line + 1 import).
- `engine/dungeon.ts`: `capacity` adds `perkDesks(d, gate)`; `pendingIncome` multiplies gold and souls by `perkPayMult(d)` (+ import).
- `engine/franchise.ts`: `dungeonPermits(d)` (allowance + perk permits) used by `permitsLeft` and `planLayout`; `engine/remodel.ts` and `ui/FranchiseEditor.tsx` show the same allowance.
- `engine/simulate.ts`: `spend` calls `settleStars`.
- `ui/HomeScreen.tsx`: one `<DungeonsStrip>` under the header. `ui/help/handbook.ts`: two pages.
- Not touched: board.ts, RaidView.tsx, ui/board/, Navigation, nav.ts, V04App, ui/shell, ui/town, system CSS, Crew, Package C, siteVisit*, art.

## Evidence & reproducible steps
- Measured with the doc 44 levers (`tools`-free scratch runs on the realistic and stock players): D2 clear on `pace-a` 1.38 h (off) → 1.13 h with D1–D2 reviews → 1.38 h with reviews from D3; star-chest souls 6/20/50 → 77.6% of raid souls over 40 h (4 seeds) → retuned 3/10/25.
- Gate results: see the ledger entry and the hand-back.

## Outstanding decisions / defects / handoff
- Petty Cash pays about 0.3% of raid gold on the pot-only base (the lead expected 2–3%); based on the gold the win paid it is about 1.5%. A bigger share needs higher odds or prizes: Tommy's call.
- The review crate tiers and the perk caps (2 each) are this build's choice; the 30-star chest is only reachable in 10-party dungeons (D4+).

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261225-claude-pkgA-build-002 -->`
- Commit message contains the change ID; hash recorded externally.
