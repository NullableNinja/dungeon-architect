# 20261222-claude-hero-route-ui-001

- Change ID: 20261222-claude-hero-route-ui-001
- Date/time (timezone): 2026-12-21 18:43 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: HERO-ROUTE (DEC-036); claude/focused-ptolemy-0g8hln
- Base commit: 0c1992d
- Status: see ledger entry

## Work performed
- New RouteFloor.tsx + route.css: 4x4 snake floor (Entrance→s1..s4, fork into left/right rows, s5..s8→King), room art and guard/trap/support/specialty badges, landing odds % for the next hero's die and branch, predicted branch highlight with personality reason, hero pawn hopping with damage pops, tumbling die. App: new shifts use createRouteShift; walk pauses for 'Roll D#' (auto-roll toggle skips), battle theatre opens only for fights and the King; tap room then square to move; tap empty square to build there; HUD reads Incident n/15; route DungeonPath shows the square instead of room id and hides up/down ordering; trap offers name squares instead of room ids.

## Evidence & reproducible steps
- tsc + vite build OK; tests/route-ui.test.tsx 4/4; route-shift 11/11; full suite 207/207. Browser (Chromium 390x844, touch): full 15-incident shift played to completion with no page errors; reload while waiting for a roll restored the same square, HP and pending roll.

## Outstanding decisions / defects / handoff
- Plan task 6: deploy to GitHub Pages and verify live.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-hero-route-ui-001 -->`
