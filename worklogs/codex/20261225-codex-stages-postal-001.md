# Purgatory Postal Service battle stages

- Change ID: 20261225-codex-stages-postal-001
- Date 2026-12-24 America/Chicago. Codex, queue item 14 SC-7, `codex/stages-postal`.
- Local base `6a44329c15de13b2c33a2d387441fbd7ef6463c8`, SC-6. Ready for review.

## Deliverables

- Added 12 original quality 90 RGB WebPs at 1536 × 1024, total 3,037,204 bytes. The manifest holds all 16 slots using the Doc 56 names, variants and camera classifications.
- Retained the four existing v1 source files and their documented estimates. The earlier local source libraries and runtime paths are unchanged.
- [Biome contact sheet](../../art-source/biome-library/stages/contact_postal.webp). [Cumulative final-boss sheet](../../art-source/biome-library/stages/contact_all.webp).

## Checks

- `python3 -I art-source/biome-library/stages/validate.py --biome postal` passes all 16 slots. New floor starts are y597–690, max horizon peak difference 9 px and max foreground edge share 1.151%. The closest same-kind variant pair differs by 30.76/255.
- `python3 -I art-source/biome-library/stages/validate.py` passes 112 cumulative slots. The four inherited v1 files pass the floor gate. The retained estimate diagnostics for the counter and the heart of the sorter are expected.
- Reviewed all 16 decoded scenes at 390 px with two foreground silhouette stand-ins. The Franking Room and the Pneumatic Exchange use separately refined compositions. The returns rail and the Eternal Queue ropes sit above the foreground in the decoded images. The four Hearts remain separate by the landmarks and camera views.
- Staged diff clean. Staged and commit ledger guards pass.

## Integration

Integrate SC-6 first, then retarget this branch if needed. Preserve cumulative entries and regenerate the combined gallery if Doc 57 stages land concurrently. These are source assets. Runtime wiring and physical-device play were outside this package.
