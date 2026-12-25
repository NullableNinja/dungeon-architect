# Hell’s Kitchen battle stages

- Change ID: 20261225-codex-stages-kitchen-001
- Date 2026-12-24 America/Chicago. Codex, queue item 14 SC-8, `codex/stages-kitchen`.
- Local base `11beafc4a94925107c29d93fd1ea0f8c5f9b7aa3`, SC-7. Ready for review.

## Deliverables

- Added 12 original quality 90 RGB WebPs at 1536 × 1024, total 2,587,638 bytes. The manifest holds all 16 slots using the Doc 56 names, variants and camera classifications.
- Retained the four existing v1 source files and their documented estimates. The earlier local source libraries and runtime paths are unchanged.
- [Biome contact sheet](../../art-source/biome-library/stages/contact_kitchen.webp). [Cumulative final-boss sheet](../../art-source/biome-library/stages/contact_all.webp).

## Checks

- `python3 -I art-source/biome-library/stages/validate.py --biome kitchen` passes all 16 slots. New floor starts are y598–690, max horizon peak difference 11 px and max foreground edge share 0.242%. The closest same-kind variant pair differs by 27.36/255.
- `python3 -I art-source/biome-library/stages/validate.py` passes 128 cumulative slots. The four inherited v1 files pass the floor gate. The retained estimate diagnostics for the range and the dining room door are expected.
- Reviewed all 16 decoded scenes at 390 px with two foreground silhouette stand-ins. The Expo Window retains the warming lights, plates and enough of the blank ticket rail to identify it after framing. The pastry corridor, staff table, grill and Chef’s Table recede separately in the four deep scenes.
- Staged diff clean. Staged and commit ledger guards pass.

## Integration

Integrate SC-7 first, then retarget this branch if needed. Preserve cumulative entries and regenerate the combined gallery if Doc 57 stages land concurrently. These are source assets. Runtime wiring and physical-device play were outside this package.
