# 20261226-claude-final-qa-004

- Change ID: 20261226-claude-final-qa-004
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (QA lead, final frozen-build re-check, doc 65 wave 3), with three Claude sub-agents (Rex stress, Vera exploits, C8 screenshots)
- Task ID and branch: doc 65 wave 3 (B1, B2, B4, B12 re-check), C1–C12 walk · `claude/v1-final-qa`
- Base commit / target branch: `claude/v1-next` 6800d7e (v0.29.0); gates on 2efd35b · hand-back to the lead
- Scope: `docs/audits/2026-12-26-v029-final-qa.md` (new), `docs/audits/2026-12-26-v029-evidence/` (12 contact sheets as WebP, the C8 index), `docs/65_V1_GAP.md` §5 (new v0.29.0 criterion table; the v0.21.0 table kept as §5a), probes `tests/audit-probes/v029-pw/` (browser, output git-ignored) and `tests/audit-probes/vera29/` (engine, gated on `VERA29_PROBES`). No game code.
- Status: ready for review.

## Result
- Critical 0. High 1, fixed (C8-01, `-002`). Medium 6, one fixed (REX29-01, `-003`). Lows: one fixed (VQ29-04, `-001`). No balance value changed.
- Verdict: the v1.0 candidate is ready to cut except for the listed ChatGPT items (item 29 Handbook voice, CA-2 to CA-5, the Town tab icon, copy round 2) and Tommy items (C3/C4 playtest, C7/C10/C11 phone checks, rule calls).
- REX29-03 was first graded High and given a test; the test passed without a fix (the second tap buys the next fix at its shown price), so it is a Medium UX hazard and the test was dropped.

## Gates on 2efd35b
- tsc 0; vitest 187 files / 2531 passed / 180 skipped / 0 failed; `LONG_GUARDS=1` v10 + pkgA + replay 62/62 (416 s); build OK; full phone e2e 153 passed / 1 skipped / 0 flaky (local config, `npx vite preview --port 4873 --strictPort --bypass-lock`, `--retries=1 --trace off`, Chromium `/opt/pw-browsers/chromium` via the pre-installed Playwright 1.63 linked into `tests/e2e/node_modules`).
- Baseline on 6800d7e: vitest 2529 passed; LONG 62/62; e2e 151 passed / 1 skipped.
- Probes: `REX_PROBES=1` rex-* 9 passed / 1 skipped; `V022_PROBES=1` save fuzz passed; `VERA29_PROBES=1` 17/17; vera22 82/83 and `VERA_PROBES` 14/15 (both failures stale probes, explained in the report); `MARCUS_PROBES` 10/10; `v1gap-walk` on fresh/3h/20h.

## Outstanding
- Open Mediums for the lead: REX29-02, REX29-03, VQ29-01, C8-08, FQ-01. Rule calls: VQ29-06 (Overtime's best dungeon).
- Not re-run on v0.29: browser boot-fuzz, two-tab, storage/badspeed, longrun, staffdrag/remodel probes (unchanged surfaces; e2e covers them).

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-final-qa-004 -->`
