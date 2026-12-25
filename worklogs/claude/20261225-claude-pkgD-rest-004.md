# 20261225-claude-pkgD-rest-004

- Change ID: 20261225-claude-pkgD-rest-004
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, front-end engineer (Package D remaining pieces)
- Task ID and branch: Package D remaining items / claude/v1-pkgd-rest
- Base: claude/v1-next (cc756b6)
- Scope / owned paths: src/v04/ui/system/IncomeBar.tsx, src/v04/ui/system/income.css (new); src/v04/ui/empire/BranchOffices.tsx (ShiftBar), src/v04/ui/empire/empire.css; tests/pkgD-income.test.tsx; tests/fixtures/css-baseline.json
- Status: done

## Work performed
- IncomeBar: phase, running shimmer, idle reason, pop + throttled tick, reduced quarter steps (with `!important` to beat the global 1 ms reduced rule, else the bar would sit empty).
- Branch Offices rows use it; the row's index pitches its tick.

## Evidence
- `npx vitest run tests/pkgD-income.test.tsx tests/v1-system-lint.test.ts` + Branch Offices tests: pass.
- Screenshots 390×844 DSF 2 (scratchpad shots/01-income-*), full and reduced.

## Open
- Supervisor rows elsewhere (the Dungeons tab, owned by another team now) can mount the same component later.
