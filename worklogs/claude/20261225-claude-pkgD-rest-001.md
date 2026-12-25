# 20261225-claude-pkgD-rest-001

- Change ID: 20261225-claude-pkgD-rest-001
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, front-end engineer (Package D remaining pieces)
- Task ID and branch: Package D remaining items / claude/v1-pkgd-rest
- Base: claude/v1-next (cc756b6)
- Scope / owned paths: src/v04/ui/town/buildings.ts (Head Office entry), tests/v1-town.test.tsx
- Status: done

## Work performed
- Head Office (HQ's building in the Town) shows `N in the in-tray` as its free tag, counted by `hq/inTray.ts` `inTray(c, now, today)`, the same list the desk shows. Its target is now the HQ desk, so the tap lands where the count is.

## Evidence
- `npx vitest run tests/v1-town.test.tsx` 15 passed (new: the count equals the tray's length; no tag on an empty tray).

## Open
- None for this item.
