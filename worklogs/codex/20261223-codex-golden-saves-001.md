# 20261223-codex-golden-saves-001

- Change ID: 20261223-codex-golden-saves-001
- Date/time (timezone): 2026-12-23 (America/Chicago)
- Actor / role: Codex independent QA
- Task ID and branch: Doc 33 C2, `codex/v08-golden-saves`
- Base commit / target branch: capture `e36457fab3e9d6209e5185d833e4152f7ef10530`. Topic synchronized to `1913026073d02d7ecc6da0bb4b1381e02bb9c3f6`, a ledger-only advance of `claude/focused-ptolemy-0g8hln`.
- Scope / owned paths: New `tools/saves/*`, `tests/fixtures/saves/*`, `tests/save-corpus.test.ts`, and ledger/work log.
- Status: verified, ready for review.

## Work performed

- Used public game and pacing functions at seed `golden-a` to capture 18 exact `encodeSave` strings with all six raid stages, five simulated ages, a fresh company and six special states. The generation command preserves captured files on rerun.
- Added the corpus test for retained state, legal posts across active and parked divisions, wallet and HP validity, deep save round trips and completing a raid through the engine.

## Evidence & reproducible steps

- `npx vitest run --config tools/saves/vitest.config.ts` exited 0, 1/1. A second run printed `PRESERVED` for every fixture. [Corpus and exact sizes](../../tests/fixtures/saves/README.md).
- `npx vitest run tests/save-corpus.test.ts` exited 0. 19 tests passed in 969 ms.
- `npm test -- --maxWorkers=2` exited 0. 62 files passed and one was skipped. 816 tests passed and two were skipped.
- `npm run build` exited 0, including `tsc --noEmit`. Vite built and emitted a chunk-size warning.
- Node v24.22.3. No browser or physical device verification was performed. The corpus uses synthetic companies and game state only.

## Outstanding decisions / defects / handoff

- Use the fixtures unchanged during engine repair work. Future coverage should add a separately identified fixture instead of replacing old captured bytes.
- C4 can feed the same raw saves into localStorage. Claude owns migrations for any regressions.

## Commit record

- PROJECT_LEDGER.md change marker: `<!-- change: 20261223-codex-golden-saves-001 -->`
- Commit message contains the same change ID. The revision is recorded in the PR.
