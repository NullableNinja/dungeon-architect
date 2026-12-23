# 20261225-claude-v1-experience-001

- Change ID: 20261225-claude-v1-experience-001
- Date/time (timezone): 2026-12-23 UTC (v1.0 readiness batch, dated 2026-12-25)
- Actor / role: Claude sub-agent, "Dana, Marcus and Priya" review team (fresh-player experience, systems, retention and ethics), v1.0 readiness audit
- Task ID and branch: v1.0 readiness audit of doc 43 C3, C4, C5, C6, C7 and C12; worktree branch reset to local `v1-int`
- Base commit: fea0449 (package version 0.10.6)
- Status: see ledger entry

## Work performed
- Read docs/43, 42, 44 and 49 and the 2026-12-24 Dana, Marcus and Priya audits.
- Wrote a persistent Playwright "player" driver, `tests/audit-probes/v1r-pw/driver.cjs` (gated on `V1R_DRIVER=1`): one JS body per HTTP POST, the fake clock to compress board waits, and a state file so a killed browser can resume.
- Played a fresh company twice at 390×844:
  - run 1 by hand for ~28 effective minutes (the browser was killed under machine load and its save lost);
  - run 2 from a fresh company to minute 60 as a commuter (Auto-continue at 4×, by hand when invited), then a 9-hour absence, a return and Clock out.
- Sampled the 20 h golden save at 4× on Auto-continue (a D13 champion raid).
- Re-ran the balance runner (quick, stance, 40 h long for `real` and `real-remodel`) and Marcus's probes M-01 to M-10 on v0.10.6.
- Added report-only probes `tests/audit-probes/v1-readiness-probes.test.ts` (gated on `V1R_PROBES=1`): buyout plans against never selling, crew ×2 at 20 h, 40 h, D8 and D20, the idle schedule, and gold by source.
- Wrote `docs/audits/2026-12-25-v1-readiness-experience.md`: diary, old-against-new fun curve, systems numbers, the five ethics rules, criterion scores, the top 15 and three "make it special" moves.
- Added the criterion status table to docs/43 (C3, C4, C5, C6, C7, C12) and a pointer from the R-032 row to the idle re-simulation.
- No product code changed.

## Evidence & reproducible steps
- `git reset --hard v1-int` (fea0449), `npm ci`, `(cd tests/e2e && npm ci)`, `npm run build`, `npx vite preview --port 4291`.
- Driver: from `tests/e2e`, `V1R_DRIVER=1 STATE=<file> URL=http://localhost:4291/ SHOTS=<dir> node ../audit-probes/v1r-pw/driver.cjs 4392`.
- 75 screenshots in `/tmp/claude-0/s/497567161513/scratchpad/readiness/` (not committed); the report's appendix B indexes the cited ones.
- `BALANCE_STUDY=1 BALANCE_POLICIES=real,real-remodel npx vitest run --config tools/sim/vitest.config.ts tools/sim/balance.sim.ts` (506 s): reproduces doc 44 §5.4 (D32 at 40 h, 60.2% / 77.8%, ratio 1.2; real-remodel D34, 72.5% / 82.9%).
- `MARCUS_PROBES=1 npx vitest run tests/audit-probes/marcus-probes.test.ts --silent=false` (83 s): stock 12 h company at D9 at 41.7% under every lever; 20 h at D15 95.8%, crew ×2 +4.2; gold find +299%; Sewer +25 at 12 h; autoRemodel −8 at 20 h.
- `V1R_PROBES=1 V1R_PARTS=buyout npx vitest run tests/audit-probes/v1-readiness-probes.test.ts --silent=false` (2,316 s): never sell D33 at 40 h; ladder D8 → D15 → D25 → D40 reaches D40 on all 4 seeds; every selling plan wins 99.5–100% from 18 h.
- `V1R_PARTS=late` (265 s): crew ×2 median +16.7 at 20 h and 40 h; D8 mid-frontier mean +12.5; D20 +20.8.
- `V1R_PARTS=idle` (710 s): 3 × 20 min a day: D37 / D51 / D57 / D64 at 10 / 20 / 30 / 40 h of play, 99.6% frontier wins in hours 8–12, gold 1.7 × 10¹³ – 1.3 × 10¹⁶ at 40 h (35 real days).
- `V1R_PARTS=idlebook` (64 s): supervisor income in hours 8–12 is 1.5 × 10⁶ continuous against 3.9 × 10¹⁴ idle.
- `npx tsc --noEmit` clean; the probe file is skipped in the normal suite (4 skipped).
- `python3 scripts/check_ledger.py --staged`: exit 0 (see commit).

## Outstanding decisions / defects / handoff
- Criterion scores: C3 met (pending Tommy's playtest); C4 not met; C5 partly met; C6 partly met; C7 partly met; C12 not met.
- Top blockers for Tommy and the lead: the idle runaway (R-032, a rule decision), the two first-hour quit points (a first-company rule), the first clear auto-filing under Auto-continue, late fight length, explainer timing and stacking.
- Not verified here: sound by ear, the promotion ceremony, the Case Files "NEW FILE" pop, real phones.
- One unconfirmed observation: after Clock out, a 9-hour absence and the away sheet, no shift report appeared once (the second trial showed it). The harness fires `pagehide` on every command, so this needs a clean repro before it is called a bug.
- Housekeeping: two probe logs were written by mistake to `/buyout.log` and `/marcus.log` at the filesystem root (outside the repo); copies are in the scratchpad. The removal was refused by a safety check, so they are left for a person to delete.
- Fun ratings are persona reads through automation (AGENTS.md), not a declaration of fun.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261225-claude-v1-experience-001 -->`
