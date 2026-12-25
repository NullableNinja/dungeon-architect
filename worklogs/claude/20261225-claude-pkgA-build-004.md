# 20261225-claude-pkgA-build-004

- Change ID: 20261225-claude-pkgA-build-004
- Date/time (timezone): 2026-12-25, UTC
- Actor / role: Claude (game systems engineer sub-agent, Package A)
- Task ID and branch: Package A gate record and doc 44 §8; worktree branch from `claude/focused-ptolemy-0g8hln`
- Base commit / target branch: on top of `20261225-claude-pkgA-build-003`; target `claude/focused-ptolemy-0g8hln`
- Scope / owned paths: `docs/44_BALANCE_PASS.md` §8 (new), ledger
- Status: ready for review (not pushed; docs only)

## Work performed
- Doc 44 §8: every tuned value with the reason, the guard table before (7e87fd4) and after (Package A), and what is short.

## Evidence & reproducible steps (each commit checked out clean; local Playwright config importing tests/e2e/playwright.config.mjs, chromium at /opt/pw-browsers/chromium, `--trace off`, ports 4801/4803)
- `20261225-claude-pkgA-build-001` (06): tsc 0; vitest 2 failures, both timing under load (threat-read "cheap", the storage-event tab test) and green alone; LONG_GUARDS 52/53, the failure is the greedy-envelope idle ratio 38.5 > 37.5, which fails the same at the base 7e87fd4 (no engine change in 06); build OK; all art validators, the processor test and the bake check pass; e2e 62 passed, 2 failed (the Big Call card, phone and small: fails the same at the base).
- `-002` (05 + Petty Cash): tsc 0; vitest 3 failures, all 5 s timeouts under load (v1-polish axe, the storage-event test, X-03) and green alone; LONG_GUARDS 54/54; build, validators, processor, bake OK; e2e 65 passed, 3 failed (the Big Call ×2 as at the base; a tabs walk of `raid-memo.json` on the phone, an explainer timing flake that passes on the other runs).
- `-003` (07): tsc 0; vitest 121 files passed, 13 skipped; 1,858 tests passed, 77 skipped; LONG_GUARDS 54/54 (with `tests/pkgA-balance.test.ts`); build OK; validators, processor, bake OK; e2e 68 passed, 2 failed (the Big Call ×2, as at the base). New e2e: `results.e2e.mjs` (win and loss statements), `pkga.e2e.mjs` (the review ceremony, Petty Cash, one Hostile Takeover), at 390×844 and 360×640, axe and the 12 px floor on each.
- Golden saves: the save-corpus suite and `tests/pkgA-stars.test.ts` load every golden save (no book, no perks, unchanged).

## Outstanding decisions / defects / handoff
- Doc 44 §8.3: the 8–12 h band is over (73.8%); the levers are listed there.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261225-claude-pkgA-build-004 -->`
- Commit message contains the change ID; hash recorded externally.
