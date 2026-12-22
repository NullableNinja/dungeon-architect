# 20261222-claude-hero-route-rules-001

- Change ID: 20261222-claude-hero-route-rules-001
- Date/time (timezone): 2026-12-21 18:18 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: HERO-ROUTE (DEC-036); claude/focused-ptolemy-0g8hln
- Base commit: 673ea3b
- Status: see ledger entry

## Work performed
- New src/engine/route.ts: 14-square floor with one fork, class dice (Paladin/Cleric D4, Warrior/Mage/Ranger D6, Rogue D8, champion D4), personality fork choice, exact landing odds and auto-placement. RoomInstance.square and RunState.heroRoute added (optional; legacy unaffected).

## Evidence & reproducible steps
- tsc clean; npx vitest run tests/route.test.ts 11/11; npm test full suite green.

## Outstanding decisions / defects / handoff
- Plan task 2: hero walk in combat.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-hero-route-rules-001 -->`
