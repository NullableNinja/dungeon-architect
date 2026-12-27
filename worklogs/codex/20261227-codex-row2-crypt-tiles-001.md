# 20261227-codex-row2-crypt-tiles-001

- Change ID: 20261227-codex-row2-crypt-tiles-001
- Date/time: 2026-12-27 UTC
- Actor: Codex
- Topic: `codex/row2-crypt-tiles`, target `claude/v1-a1`
- Base: `bc77628a83e53518d7b186cd1055e8f78f5788da`
- Status: ready for review

## Artwork and active paths

The three Crypt Annex tile tokens use layered amethyst cardstock, ivory faces and antique brass. The staffed room has an ivory horned guard crest on a pointed wine pennant. The trap uses an ivory warning diamond and three inset spikes. The vault uses a coffin-shaped lock plate with a broad brass wheel and an exposed hinge.

Dungeon 2 selects the `crypt` theme. The existing biome manifest uses cell 1 for `minion_room`, cell 2 for `trap`, and cell 3 for `vault`. HQ board slabs resolve these through `BoardTileIcon` and the themed runtime atlas. The flat plan and the trap stand-up resolve the shared per-type trap sprite through `TrapIcon`. Staff stand-ups still take their sprite from the assigned look.

## Evidence

| Cell | Existing key | Pixel differences | Alpha bounds in the cell |
|---:|---|---:|---|
| 1 | `minion_room` | 40,401 | (32, 31, 224, 225) |
| 2 | `trap` | 38,562 | (35, 31, 221, 225) |
| 3 | `vault` | 40,194 | (31, 32, 225, 224) |

- Decoded RGBA comparisons against A1 passed. Cells 0 and 4–15 are pixel-identical. Transparency bounds match the existing three crops exactly. Lossless atlas storage rose from 307,672 to 899,728 bytes to preserve the other source pixels.
- A scratch manifest scoped to the Crypt sheet ran the unchanged `biome()` step of `tools/process-v05-art.py`. It encoded three 128 × 128 RGBA WebPs at the standard quality, reused the other 13 byte for byte, and matched the live Crypt tile list in the runtime registry. The three crops total 16,096 bytes, down from 17,200.
- `python3 -I art-source/biome-library/validate.py` passed all 15 kits, 46 sheets and 271 entries. The staged change check verified the three scoped cache keys and the intended eight paths.

See the [phone contact sheet](../../art-source/biome-library/gallery/row2-crypt-tiles.webp) for before and after comparisons of the exact runtime crops at 16, 24 and 48 px on cream and basalt. The contact proof covers display size. Native board navigation was outside this batch’s evidence.

## Integration

The topic is based directly on A1. PR #99 uses a different source atlas, runtime files and cache keys. Preserve both ledger entries and both sets of cache keys during integration with the preceding tile and stage work.

## Commit record

- Ledger marker: `<!-- change: 20261227-codex-row2-crypt-tiles-001 -->`
