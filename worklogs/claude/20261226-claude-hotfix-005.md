# 20261226-claude-hotfix-005

- Change ID: 20261226-claude-hotfix-005
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, hotfix engineer (sent by the lead developer)
- Task ID and branch: v0.31 hotfix bug 5 → claude/hotfix-v031
- Base commit / target branch: 9b25286 / claude/hotfix-v031
- Scope / owned paths: src/v04/ui/StaffingPlan.tsx, tests/hotfix-v031.test.tsx, PROJECT_LEDGER.md, this log
- Status: done

## Cause
- The Auto-merge sheet's ledger (StaffingPlan.tsx, `AutoMergeButton`) wrote `{before} → {after}<small>{leave} leave</small>`. Only a 4px CSS margin kept the after-count and the note apart, so the text players and screen readers get was "24 → 1212 leave". "Desks filled" ("… → 12none empty") and "Crew power" ("… → 1.3K+5%") had the same join. No number was wrong: `mergeLedger` is right (pkgB-bulk checks it).

## Fix
- Each of the three notes starts with " · ", so the rows read "33 → 21 · 12 leave", "… → … · none empty" and "… → … · +5%". Copy only; no rule or number changed.

## Evidence & reproducible steps
- tests/hotfix-v031.test.tsx "hotfix-005": the 8h save at 1e7 gold, sheet opened. The Payroll row equals `${staffBefore} → ${staffAfter} · ${leave} leave`, and every before → after row with a note matches `X → Y · note`. It failed before ("33 → 2112 leave") and passes after. pkgB-bulk passes (its `toContain('12 leave')` still holds). tsc 0.
