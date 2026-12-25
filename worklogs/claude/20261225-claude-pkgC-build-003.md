# 20261225-claude-pkgC-build-003

- Change ID: 20261225-claude-pkgC-build-003
- Date/time (timezone): 2026-12-25, UTC
- Actor / role: Claude (game systems engineer sub-agent, Package C: the idle empire)
- Task ID and branch: Package C build, onto v0.14.0 (the shell's system sheet, overlay queue and Menu); worktree branch rebased from 4c8f199 onto `claude/focused-ptolemy-0g8hln` 7e87fd4
- Base commit / target branch: 7e87fd4 (v0.14.0) + the rebased `-001` and `-002`; target `claude/focused-ptolemy-0g8hln` (the lead merges; not pushed)
- Scope / owned paths: `src/v04/ui/empire/empire.css`, `BulkControl.tsx`, `BranchOffices.tsx`; shared: `src/v04/ui/V04App.tsx` (the Menu), `tests/fixtures/css-baseline.json`
- Status: ready for review (not pushed; version unchanged)

## Work performed
- **Rebase** of `-001` and `-002` onto v0.14.0, keeping both histories. Two conflicts: the ledger (both entry sets kept, ours after theirs) and `save.ts` (v0.12's board-shape migration and the branch migration both run on load: `migrateBranches(migrateBoardShapes(noted))`).
- **The shell's CSS rule** (`tests/v1-system-lint.test.ts`):
  - every Package C style is in the feature sheet `ui/empire/empire.css`, now drawn on the system tokens (`ui/system/system.css`: roles, surfaces, frame, edges, radii, lifts, faces), with the v0.9 desk tokens only where the system has none (kraft, manila, ember, the note edge, plum-dk);
  - no older sheet gained a selector;
  - the feature sheet is added to `tests/fixtures/css-baseline.json` (120 selectors). The lead said this is done at merge, so the entry may be replaced then.
- **The overlay queue:** the bulk chip's pop-over and the payback-window pop-over take their turn through `useOverlay` (as the shell's Menu does) and close on Back / Escape through `useBack`. Every Package C sheet is the shared `Drawer`, which already queues.
- **Clock out retired from the Menu** (lead decision): the Menu entry is removed (one line in `V04App.tsx`, the shell's file). The Settings footer, the HQ row and the statement's Clock out still exist. They are the HQ desk and stop-cue work the brief holds back while the shell changes HQ, and two tests cover them (`v1-polish`, `v1-ux2`).

## Evidence & reproducible steps
- `npx tsc --noEmit` 0; `npx vitest run tests/v1-system-lint.test.ts` 7 passed; `npx vitest run --maxWorkers=2` 120 files, **1834 passed** / 76 skipped.
- `npm run build` OK. Screenshots of every Package C screen on the v0.14 shell (390×844, DSF 2, no text under 12 px, no target under 44 px measured): `/tmp/claude-0/s/497567161513/scratchpad/pkgC-build/shots-v014/` (contact sheet `contact.png`).
- Phone smoke (port 4799): 57 passed, 3 failed. The Big Call test (phone and small) fails the same way on a clean 7e87fd4 worktree: the card is never attached. `tabs` 8 h on small (an explainer still open in Crew) passed on a rerun (1 of 2) and passes on the clean tip.
- `LONG_GUARDS=1 npx vitest run tests/v10-balance.test.ts --maxWorkers=2`: 52 passed, 1 failed. In "every envelope opened", the idle depth is D38.5 against 1.5 × D25 = 37.5. A clean 7e87fd4 gives the same numbers, so this is the v0.13 board shapes' doing, for the lead.

## Outstanding decisions / defects / handoff
- The simulator pass (`-002`) was measured on 4c8f199. v0.13's board shapes change the boards the raids run on, so the guard table should be re-run on this base before batch 1 is switched on (same commands as `docs/proposals/pkg-C/SIMULATOR_PASS.md`, about 90 min on 4 free cores).

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261225-claude-pkgC-build-003 -->`
