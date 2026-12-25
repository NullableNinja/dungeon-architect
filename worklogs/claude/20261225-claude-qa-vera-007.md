# 20261225-claude-qa-vera-007

- Change ID: 20261225-claude-qa-vera-007
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, QA engineer (Vera's half of doc 65 B2, round 2)
- Task ID and branch: doc 65 B2 → `claude/v1-qa-vera` (no PR)
- Base commit / target branch: b1c8f57 (20261225-claude-qa-vera-006) / claude/focused-ptolemy-0g8hln
- Scope / owned paths: docs/audits/2026-12-25-v022-qa-vera.md (§7 round 2, §8 left open), tests/audit-probes/vera22/{pkg-a-results,projects,projects-ui,in-tray,saves-loot}.* (new, skipped unless `VERA22_PROBES=1`), PROJECT_LEDGER.md, this log
- No engine or UI code. No balance value changed.
- Status: done

## Work performed
- Round 2 at the lead's request: Petty Cash (reload, two tabs), star chests and reviews, Hostile Takeover and Overtime (banking, crates, leaving mid-run), HQ Claim all, the new loot pools on old saves. Two probe passes in parallel; every finding re-run on the tip.
- Results: 1 High (VQ-25, fixed in -006), 3 Medium open (VQ-26 Petty Cash pick-scum through a save code, VQ-28 Overtime stamina by re-posting, VQ-29 crate order through a save code), 4 Low open (VQ-27, VQ-30, VQ-31, VQ-32). Claim all, the ladder, Takeover and old saves held.

## Evidence & reproducible steps
- `VERA22_PROBES=1 npx vitest run tests/audit-probes/vera22/`: 83/83 on the tip (the VQ-25 probes assert the fix; PU2 asserts the open VQ-27).
- `npx tsc --noEmit`: 0. Full suite at b1c8f57: 2,380 passed, 0 failed.
- `LONG_GUARDS=1`: 54/54 on a561dd6 and b1c8f57.
- `ECON_STUDY=1 ECON_FLAG=on` (default parts) on a561dd6: every guard passes except roaming frontier win 8–12 h, 70.4% against 55–70%. Package A read 66.2% on its branch; doc 44 §9 puts this rate's noise at 3–5 points. Reported for the lead, not tuned.
- `npm run build`: OK (sw version bbab3098a8bb). `pkga.e2e.mjs` (preview port 4863, `--retries=1 --trace off`): 6/6.
