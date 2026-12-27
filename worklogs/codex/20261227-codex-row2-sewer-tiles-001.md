# 20261227-codex-row2-sewer-tiles-001

- Change ID: 20261227-codex-row2-sewer-tiles-001
- Date/time: 2026-12-27 UTC
- Actor: Codex
- Topic: `codex/row2-sewer-tiles`, target `claude/v1-a1`
- Base: `bc77628a83e53518d7b186cd1055e8f78f5788da`
- Status: ready for review

## Artwork and active paths

The Sewer Services tokens match #107’s wastewater equipment material. Oxidized green cardstock and copper fittings frame a brass warning diamond over a drain grille, a horned service-guard mask, and a round watertight hatch with a copper handwheel. These roles retain their existing pictograms and remain distinct at phone icon sizes.

Dungeon 4 selects `sewer`. The biome atlas assigns cell 1 to `minion_room`, cell 2 to `trap`, and cell 3 to `vault`. The diorama supplies the slab glyphs through `BoardTileIcon`. The trap stand-up and flat plan use shared per-type `TrapIcon` sprites, and the staffed-room stand-up uses the assigned monster look.

## Evidence

| Cell | Runtime key | Pixel differences | Alpha bounds in the cell |
|---:|---|---:|---|
| 1 | `minion_room` | 39,553 | (32, 31, 224, 225) |
| 2 | `trap` | 39,716 | (33, 31, 222, 225) |
| 3 | `vault` | 40,490 | (31, 31, 225, 224) |

- Decoded RGBA comparison confirmed three changed blocks with their original alpha bounds. Cells 0 and 4–15 are pixel-identical. Lossless WebP increases the source atlas from 328,698 to 1,021,600 bytes to retain the existing decoded pixels.
- The official `biome()` step processed the scoped Sewer sheet using its existing manifest entries. It encoded exactly three 128 × 128 RGBA WebPs and reused the other 13 byte for byte. The live Sewer tile IDs matched the runtime registry, and the three crops total 16,076 bytes, down from 19,480.
- `python3 -I art-source/biome-library/validate.py` passed 15 theme kits, 46 sheets and 271 entries. The staged change check confirmed the three processor cache keys and exact eight delivery paths.

See the [phone contact sheet](../../art-source/biome-library/gallery/row2-sewer-tiles.webp) for the previous and new runtime crops at 16, 24 and 48 px over cream and basalt. The contact sheet shows actual runtime crops at these sizes. A new in-game capture was outside this batch’s evidence.

## Integration

This topic uses a separate atlas and processor cache keys from Basement #99, Crypt #106 and Vault #108. The wastewater arena package #107 writes stage assets. Preserve the cumulative processor cache and ledger entries during integration.

## Commit record

- Ledger marker: `<!-- change: 20261227-codex-row2-sewer-tiles-001 -->`
