# 20261225-claude-ladder-003

- Change ID: 20261225-claude-ladder-003
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, engineer (cloud session delegated by the lead)
- Task ID and branch: ChatGPT queue item 24, re-run on the merged tree (v1-next 39847f5, merged in 20261225-claude-ladder-002) → claude/v1-ladder-autopick
- Base commit / target branch: 7de9153 / claude/v1-ladder-autopick
- Scope / owned paths: docs/proposals/pkg-C/LADDER_TUNING.md (§7), docs/proposals/pkg-C/sim/2026-12-25-ladder-*-v1next.*, PROJECT_LEDGER.md, this log
- Status: done. The conclusion holds; batch 1 stays off

## Work performed
- Screened 7 variants at 20 h on 8 seeds.
- Ran the full 40 h, 4-player, 4-seed table (today, as built, growth 1.15): 48 runs, merged with `EMPIRE_MERGE`.

## Evidence & reproducible steps
- The commands are as in 20261225-claude-ladder-001.
- **Gates on the merged tip** (7de9153 plus this docs commit):
  - `npx tsc --noEmit` 0;
  - `npx vitest run`: 178 files passed, 25 skipped; 2437 tests passed, 161 skipped, 0 failed;
  - `LONG_GUARDS=1 npx vitest run tests/v10-balance.test.ts`: 54/54 (392 s);
  - `npm run build` OK;
  - 16/16 `art-source/*/validate.py` PASS;
  - `site-visit.e2e.mjs` + `town.e2e.mjs`: 16 passed (2.2 min). Local config importing `tests/e2e/playwright.config.mjs`, webServer `npx vite preview --port 4855 --strictPort`, `/opt/pw-browsers/chromium`, `--retries=1 --trace off`; the config is not committed.

## Risks / handoff
- Today's dedicated player now reads 71.6% at 10–12 h on 4 seeds (75.1% on 8), so the band fails with batch 1 off as well. That is for whoever owns the doc 41 band.
