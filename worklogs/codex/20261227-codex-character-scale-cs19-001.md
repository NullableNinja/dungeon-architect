# 20261227-codex-character-scale-cs19-001

- Change ID: 20261227-codex-character-scale-cs19-001
- Date 2026-12-27 UTC
- Actor Codex, original art and production verification
- Branch `codex/character-scale-cs19`

## Work performed

- Redrew 17 existing hero looks using their current idle and action sprites for identity, original gear, colors and pose. Used the approved CS1 look of each class for matte cardstock material and lighting.
- Preserved the live IDs and left-facing poses across 7 classes. Each source strip is a 1536 × 768 RGBA pair at a shared exclusive foot line of y=720. Both source frames show 420 px of painted height.
- Reviewed every corresponding reference and pose. The lineup and paired gallery compare the new figures with the CS1 knight on cream and basalt.

## Verification

- The packed-source audit confirmed 34 poses, exact common floor and at least 121 px of horizontal clearance.

- Immediate predecessor `a034f805` on `codex/character-scale-cs18`.
- The canonical scoped source gate passed 17 looks. The official processor and outline bake ran on the exact same masters. The whole checkout has zero sprites waiting to bake. All 17 runtime SHA-256 digests and the expected cache, metrics and card-fit crop rows matched.
- The 17 final 512 × 256 WebP strips occupy 249,800 bytes. Their previous versions occupied 342,104 bytes. The 427 earlier character-scale entries were preserved. App code, dependencies and metrics table/actor keys and value types match the predecessor.
- The completed hero manifest covers all 216 existing looks across 8 classes. Their runtime files match the outline lock, and each has its canonical card-fit crop.
