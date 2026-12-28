# 20261227-codex-character-scale-cs17-001

- Change ID: 20261227-codex-character-scale-cs17-001
- Date 2026-12-27 UTC
- Actor Codex, original art and production verification
- Branch `codex/character-scale-cs17`

## Work performed

- Redrew 31 existing hero looks using their current idle and action sprites for identity, original gear, colors and pose. Used the approved CS1 look of each class for matte cardstock material and lighting.
- Preserved the live IDs and left-facing poses across 8 classes. Each source strip is a 1536 × 768 RGBA pair at a shared exclusive foot line of y=720. Both source frames show 420 px of painted height.
- Reviewed every corresponding reference and pose. The lineup and paired gallery compare the new figures with the CS1 knight on cream and basalt.
- Recovered true transparent backing from the Barbarian source alpha channel before extraction, then checked the four silhouettes on basalt.

## Verification

- The packed-source audit confirmed 62 poses, exact common floor and at least 121 px of horizontal clearance.

- Immediate predecessor `3456df9f` on `codex/character-scale-cs16`.
- The canonical scoped source gate passed 31 looks. The official processor and outline bake ran on the exact same masters. The whole checkout has zero sprites waiting to bake. All 31 runtime SHA-256 digests and the expected cache, metrics and card-fit crop rows matched.
- The 31 final 512 × 256 WebP strips occupy 456,556 bytes. Their previous versions occupied 604,872 bytes. The 356 earlier character-scale entries were preserved. App code, dependencies and metrics table/actor keys and value types match the predecessor.
