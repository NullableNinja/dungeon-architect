# 20261225-claude-pkgA-build-001

- Change ID: 20261225-claude-pkgA-build-001
- Date/time (timezone): 2026-12-25, UTC
- Actor / role: Claude (game systems engineer sub-agent, Package A results, stars and projects)
- Task ID and branch: Package A 06, the one-screen results statement (docs/proposals/pkg-A §06, build order step 1); worktree branch from `claude/focused-ptolemy-0g8hln`
- Base commit / target branch: started at 4c8f199, rebased onto 6a32b1c (v0.13.0 + the flake fix) before commit; target `claude/focused-ptolemy-0g8hln`
- Scope / owned paths: new `src/v04/ui/results/` (Statement.tsx, results.css), new `src/v04/engine/forecast.ts`, new `tests/e2e/results.e2e.mjs`; mount point `src/v04/ui/DungeonsScreen.tsx` (the old `Outcome` function removed, one import, `noteOutcome` / `AUTO_LOSS_LIMIT` re-exported); `tests/v10-guidance.test.tsx` re-pointed at the statement's new file
- Status: ready for review (not pushed; version unchanged). No rule changes.

## Work performed
- **One paper sheet that fits the room** (`results/Statement.tsx`): the Quarterly Statement form header with its stamp, a kicker ("Raid 4 · Party escaped"), the headline, the raid's win/loss line (the star row's slot until 05 lands), three numbers that count up (gold, souls, gear; reduced motion shows them at once), a progress block (pips toward the clear and what the clear opens), **Next up** (the next party's faces, name and the forecast), and on a loss **Why** with exactly one fix (the LossPause read: `lossPauseRead`, the same top Get Stronger row; a "herd" fix is a line, an "apply" fix a teal button). The links row opens **Details** (the ledger, the line, the loot ceremony and pour, Your calls, the Director line, Exit Interview, the cameos) and **Get stronger · N** as drawers.
- **The forecast** (`engine/forecast.ts`): the threat read at the doors. The next raid is started on a scratch copy (startRaid is pure) and `threatRead` rates each gate on scratch seeds; the final gate gives Likely win / Even odds / Long odds. Nothing is saved; no rng stream of the real raid moves.
- **The dock:** Back to the dungeon and a big Next raid (or Next dungeon, Relocate team, Staff the new dungeon). Under Auto-continue the Next raid button fills like a bar over the same 4 s countdown (its small line still reads "next raid in 4…") and carries a Stop chip (Stop sets Auto-path, as before).
- **Kept:** the paused banners (`data-auto-paused`), the StopCue and Clock out, the LossPause card (when it shows, the sheet's Why is not repeated), the hand-play invite before a new dungeon, the first-loss pointer, the So close line, the Nemesis line, the stingers and Grand Opening, the coach, and both announce() lines.
- **Fit:** on the statement the room header (Dungeons) gives its 85 px to the sheet (`.v4-content:has(> .pa-outcome) > .v10-room`, in results.css). Short screens (≤ 760 px tall) drop the account line and the flavour line and shrink the numbers, the faces and the dock.

## Evidence & reproducible steps
- See the ledger entry for the gate results (tsc, vitest, LONG_GUARDS, build, validators, e2e).
- Measured in Chromium at DSF 2 with the state-outcome golden save (win) and a loss made from it: 390×844 and 360×640, the room scrolls 0 and 1 px; no text under 12 px; every target ≥ 44 px. Screenshots: session scratchpad `pkgA-build/` (r06-*).

## Outstanding decisions / defects / handoff
- The app bar's DEFEND button also starts the next raid from the statement (the shell's); the proposal's dock assumed no bar.
- Stars (05) and the Petty Cash envelope fill the slots `stars`, `progress`, `bonus` and `winLink` in later commits.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261225-claude-pkgA-build-001 -->`
- Commit message contains the change ID; hash recorded externally.
