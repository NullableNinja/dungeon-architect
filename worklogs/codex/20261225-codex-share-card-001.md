# 20261225-codex-share-card-001

- Change ID: 20261225-codex-share-card-001
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Codex, share-card delivery with implementation and test contributors
- Task ID and branch: queue item 8, C5, `codex/v09-share-card`
- Base commit / target branch: `882a6cb895e7d63d17b51c913c82bed0b8a9f545`, `claude/focused-ptolemy-0g8hln`
- Scope / owned paths: `src/v04/share/shareCard.ts`, `src/v04/share/README.md`, `tests/share-card.test.ts`, ledger and this work log
- Status: ready for review

## Work performed

- Implemented [Doc 33 §C5](../../docs/33_CHATGPT_WORK_PACKAGES.md#c5--share-card-for-layout-codes-optional-v09). The deterministic layout returns drawing operations for a paper-chit trail, an intact layout code displayed in blocks of four, and optional stats. The renderer returns a 1080 × 1350 PNG from a created or supplied canvas.
- Used the specified Corporate Hell palette and title and subtitle limits. The existing Franchise export stays the source of the code. The module's README shows how to share the original code with the PNG and preserve paste compatibility.
- Added the prescribed layout tests, plus cases for a real 40-tile Franchise export and a title with combined Unicode characters.

## Evidence & reproducible steps

- `npx vitest run tests/share-card.test.ts tests/v08-franchise.test.ts tests/v09-remodel.test.tsx --maxWorkers=2` exited 0 with 3 files and 63 tests passed. The focused share-card suite passed all 8 checks.
- `npm run build -- --outDir /workspace/scratch/dungeon-share-card/dist` exited 0 after the strict TypeScript check and Vite production build.
- Headless Chromium at 390 × 844 rendered a 127-character code from `exportLayout(newDungeon('codex-share-card-smoke', 9))`. The code decodes to 40 tiles. Default, supplied HTML canvas, and supplied OffscreenCanvas produced PNG blobs that decoded at 1080 × 1350. Reviewed the output at 390 px card width and moved the row turns outside the tile labels.
- All 12 existing `art-source` validators printed `PASS:`. The staged diff check and `python3 scripts/check_ledger.py --staged` exited 0.

## Outstanding decisions / defects / handoff

- Claude can import `renderShareCard` from the Remodel Share action, map the existing route tiles and offer native file sharing or a download. Browser smoke covered PNG export. Native sharing and in-screen wiring are part of Claude's integration pass.

## Commit record

- PROJECT_LEDGER.md change marker: `<!-- change: 20261225-codex-share-card-001 -->`
