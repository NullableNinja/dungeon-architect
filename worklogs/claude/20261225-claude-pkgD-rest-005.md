# 20261225-claude-pkgD-rest-005

- Change ID: 20261225-claude-pkgD-rest-005
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, front-end engineer (Package D remaining pieces)
- Task ID and branch: Package D remaining items / claude/v1-pkgd-rest
- Base: claude/v1-next (cc756b6)
- Scope / owned paths: src/v04/ui/hq/FirstPaycheck.tsx, src/v04/ui/hq/paycheck.css (new); src/v04/ui/V04App.tsx (mount); tests/pkgD-first-paycheck.test.tsx
- Status: done

## Work performed
- `firstPaycheckDue(c, now)` (pure) and the pop-up. The seen flag lives in `CompanyState.seen`, which old saves already carry or lack (a missing list reads as nothing seen), so loading is unchanged.
- Screenshot save built in the scratchpad from `newPlayerCompany` + `afterFirstSessionRaid` + `stampInterim` an hour back (not committed).

## Evidence
- `npx vitest run tests/pkgD-first-paycheck.test.tsx tests/v1-system-lint.test.ts` 19 passed.

## Open
- On a cold load the away sheet (also a collect) can come first; if the player collects there, that was the first paycheck and the pop-up never shows (by design: never two pay-outs for one thing).
