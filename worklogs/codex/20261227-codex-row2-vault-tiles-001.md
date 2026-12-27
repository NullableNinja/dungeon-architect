# 20261227-codex-row2-vault-tiles-001

- Change ID: 20261227-codex-row2-vault-tiles-001
- Date/time: 2026-12-27 UTC
- Actor: Codex
- Topic: `codex/row2-vault-tiles`, target `claude/v1-a1`
- Base: `bc77628a83e53518d7b186cd1055e8f78f5788da`
- Status: ready for review

## Artwork and active paths

The new D3 tokens take the warm brass door hardware and oxblood panels from the audited Vault Treasury scenes in #104. The trap uses a gold warning outline and three raised pins on a burgundy face. The staffed room uses a broad gold guardian crest on a folded scarlet collar. The vault uses a bright eight-spoke wheel and the existing sign’s left hinge. The three tokens share clipped brass corners and shallow folded-paper edges.

Dungeon 3 selects `vault`. Its biome atlas assigns cell 1 to `minion_room`, cell 2 to `trap`, and cell 3 to `vault`. The existing diorama resolves these slab signs through `BoardTileIcon`. Shared `TrapIcon` assets provide the trap stand-up and flat plan trap art, and the staffed room takes its stand-up from the assigned monster.

## Evidence

| Cell | Runtime key | Pixel differences | Alpha bounds in the cell |
|---:|---|---:|---|
| 1 | `minion_room` | 37,567 | (31, 34, 225, 221) |
| 2 | `trap` | 37,978 | (31, 34, 225, 221) |
| 3 | `vault` | 37,889 | (31, 34, 225, 221) |

- Decoded RGBA comparison passed for all 16 atlas cells. Cells 0 and 4–15 are pixel-identical, and all three repaints retain the original alpha bounds. The source atlas uses lossless WebP at 942,066 bytes, compared with 290,318 bytes for the original source.
- The official `biome()` step processed the scoped Vault sheet with its original manifest entries. It encoded exactly three 128 × 128 RGBA WebPs, cached the other 13, and matched every Vault runtime tile ID in the registry. The three crops total 15,320 bytes, down from 17,286 bytes.
- `python3 -I art-source/biome-library/validate.py` passed 15 theme kits, 46 sheets and 271 entries. The staged change check confirmed the three processor cache keys and exact eight delivery paths.

See the [phone contact sheet](../../art-source/biome-library/gallery/row2-vault-tiles.webp) for the existing and new runtime crops at 16, 24 and 48 px on cream and basalt. The contact sheet shows the actual runtime exports at those sizes. A new in-game capture was outside this batch’s evidence.

## Integration

The earlier Basement and Crypt tile work uses separate sheets and runtime keys, and the audited Vault background stack uses stage files. Keep the processor cache entries and ledger history from each topic.

## Commit record

- Ledger marker: `<!-- change: 20261227-codex-row2-vault-tiles-001 -->`
