# 20261224-claude-audit-vera-001

- Change ID: 20261224-claude-audit-vera-001
- Date/time (timezone): 2026-12-23 (America/Chicago); 2026-12-23 UTC
- Actor / role: Claude sub-agent, "Vera" persona (security engineer and economy-exploit hunter), overnight audit
- Task ID and branch: overnight game audit (Tommy: stress test, bugs, exploits, security); worktree branch `worktree-agent-a1bcf02825f54628f`, reset to `origin/claude/focused-ptolemy-0g8hln`
- Base commit: c3e712e (live v0.9.0 plus the batch 4 art), rebased onto 66c66ea (v0.9.1 live, UI-only changes) and re-verified: every probe number identical, `npm audit` clean. v0.10 work was read on local `v10-int` at a0487f7, in a scratch worktree that has since been removed.
- Status: see ledger entry

## Work performed
- Read AGENTS.md, docs/34 (the previous exploit audit and its v0.8 fixes), docs/36, docs/38, docs/35 and the franchise design doc, and the 2026-12-23 ledger entries.
- Re-ran the doc 34 probes and the v0.8 regression tests to confirm the earlier fixes hold.
- Attacked the newer systems:
  - Remodel / Franchise Builder: permits, the stockroom, refunds, synergies, layout codes;
  - Red Tape tokens; Exit Interview vouchers; the Hoard cap; Leave-loses-loot;
  - `withStaffBanking`, clock debt, the unlock rollout and grandfathering, Auto-merge and the Staffing plan;
  - the v0.10 stances, incidents and Red Tape complaint.
- Security review:
  - looked for HTML sinks; fuzzed save and layout-code decoding (prototype keys, huge numbers, deep nesting, malformed base64);
  - tested storage quota and multi-tab behaviour in a browser;
  - checked headers and the feasibility of a CSP in a browser;
  - ran `npm audit` and scanned for secrets;
  - checked for a service worker.
- Wrote report-only probes in `tests/audit-probes/vera-probes.test.ts`. The file is skipped unless `VERA_PROBES=1`.
- Wrote the report: `docs/audits/2026-12-24-vera-exploits-security.md`.
- No gameplay code changed.

## Evidence & reproducible steps
- `VERA_PROBES=1 npx vitest run tests/audit-probes --reporter=verbose --silent=false`: 15/15 pass (about 40 s). Without the variable the file is skipped (15 skipped).
- `EXPLOIT_PROBES=1 npx vitest run tests/exploit-probes tests/v08-exploit-fixes.test.ts`: 31/31 pass on c3e712e.
- `npx tsc --noEmit`: exit 0. `npm run build`: OK.
- `npm audit --omit=dev` and the full `npm audit`: 0 vulnerabilities each.
- Secrets scan of tracked names, contents and full history: no hits.
- Playwright (Chromium at `/opt/pw-browsers/chromium`, 390×844, `vite preview --port 4221`, the 12 h save injected):
  - two-tab rollback: 1,668,864 gold went back to 4,588;
  - quota: the Collect was not saved and the toast was shown;
  - a `<meta>` CSP gave 0 violations, 0 errors and 57 of 57 images.
- Key numbers:
  - VERA-01: build-site wall on Dungeon 6, levels/h 38.8 → 79.1; supervisor gold/h 51,006 → 165,321 after Reset.
  - VERA-02: next trap at Dungeon 8 costs 17,650 in the drawer and 1,078 in the tray.
  - VERA-03: Dungeon 5 median clear 5.91 h with Show all features, against 6.40 h legit and 7.50 h default.
  - VERA-05: 5 upgrades before Collect cost 7,273 and return 9,001.

## Outstanding decisions / defects / handoff
- Every fix changes gameplay or rules, so each needs Tommy's approval. The report's ranked table gives the order (VERA-01 first).
- Tommy's calls:
  - VERA-06: whether locks should protect items from theft;
  - VERA-02: which of the two trap prices to keep;
  - vouchers in division tracks (in Verified sound).
- The v0.10 probe is described in appendix B of the report and is not committed, because it imports `v10-int`-only modules.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261224-claude-audit-vera-001 -->`
