# 20261225-claude-ca-rest-006

- Change ID: 20261225-claude-ca-rest-006
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, engineer (Competitor Analysis remainder: merge with the combined tree)
- Task ID and branch: CA rest → claude/v1-ca-rest, merging origin/claude/v1-next (f272692) at the lead's request
- Base commit / target branch: 088ac33 + f272692 / claude/v1-ca-rest
- Scope / owned paths: the merge; PROJECT_LEDGER.md (conflict); docs/audits/2026-12-25-ca-guards.md (§6 corrected, §8 added); this log
- Status: done

## Work performed
- `git fetch origin claude/v1-next && git merge` (not a rebase). The lead's message says v1-next carries v0.22.0's copy hookup, Package A, Package D, the raid redesign and the Crew screens.
- One conflict: PROJECT_LEDGER.md, where both sides appended entries at the end. Kept both, v1-next's first and then this branch's. All 541 change markers from both parents are retained, with no duplicates. `tests/fixtures/css-baseline.json` merged cleanly (siteVisit.css 567). v1-next touches none of this branch's engine, Site Visit or simulator files.
- **Correction:** re-running the proposal model on the merge, its JSON differed from my "after item 3" run. Re-run on the pre-merge tip 088ac33 in a scratch worktree: byte-identical to the merge, so the merge changes nothing. The difference is my own retune. My item-3 "after" run was taken before the `dayGrowth` change, and the model's v1 base reads `VISIT.dayGrowth`. So the proposal model is **20/40** on the final tip, not 23/40, and the item-3 ledger entry, its work log and report §6 were wrong to call it byte-identical. Report §6 is corrected and §8 lists every changed row. The new proposal-model campaign misses (Brimstone 36.67, Spire 36.04) are the model's stale leanings; the shipped engine passes everywhere.

## Evidence & reproducible steps
- `npx tsc --noEmit`: 0.
- `npx vitest run`: 179 files, 2386 passed / 78 skipped / 0 failed.
- `npm run build`: OK (main 1,827.33 kB, SiteVisitScreen 184.19 kB). 16 validators PASS.
- Shipped-engine study (`SITE_VISIT_META=1 SITE_VISIT_SEEDS=60`): passed; rows byte-identical to the pre-merge run (first visit 27.92, chapters 18.33–33.33, pay ≤ 55% / 47%, tree 41.2 visits).
- Proposal study: 5 passed; 20/40 guards; byte-identical at 088ac33 and on the merge.
- LONG guards and e2e: see the ledger entry.
- `LONG_GUARDS=1 npx vitest run tests/v10-balance.test.ts`: 54 passed (404 s).
- e2e on the merged build (webServer `npx vite preview --port 4869`, `--retries=1 --trace off --workers=2`): 107 passed, 1 skipped (the existing small-phone long-press skip), 0 failed, 0 flaky (6.4 min). Site Visit 12 of them.

## Outstanding / handoff
- As in -003 and the report: the retune is reversible, for the lead to keep or revert; class spread §7; Contract Terms §5. Optionally give the proposal model its own day growth of 1.048 (§8, Codex's model).
