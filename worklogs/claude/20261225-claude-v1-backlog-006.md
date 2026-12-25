# 20261225-claude-v1-backlog-006

- Change ID: 20261225-claude-v1-backlog-006
- Date/time (timezone): 2026-12-25 (UTC)
- Actor / role: Claude, engineer (v1.0 backlog team)
- Task ID and branch: merge `origin/claude/v1-next` (f272692) into v1-backlog (backlog items -001…-005 on 986fd0e), at the coordinator's request; merge, not rebase
- Status: merged and re-gated; not pushed

## Conflicts and how they were resolved
- **Handbook (item 1 × the B7 pages and Package A pages).** The new page ids (`PKG_A_PAGE_IDS`, `V1_EXPLAIN_PAGE_IDS`, `PACKAGE_A_PAGE_IDS`) and the longer `PAGE_IDS` go in `help/handbookCore.ts`. The new pages and their engine imports go in the lazy `help/handbook.ts`. `PH_PAGE_TITLES` is regenerated from the page bodies: 50 pages, checked by the v06-help consistency test. The new `pageHidden` filter is carried into `help/HandbookDrawer.tsx`. `Help.tsx` keeps the lazy drawer.
- **Reward reveal (item 1 × Package D's ladder).** `RewardReveal.tsx` keeps Package D's ladder imports and timing. The confetti and the host stay in `reward/RewardHost.tsx`. The lazy chunk is now 8.9 kB, including the ladder.
- **Stylesheet order.** The raid redesign's `raidroom.css` import moved ahead of the guide sheets once `Help.tsx` stopped importing `TipsArchive`. I added a bare `import '../polish/TipsArchive'` to `Help.tsx`, and the merged CSS is now byte-identical to the integration's (`index-CZBiZNiC.css`).
- **RaidView.** I kept the raid room imports (`RaidChrome`, `raidroom.css`) and `EXPLAINERS` from `handbookCore`. "Staff it" is still on the Incident Report's `ThreatList`, and the raid chip is untouched.
- **Remodel.** `dungeonPermits` (incoming) and `retrapTile` (item 5) are both imported. The trap-kind change, Review thumbnails and Arrange-posts Undo auto-merged; their tests pass.
- **memoLog, marcus.ts, v06-help.** Both sides' imports are kept: `EXPLAIN_MARK` with `handbookCore`; `takeProjectSeconds` with `streakPresence`; `pageHidden` with the lazy drawer.
- **Line pools.** No caption moved. The incident caption is still in `BattleView`, the courier in `RaidView`, and the Security cameo moved to Package A's `results/Statement.tsx` with its `stations#` key unchanged.
- **Streak bonus on the statement.** One row in Package A's `StatementDetails`: "Desk streak bonus (in the gold above) · +N%", shown when `streakPct` is set.
- **Tests.** `tests/v1-explain.test.tsx` imports the drawer from its module and preloads the two lazy chunks before its fake clocks start. Its `RewardHost` import moved to `reward/RewardHost`.
- **Docs.** For `PROJECT_LEDGER.md`, both sides' entries are kept. For `docs/43`, I took the integration's statuses and re-applied this branch's five rows. The CSS baseline was regenerated and is unchanged.

## Evidence (merged tree)
- tsc: 0 errors.
- Full vitest (`--maxWorkers=2`): 169 files, 2398 passed, 78 skipped, 0 failed.
- `LONG_GUARDS=1 npx vitest run tests/v10-balance.test.ts tests/pkgA-balance.test.ts`: 55/55 (563 s).
- `npm run build`: OK. Every `art-source/*/validate.py` passes (16 of 16).
- Full phone e2e on port 4853 (local config, `/opt/pw-browsers/chromium`, `--retries=1 --trace off`): 107 passed, 1 skipped, 0 flaky.
- **Entry chunk:** f272692 1,825.87 kB raw (550.86 gzip) → merged 1,607.29 kB (522.17 gzip). That is −218.6 kB raw, −12.0%. Lazy: HandbookDrawer 32.5 kB, RewardReveal 8.9 kB. CSS identical.
- **Defend ready** (perf-probe method, 4× CPU, Slow 4G, 390×844, 7 interleaved runs each, load average 2–5):

  | | FCP | Defend ready | Longest load task |
  |---|---|---|---|
  | f272692, cold | 1372 ms | 4645 ms | 815 ms |
  | Merged, cold | 1380 ms | 4500 ms | 867 ms |
  | f272692, warm | 284 ms | 1040 ms | — |
  | Merged, warm | 296 ms | 1025 ms | — |

  Cold Defend ready is about −3%; warm is within noise.
