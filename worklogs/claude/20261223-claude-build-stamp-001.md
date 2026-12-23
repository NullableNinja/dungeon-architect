# 20261223-claude-build-stamp-001

- Change ID: 20261223-claude-build-stamp-001
- Date/time (timezone): 2026-12-22 19:12 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: V05-RAID-BOARD (DEC-038); claude/focused-ptolemy-0g8hln
- Base commit: 1913026
- Status: see ledger entry

## Work performed
- Tommy's request: Settings shows 'Dungeon Architect v0.7.1 · build <commit> · <date>' (vite define __BUILD_SHA__/__BUILD_DATE__ via buildInfo.ts) so he can tell whether he is on the latest build. Version bumped to 0.7.1 for the art drop.

## Evidence & reproducible steps
- Full suite green; build embeds the commit; tsc clean.

## Outstanding decisions / defects / handoff
- Merge the art wiring; publish v0.7.1.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261223-claude-build-stamp-001 -->`
