# 20261222-claude-hero-route-shift-001

- Change ID: 20261222-claude-hero-route-shift-001
- Date/time (timezone): 2026-12-21 18:23 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: HERO-ROUTE (DEC-036); claude/focused-ptolemy-0g8hln
- Base commit: a4ca4dc
- Status: see ledger entry

## Work performed
- quarter.ts: createRouteShift (company shift without a token board, run.heroRoute), incidents as cards from the 15-incident schedule (random: raid 45, event 25, upgrade 10, merchant 10, recruit 5, vault 5), doctrine card before the incident card, loot/vault as expeditions, place command (swap on occupied square; also allowed while a card is open), auto-placement after every command, routeHeroPreview. save.ts schema 7 'route-shift'; companySave accepts route quarters. Ruling: only 'place' is allowed while a card is open, to avoid invalidating offers.

## Evidence & reproducible steps
- tsc clean; tests/route-shift.test.ts 10/10 (50 full shifts, save round-trip at every step, company save, legacy board save); full suite green.

## Outstanding decisions / defects / handoff
- Plan task 4: balance pass.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-hero-route-shift-001 -->`
