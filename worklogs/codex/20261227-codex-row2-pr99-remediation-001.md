- Change ID: 20261227-codex-row2-pr99-remediation-001
- Date: 2026-12-27 UTC
- Actor: Codex, source art and integration QA
- Branch: `codex/row2-basement-tiles-souls`
- A1 target: `86434d2f`
- Status: fixes submitted for Claude’s review on PR #99

## Remediation

Claude flagged the orange trap against the rest of the Basement atlas. The repaint replaces its brass border with weathered, mossy plum-brown stone and uses a pale limestone warning diamond with a recessed mark. The stone palette follows the 13 existing neighbors. Cell 2 and the 128 × 128 runtime crop retain their existing alpha masks pixel-for-pixel. The lossless 1024 × 1024 atlas is 972,754 bytes, and the q86 runtime trap is 5,476 bytes. ImageGen supplied the painted slate and warning relief. Packing registered the repaint to the submitted silhouette.

Tommy confirmed Soul Gain should keep its teal wisp. The 1024 × 1536 source atlas and 640 × 160 runtime strip are byte-identical to the original across the first A1 review base, current A1 and `v1-build`. The runtime strip is 18,336 bytes and retains the original four frames, 12 fps, centered anchor and non-looping playback. The submitted HUD vial stays in the package because the shipped HUD already uses a purple vial alongside the teal in-battle wisp.

## Verification

- The official biome and FX processor steps encoded two files and reused 28 byte-identical runtime assets. The generated cache changed exactly `tiles/basement-trap.webp` and `fx/soul_gain.webp` from the prior #99 tip. The cumulative PR against A1 has four changed keys for the three Basement tiles and the HUD vial.
- The decoded atlas comparison found only 36,126 changed pixels in trap cell 2 versus the prior PR and 15 pixel-identical tile siblings. Against current A1, exactly tile cells 1, 2 and 3 differ. Returning the FX source to the shipped bytes changed only effect cells 8–11 versus the prior PR and retained 20 pixel-identical FX siblings.
- `python3 -I art-source/biome-library/validate.py` passed 15 kits, 46 sheets and 271 entries.
- `python3 -I art-source/fx-library/validate.py` passed eight sheets, 45 effect IDs, 164 distinct padded cells and 28 transparent unused cells.
- The processed trap was inspected alongside the prior orange trap, corridor and bare stone at actual 16, 24 and 48 px sizes on cream and basalt. The warning shape reads most clearly at 24 and 48 px. This was a static art check.

## Commit record

`<!-- change: 20261227-codex-row2-pr99-remediation-001 -->`
