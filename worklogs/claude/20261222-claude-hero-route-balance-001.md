# 20261222-claude-hero-route-balance-001

- Change ID: 20261222-claude-hero-route-balance-001
- Date/time (timezone): 2026-12-21 18:25 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: HERO-ROUTE (DEC-036); claude/focused-ptolemy-0g8hln
- Base commit: 2c60f4b
- Status: see ledger entry

## Work performed
- ROUTE_TUNING in route.ts, applied only on hero-route shifts: King +4 ATK / +1 DEF, guards +1 ATK ('home turf'). Seeded simple-policy simulator in tests/route-balance.test.ts. Untuned baseline: 4% wins, 89% of heroes reach the King. Sweep (300 seeds): chosen values give best-placement 60% vs worst-placement 49% wins, ~20/40 core lost per win; champion wins ~38% when reached. Ruling: added the guard knob rather than touching hero threat, to keep the placement decision meaningful.

## Evidence & reproducible steps
- tests/route-balance.test.ts: winRate 0.595, meanCoreLost 19.9, champion pass 0.62, King reached 84% (200 seeds); asserts 40-80% band. Full suite 202/202.

## Outstanding decisions / defects / handoff
- Plan task 5: floor UI.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-hero-route-balance-001 -->`
