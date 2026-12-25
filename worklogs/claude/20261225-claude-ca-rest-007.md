# 20261225-claude-ca-rest-007

- Change ID: 20261225-claude-ca-rest-007
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, engineer (Competitor Analysis remainder: the lead's decision, second merge)
- Task ID and branch: CA rest → claude/v1-ca-rest, merging origin/claude/v1-next (e9ff66d, v0.24.0) at the lead's request
- Base commit / target branch: 267ae05 + e9ff66d / claude/v1-ca-rest
- Scope / owned paths: the merge; docs/43_V1_PLAN.md (one decision row); PROJECT_LEDGER.md and tests/fixtures/css-baseline.json (conflicts); this log
- Status: done

## Work performed
- **The lead keeps the retune** (dayGrowth 1.047, Pandemonium 1.049, Undertow CEO hit 1.41). Logged as a row in doc 43's decisions log, by "lead (delegated)".
- Merged v1-next (v0.24.0: Packages A and D, the raid redesign, the Crew screens, Vera's VQ-01 Exclusivity Deal and VQ-02 Field Agents fixes, sudden-death heals at 6^0.75), with a merge commit, not a rebase.
- Conflicts:
  - `tests/fixtures/css-baseline.json`: took v1-next's lowered baselines, then set only siteVisit.css back to this branch's 567 (its real count; the lint test passes).
  - `PROJECT_LEDGER.md`: kept both sides' appended entries; all markers from both parents retained, no duplicates.
- What v1-next brings into my files: VQ-01's `dealHand` in siteVisit.ts (picks lapse when no hand can be dealt), VQ-02 in siteVisitCore.ts, and battle.ts's sudden-death heal exponent. That exponent acts only where `mods.suddenDeath` is set, which is the main game's raids; the Site Visit's sudden death is mode-side.

## Evidence & reproducible steps
- `npx tsc --noEmit`: 0.
- `npx vitest run`: 190 files, 2405 passed / 130 skipped / 0 failed.
- CEO win-rate study (`SITE_VISIT_META=1 SITE_VISIT_SEEDS=60 npx vitest run --config tools/sim/vitest.config.ts tools/sim/siteVisitMeta.sim.ts`): passed. Rows byte-identical to the pre-merge run: first visit 27.92; chapters 18.33 / 22.92 / 21.88 / 33.33 / 31.25 / 19.79 / 18.96; pay ≤ 55% / 47% of a raid at 1× / 4×; tree 41.2 visits; full meta ch8 43.13, ch1 91.04.
- `npm run build`: OK (main 1,833.58 kB; SiteVisitScreen 184.98 kB). 16/16 validators PASS.
- `LONG_GUARDS=1 npx vitest run tests/v10-balance.test.ts`: 54 passed (431 s).
- e2e on the merged build (webServer `npx vite preview --port 4869`, `--retries=1 --trace off --workers=2`): 107 passed, 1 skipped (the existing small-phone long-press skip), 0 failed, 0 flaky (6.4 min).

## Outstanding / handoff
- Report §5 (Contract Terms), §7 (class spread) and §8 (the proposal model's own day growth) remain recommendations for the lead.
