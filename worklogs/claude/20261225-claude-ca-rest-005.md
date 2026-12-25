# 20261225-claude-ca-rest-005

- Change ID: 20261225-claude-ca-rest-005
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, engineer (Competitor Analysis remainder: final gates)
- Task ID and branch: CA rest, gates → claude/v1-ca-rest
- Base commit / target branch: be03be0 / claude/v1-ca-rest
- Scope / owned paths: src/v04/ui/siteVisit/siteVisit.css (one existing rule), PROJECT_LEDGER.md, this log
- Status: done

## Work performed
- Final screenshots: the Mystery door's "?" plaque sat off-centre in the top-left corner. The existing plaque-icon rule now centres it and gives it the display face. No selector added (siteVisit.css stays at the 567 baseline).
- Ran every gate on the branch tip.

## Evidence & reproducible steps
- `npx tsc --noEmit`: 0.
- `npx vitest run`: 155 files, 2229 passed / 77 skipped / 0 failed (on 4c3c495, which carries all the game code; -004 adds a test that passed alone, and this commit one CSS rule: lint + doorways + Site Visit UI 28/28 after it).
- `LONG_GUARDS=1 npx vitest run tests/v10-balance.test.ts`: 54 passed (318 s).
- `npm run build`: OK (main 1,725.40 kB; SiteVisitScreen 184.17 kB + CSS 55.78 kB).
- `python3 -I art-source/*/validate.py`: 16 PASS.
- e2e, local config importing `tests/e2e/playwright.config.mjs` with webServer `npx vite preview --port 4869 --strictPort`, Chromium `/opt/pw-browsers/chromium`, `--retries=1 --trace off --workers=2`: `site-visit.e2e.mjs` 12 passed (phone + small); the full phone suite 85 passed, 1 skipped (the existing small-phone long-press skip), 0 failed, 0 flaky (5.5 min).
- Doorway screenshots at 390×844, DSF 2, looked at: `/tmp/claude-0/s/191175619215/scratchpad/shots/{event-ch1,event-ch2,mystery-ch2-postal,secret-ch2,ceo-ch2}.png` (crops `*-door.png`, `*-crop.png`).
- `@playwright/test` was resolved through an untracked re-export of the pre-installed Playwright (`tests/e2e/node_modules`, gitignored); nothing installed.

## Outstanding / handoff
- See the hand-back in -003 and the report `docs/audits/2026-12-25-ca-guards.md` §5 and §7.
