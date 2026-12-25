# 20261225-claude-qa-vera-003

- Change ID: 20261225-claude-qa-vera-003
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, QA engineer (Vera's half of doc 65 B2)
- Task ID and branch: doc 65 B2 → `claude/v1-qa-vera` (no PR)
- Base commit / target branch: 18a9db7 (20261225-claude-qa-vera-002) / claude/focused-ptolemy-0g8hln
- Scope / owned paths: docs/audits/2026-12-25-v022-qa-vera.md (new), tests/audit-probes/vera22/* (new, skipped unless `VERA22_PROBES=1`), tools/sim/vera22Sudden.sim.ts (new, skipped unless `VERA22_SUDDEN` / `VERA22_FIRST`), PROJECT_LEDGER.md, this log
- No engine or UI code in this change. No balance value changed anywhere in the three commits.
- Status: done

## Work performed
- Probed every system added since v0.10.6 (Competitor Analysis, Package B Crew economy, the drag Staffing board, Package C, board shapes and Renovate, the new Lords' loot pools, save codes). Four probe passes in parallel wrote 52 engine probes; every finding was re-run on the fixed tip by hand.
- Results: 2 High (fixed in -001 and -002), 0 Critical, 6 Medium open (5 new + V1-02), 17 Low open. Full list and suggested fixes in the audit doc.
- Guards: `LONG_GUARDS=1` and the doc 44 §8.2 4-seed run (roaming and dedicated, flag on).
- Analyses, report only: sudden death's ×6 heals (stalemate risk; recommend √6 like DoT ticks, for the lead) and the first hour (D2 at 105–133 min, inside the guarded 1.2–6 h band; the D2 champion is the wall).
- The sudden-death counterfactual used a one-line local change to `battle.ts` `healScale`, inert unless a global was set, reverted with `git checkout` before any commit (`grep "VERA22 TEMP" src` empty at every commit).

## Evidence & reproducible steps
- `VERA22_PROBES=1 npx vitest run tests/audit-probes/vera22/ --reporter=verbose --silent=false`: 52/52 pass on the tip. Before the VQ-01 and VQ-02 probes were flipped to the fixed behaviour they failed on the tip, as expected.
- `npx tsc --noEmit`: 0 errors.
- `npx vitest run --maxWorkers=2` (tip 18a9db7): 154 files passed, 19 skipped; 2,220 tests passed, 129 skipped, 0 failed.
- `LONG_GUARDS=1 npx vitest run tests/v10-balance.test.ts`: 54/54 on 3e7a5a2 (362 s) and 54/54 on 18a9db7 (340 s).
- `ECON_STUDY=1 ECON_FLAG=on npx vitest run --config tools/sim/vitest.config.ts tools/sim/econ.sim.ts` on 3e7a5a2: every guard and band green (table in the audit doc §4); dedicated idle depth ratio exactly 1.5 (the limit).
- `npm run build`: OK (sw: 27 shell files, version 935f8745442a).
- e2e: `tests/e2e/site-visit.e2e.mjs` with a local config (webServer `npx vite preview --port 4863`, Chromium at /opt/pw-browsers/chromium, not committed), `--retries=1 --trace off --workers=2`: 12/12 (phone and small).
- `VERA22_SUDDEN=1 VERA22_BOTH=1 VERA22_N=8,13,20` and `VERA22_FIRST=1` on `tools/sim/vera22Sudden.sim.ts`: raw lines in the audit doc §5–6.

## Risks / open items for the lead
- Medium: VQ-03/VQ-04 (Renovate, the Dungeons tab team's files), VQ-05 (Industry Report), VQ-06/VQ-07 (save guard), V1-02 (Tommy).
- VQ-13 must be fixed before rules batch 1 ships (High then).
- Balance (not changed): the sudden-death heal scale; the D2 champion wall after Tommy's playtest.
- Not browser-tested this pass: two tabs and rapid taps on the new sheets (engine-checked only).
