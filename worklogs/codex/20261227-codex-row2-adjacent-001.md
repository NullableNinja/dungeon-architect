# 20261227-codex-row2-adjacent-001

- Change ID: 20261227-codex-row2-adjacent-001
- Date: 2026-12-27 UTC
- Actor: Codex, source art and integration QA
- Branch: `codex/row2-basement-tiles-souls`
- Base: `ea3c4832` on `claude/v1-a1`
- Status: ready for Claude's review

## Artwork

Tommy approved the paper-cut Basement tile and Soul direction. The trap uses a brass warning diamond and a striped inset. The minion room uses a horned crest with a red pennant. The vault uses a larger three-spoke wheel. The three tile cells retain their source bounds of x31–224 and y31–223.

The Soul vial uses a lilac folded flame, dark plum bottle and broad antique-brass stopper. Soul Gain advances through a forming fold, a tall flame, separating paper fragments and a thin residual curl. The effect retains four centered frames at 12 fps and plays once.

The source atlases use exact lossless WebP to preserve the other decoded cells pixel-for-pixel. The runtime files retain their existing WebP encoder settings. The three tile icons and the HUD icon are 128 × 128. The effect strip is 640 × 160. The three atlases increased from 878,262 to 2,514,720 bytes in aggregate to keep unedited source pixels exact. The five processed runtime assets decreased from 42,886 to 31,954 bytes.

## Evidence

- The unchanged processor steps encoded three Basement tile assets, `ui-souls` and `soul_gain`. Forty-one artifacts were reused by the processor cache on the narrowed sheet view. The art IDs and playback metadata matched the existing registry.
- `python3 -I art-source/biome-library/validate.py` passed 15 themes, 46 source sheets and 271 entries.
- `python3 -I art-source/ui-kit/validate.py` passed 28 sheets, 72 entries, seven extras and 23 exact redesign/runtime pairs.
- `python3 -I art-source/fx-library/validate.py` passed eight sheets, 45 exact effect IDs, 164 distinct padded cells and 28 transparent unused cells.
- A decoded comparison against the base verified exactly eight changed cells and 48 unchanged siblings. Visual QA at 16, 24 and 48 px used cream and basalt backdrops.
- The Basement diorama and its fallback board both resolve the new art through the existing biome tile atlas. The shared Soul HUD and animation keep their current callers.

Browser playback of this new animation on a physical device remains a review item.

## Commit record

`<!-- change: 20261227-codex-row2-adjacent-001 -->`
