# 20261225-claude-pkgD-rest-002

- Change ID: 20261225-claude-pkgD-rest-002
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, front-end engineer (Package D remaining pieces)
- Task ID and branch: Package D remaining items / claude/v1-pkgd-rest
- Base: claude/v1-next (cc756b6)
- Scope / owned paths: src/v04/ui/hq/HqDesk.tsx, src/v04/ui/hq/hq.css, tests/v1-hq-desk.test.tsx
- Status: done

## Work performed
- `trackText(c)` (exported, pure) and the pip track on the Career card. The pips pop in once (`hq-pip`, still under Reduced motion). Tokens only.

## Evidence
- `npx vitest run tests/v1-hq-desk.test.tsx tests/v1-system-lint.test.ts` 20 passed (2 new).

## Open
- The track uses today's review rule (raid wins per rank); a later Package C review rule plugs into `trackText`.
