# 20261225-codex-share-card-scrapbook-001

- Change ID: 20261225-codex-share-card-scrapbook-001
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Codex, share-card style amendment and export QA
- Task ID and branch: queue item 8, Doc 52 §5, `codex/v09-share-card`, PR #41
- Integration reference: `6af5b2b31f9fccb24a4984632527b90881897c45`
- Scope / owned paths: share-card renderer and package README, ledger and this work log
- Status: ready for review

## Work performed

- Applied the Doc 52 scrapbook palette, white die-cut chits on a `#22548E` blueprint route and a mustard code panel on cream. Caveat Brush renders the title and printable layout code, and Nunito renders body text. The renderer waits for the document font set and does not initiate font requests. The caller can prepare its bundled fonts before exporting.
- Kept the Doc 33 C5 API and code format. Merged the latest integration branch and reconciled both ledger histories on the existing PR.

## Evidence & reproducible steps

- `npx vitest run tests/share-card.test.ts tests/v08-franchise.test.ts tests/v09-remodel.test.tsx --maxWorkers=2` → 3 files and 63 tests passed, including all 8 C5 tests. `npm run build` passed the strict TypeScript check and production Vite build.
- Chromium rendered a 127-character export from a real 40-tile `newDungeon` with the bundled Caveat Brush and Nunito faces. The default, supplied HTML and supplied Offscreen canvas paths decoded to 1080 × 1350 PNGs. The test confirmed the code groups and palette and font selections. Reviewed the result at 390 px wide.
- A standalone smoke check verified the pending font-readiness path without accessing `fonts.load`. `git diff --cached --check` and `python3 scripts/check_ledger.py --staged` passed.

## Handoff

Claude’s integration can share the PNG with the ungrouped layout code as text. The standalone exporter is ready for the Remodel share action.
