# 20261225-claude-pkgD-rest-003

- Change ID: 20261225-claude-pkgD-rest-003
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, front-end engineer (Package D remaining pieces)
- Task ID and branch: Package D remaining items / claude/v1-pkgd-rest
- Base: claude/v1-next (cc756b6)
- Scope / owned paths: src/v04/ui/hq/envelope.ts, src/v04/ui/hq/envelope.css (new); src/v04/ui/special/Special.tsx (BoardMeetingPanel only); tests/v1-special-ui.test.tsx
- Status: done

## Work performed
- Phases glint → crack → flap → letter on `data-phase`; CSS overrides the old special.css crack (higher specificity, no edits to the old sheet).
- Screenshot pass at 390×844 DSF 2 (scratchpad shots/06-env-*): the disabled-button fade during opening removed; the letter rise reduced to 36 px so its heading stays inside the sheet.

## Evidence
- `npx vitest run tests/v1-special-ui.test.tsx tests/v1-system-lint.test.ts` 21 passed.

## Open
- None.
