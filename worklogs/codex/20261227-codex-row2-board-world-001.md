- Change ID: 20261227-codex-row2-board-world-001
- Date: 2026-12-27 UTC
- Actor: Codex, source art and integration QA
- Branch: `codex/row2-board-foundry-tower-parking-hold-line`
- Scope: Foundry, Arcane Tower, Level B13 and The Hold Line
- Target: `claude/v1-a1` at `557617a9`

## Artwork

The Foundry receives soot-dark iron and aged copper, the Tower receives ink-indigo stone and brass, Level B13 uses marked graphite concrete, and Hold Line uses navy service panels and telephone blue. Per biome, the atlas repaints all 16 tile cells and the modular kit repaints the floor, landmark, three boss room façades, four slabs, 12 dressing pieces and eight decals. The generated 640 × 960 classic backdrops for Level B13 and Hold Line follow the repainted repeat surfaces.

The tile pack registers every repaint to its existing alpha mask. The stand-ups retain their original baseline allowance and 3 px paper edge with 24 clear rows below the art. The new route plaques and refinished decals retain their existing alpha masks. Atlas identities, cell coordinates, registry, placement and labels remain the existing ones.

## Evidence

- 28 source files, 64 themed tile images, 116 modular kit images and two generated classic backdrops. The cache changes exactly those 182 output keys from the current base. The unscoped board and tile assets and their registry remain at their existing blobs.
- Source validation passed `art-source/biome-library/validate.py` (15 themes, 46 sheets, 271 entries) and `art-source/board-library/validate.py` (15 board kits, 97 source files, 479 IDs, 60 empty cells, 16 repeat surfaces).
- The q82 floor sources were measured across their opposite edges. Mean RGB channel deltas were under 2.7 out of 255 for all four floors.
- The contact proof reviewed tactical symbols at phone size on cream and basalt and placed the new slabs, landmarks, façades and props together against the board materials. This check used the processed WebPs and static placements.

## Commit record

`<!-- change: 20261227-codex-row2-board-world-001 -->`
