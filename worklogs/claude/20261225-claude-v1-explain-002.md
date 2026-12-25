# 20261225-claude-v1-explain-002

- Change ID: 20261225-claude-v1-explain-002
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, engineer (cloud session)
- Task ID and branch: v1.0 B7/B8 gate evidence, `claude/v1-v1-explain`
- Base commit / target branch: the 001 commit / `claude/v1-v1-explain`
- Scope / owned paths: PROJECT_LEDGER.md, this log (evidence only, no code)
- Status: READY FOR REVIEW

## Evidence & reproducible steps
- `LONG_GUARDS=1 npx vitest run tests/v10-balance.test.ts`: 54/54 passed (333 s).
- `npm run build`: OK (27 shell files precached).
- Phone e2e: local config copied from `tests/e2e/playwright.config.mjs` with baseURL and webServer `npx vite preview --port 4857 --strictPort` (not committed), the pre-installed Playwright 1.63 (`@playwright/test` resolved through an untracked shim to it), `--retries=1 --trace off`: 84 passed, 1 skipped, 1 flaky (`[small] a11y.e2e.mjs:103`, the Large text-size root font read 16 instead of 18 on the first try, passed on retry; Settings text size is not touched by this branch).
