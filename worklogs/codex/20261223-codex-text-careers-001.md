# 20261223-codex-text-careers-001

- Change ID: 20261223-codex-text-careers-001
- Date/time (timezone): 2026-12-23 UTC
- Actor / role: Codex, authored content
- Task ID and branch: Doc 33 T1, codex/v08-text-careers
- Base commit / target branch: 1913026, claude/focused-ptolemy-0g8hln
- Scope / owned paths: src/v04/content/careers.json, PROJECT_LEDGER.md, this work log
- Status: Ready for review

## Work performed

- Added all 32 monster types' three canonical paths, retaining path IDs and code names and adding original effect-specific flavour. Retained the nine code titles and authored a title line for each.
- Added four alternatives each for career choice, Merger, Renewal offer and Renewal ceremony. Preserved the loader's event key for Merger copy.
- The Appendix A content gate was already on the base and participates unchanged.

## Evidence & reproducible steps

- `npx vitest run tests/v07-careers.test.ts tests/content-gate.test.ts` exited 0. `Test Files  2 passed (2)` and `Tests  98 passed (98)`.
- `python3 -c "import json;d=json.load(open('src/v04/content/careers.json'));assert len(d['paths'])==32 and all(len(v)==3 for v in d['paths'].values()) and len(d['grades'])==9;print('PASS: 32 types x 3 paths, 9 grades')"` exited 0 with `PASS: 32 types x 3 paths, 9 grades`.
- Loader acceptance is covered by the content gate. Browser and physical-device checks remain part of integration.

## Outstanding decisions / defects / handoff

- Claude can use the existing text07 loader and check a personnel file and the Associate chooser at 390×844.
- With this JSON merged, the corresponding Doc 30 batch can deliver the career artwork and effects.

## Commit record

- PROJECT_LEDGER.md change marker: `<!-- change: 20261223-codex-text-careers-001 -->`
