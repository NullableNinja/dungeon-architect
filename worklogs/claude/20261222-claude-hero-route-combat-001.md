# 20261222-claude-hero-route-combat-001

- Change ID: 20261222-claude-hero-route-combat-001
- Date/time (timezone): 2026-12-21 18:21 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: HERO-ROUTE (DEC-036); claude/focused-ptolemy-0g8hln
- Base commit: 96d4038
- Status: see ledger entry

## Work performed
- combat.ts: room loop refactored into visitRoom(room, previous, first, landed); legacy order calls it with landed=true (identical events). Route mode rolls the class die, hops square by square (passing fires entry damage/arcane/traps; landing also fights), announces the fork with the personality reason, then the King fight. New event kinds roll/move; snapshot.square in route mode only; battleId includes squares in route mode.

## Evidence & reproducible steps
- tsc clean; tests/route-combat.test.ts 7/7 (incl. 600 bounded walks); full suite 191/191 with all legacy combat tests unchanged.

## Outstanding decisions / defects / handoff
- Plan task 3: route shift mode, place command, saves.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-hero-route-combat-001 -->`
