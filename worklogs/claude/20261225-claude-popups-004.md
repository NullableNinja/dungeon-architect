# 20261225-claude-popups-004

- Change ID: 20261225-claude-popups-004
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, front-end engineer (pop-up family, cloud sub-agent of the lead)
- Task ID and branch: Package D prototype 07, the pop-up family across the game; branch claude/v1-popups
- Base commit / target branch: 291ba53 (the Package D prototypes on top of the unreviewed "WIP popups" snapshot 1e82361) / claude/v1-popups (the lead merges; no PR)
- Scope / owned paths: docs/66_POPUP_FAMILY.md (new), src/v04/ui/system/system.css (one rule), tests/e2e/tabs.e2e.mjs and a11y.e2e.mjs (waits only), v04.css (dead rules), tests/fixtures/css-baseline.json, PROJECT_LEDGER.md
- Status: done (4 of 4: the inventory, and the gates on the final tree)

## Work performed
- docs/66_POPUP_FAMILY.md: the family's rules and the full inventory with each surface's status (family / converted / left for a team / not a pop-up), counts and CSS before and after.
- Popup body: a rich body (the unlock memo's list, a ledger) reads from the left; a one-line body stays centred, as in the prototype.
- Two e2e waits made robust (no names changed): the tabs tour's "Got it" tap tolerates its own locator handler having closed the card first (tabs.e2e.mjs), and the a11y test polls the root font size after choosing Large (a11y.e2e.mjs). Both failed only under parallel load and passed alone 6/6.
- Deleted the never-used `.v4-loot-pop` rules (no markup); the dead `.pm-popup` rule went out with paper.css in 002.

## Evidence & reproducible steps (final tree)
- `npx tsc --noEmit` 0.
- `npx vitest run`: 151 files passed, 12 skipped; 2181 tests passed, 77 skipped, 0 failed.
- `LONG_GUARDS=1 npx vitest run tests/v10-balance.test.ts`: 54/54.
- `npm run build` OK.
- every `art-source/*/validate.py`: 16 PASS.
- phone e2e: local Playwright config (phone project, webServer `npx vite preview --port 4851`, executablePath /opt/pw-browsers/chromium, `--retries=1 --trace off`); 43/43 passed, 0 flaky (an earlier run before the two test fixes: 41 passed, 1 flaky, 1 failed, all in the races above).
- Screenshots 390×844 DSF 2 with tests/e2e-style saves (8h, 1h, 3h, 20h golden saves, edited in memory only): before from 291ba53~2, after from the final tree; looked at each; fixed the four defects listed in 001 and 002.

## Open
- Not captured on screen: the champion intro (needs a champion raid) and the remodel discard popup (the 8 h save opens on a raid statement over the desk); both covered by unit tests, the remodel one by its e2e too.
- Left for other teams: docs/66 "Left for other teams".
