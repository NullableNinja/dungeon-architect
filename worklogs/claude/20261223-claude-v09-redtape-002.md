# 20261223-claude-v09-redtape-002

- Change ID: 20261223-claude-v09-redtape-002
- Date/time (timezone): 2026-12-23 (America/Chicago)
- Actor / role: Claude, v0.9 WP-02 Red Tape engineer (subagent), lead follow-up
- Task ID and branch: v0.9 WP-02 follow-up: Red Tape art and the node 6 decision; worktree branch off v08-int (after f23ce65)
- Base commit: f23ce65
- Status: see ledger entry

## Work performed
- Lead decision: the R&D node 6 swap is not shipping, because it would change a talent players already bought. Recorded in the Red Tape row of docs/38 and in the redTape.ts header.
- Art pipeline: tools/process-v05-art.py gained a `paper_kit` step. It processes the 13 paper-kit emblems (batch 1, `emblems_01`) into src/v04/art/v05/ui/emblem-<id>.webp at 128×128 and lists them in artLibrary.json `paperKit.emblems`. Ornaments, chit faces, the card back and the haul vignette are not wired yet. `python3 -I tools/process-v05-art.py` encoded the 13 new files, reported no anomalies, and a second run was idempotent ("encoded 0, unchanged 1102").
- Runtime: art05.tsx adds `paperEmblemUrl(id)`, `redTapeIconUrl()` and `RED_TAPE_SNIP_FX`. `RedTapeIcon` draws the `red_tape` emblem as an `<img>` and keeps the SVG ribbon as the fallback (`url={null}` forces it). `RedTapeSnip` plays `red_tape_snip` (batch 2 fx) once at 600 ms over the board when a log entry has `bent`, through `spentRedTape(entry)`. CSS hooks live in the v09-redtape.css root block (`--rt-snip-size`).
- Fix found while checking the snip: after a chip tap, the landing's event card could appear before the token hopped, because the phase went to `settled` for one render. The nudge pause now holds until the bent move's log entry starts the hop, and the NudgeBar only renders for its own turn.
- Tests: two art-hook tests in tests/v09-red-tape.test.tsx. One checks the emblem URL, the `<img>` and the SVG fallback. The other checks that the snip renders `data-fx="red_tape_snip"` with `data-play="once"`, and that `spentRedTape` is true for a bent move only.

## Evidence & reproducible steps
- `npx tsc --noEmit` clean.
- `npx vitest run --maxWorkers=2`: 81 files passed, 2 skipped; 1,133 tests passed, 17 skipped. tests/v09-red-tape.test.tsx: 25 tests.
- `python3 -I -m pytest -q tests/test_art_processor.py`: 4 passed.
- `npm run build` OK.
- Phone smoke 40/40, with a local config that has executablePath /opt/pw-browsers/chromium. The config was not committed.
- Screenshots (390×844, production build):
  - /tmp/claude-0/s/497567161513/scratchpad/v09-redtape/03-nudge-bar.png shows the emblem in the header, the bar and the chip costs.
  - /tmp/claude-0/s/497567161513/scratchpad/v09-redtape/09-snip-fx-motion.png shows the snip mid-play (motion on), with no early event card.
  - Chips are still 110×89 px. No console errors.

## Outstanding decisions / defects / handoff
- The other 12 paper-kit emblems are processed but unused. `winded` could replace the CSS Winded chit in a later pass.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261223-claude-v09-redtape-002 -->`
