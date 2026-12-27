- Change ID: 20261227-codex-row2-v04-compat-001
- Date: 2026-12-27 UTC
- Actor: Codex
- Branch: `codex/row2-v04-compat`
- Base: Claude A1 `16346723`

## Artwork

The six legacy scenes and nineteen single-pose fallback actors now use the Row 2 paper styling. Basement, Crypt and Vault reuse the A1 battle masters in their existing 1536 × 1024 layout. The Tavern, Blacksmith and Company interiors keep their 1024 × 1536 source layout and original panning dimensions.

The eight common monsters and eight adventurer classes reuse their existing true-scale idle pixels. Imp Marketing comes from the published CS8 source in #120. The three champion redraws use the existing left-facing designs and the same 420 px human height reference. All nineteen 1024 px source canvases use the common y901 floor adjusted by the existing hover values.

## Verification

- The unchanged v0.4 art processor emitted 25 WebPs on the existing paths and canvas sizes. Checked all source modes, runtime modes and dimensions, and 19 registered pre-outline foot positions.
- The stock outline baker refreshed the 19 existing SHA-256 lock entries. Its scoped `--check` reported all 19 already baked, with the full runtime outline membership unchanged.
- Checked the final actors on cream and basalt and the six scenes at review size. [Contact](../../art-source/v04/gallery/row2-compat.webp).
