# 20261225-codex-stages-basement-001

- Change ID: 20261225-codex-stages-basement-001
- Date/time: 2026-12-25 UTC
- Actor / role: Codex, source art and independent QA
- Task ID and branch: queue item 14, SC-1, `codex/stages-basement`
- Base commit / target branch: `6af5b2b`, `claude/focused-ptolemy-0g8hln`
- Scope / owned paths: `art-source/biome-library/stages/`, ledger and this work log
- Status: ready for review

## Work performed

- Created the Boiler Annex replacement plus twelve approved places. Packed original stage art as RGB WebP at 1536 × 1024 and quality 90. The heart beats above the founding desk display in the deep final room. Preserved the three earlier boss sources.
- Created the shared 16-slot-per-biome manifest and validator, with per-biome and aggregate review sheets. Recorded the visible floor line of each new place and verified decoded output. Retained legacy estimates and report when the earlier number differs from the dominant derivative band.

## Evidence and reproducible steps

- `python3 -I art-source/biome-library/stages/validate.py --biome basement` and the unfiltered command pass all 16 slots. New art covers measured horizon rows 594–685, with peak offset no greater than 23 px and foreground density no greater than 0.0101. The minimum same-kind thumbnail difference is 24.72/255.
- Inspected all 16 decoded rooms in 390 px proofs with two dark silhouettes on the stage floor. Confirmed the progression from working room to office, management suite and Heart. See the [contact sheet](../../art-source/biome-library/stages/contact_basement.webp).
- The documented y660 estimate of the preserved Basement final differs from the validator peak y569. The retained floor edge share is 0.0316 and the source stays unchanged per Doc 56.

## Handoff

- SC-2 appends Crypt’s 16 slots after this pull request opens. Claude handles source processing, rendering and variant selection in the game.
