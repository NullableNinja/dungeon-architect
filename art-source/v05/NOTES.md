# v0.5 Raid Board — art delivery notes (DEC-038)

## Required 28 source images

All 28 requested visual assets are present under the prescribed IDs/folders, with lossily compressed WebP color and transparent alpha where required. The source format is WebP rather than duplicate PNG files, consistent with the v0.4 source art convention; if an existing processor hardcodes .png, Claude should add .webp discovery or transcode during runtime asset processing.

- `icons/board.webp`: 1024×1024, 16 occupied 256×256 cells, exact requested row-major order. Barracks doorway bears a shield emblem; the memo is a sealed envelope.
- `icons/traps.webp`: 1024×1024, 11 occupied cells in order and five fully transparent cells.
- `effects/*.webp`: eight 1024×1024 transparent effect sprites; no characters.
- `boards/*.webp`: six opaque 1024×1536 theme maps. Perimeter walkway widths vary visually and are baked scenery, not logical tile paths; Claude positions/overlays the actual route on top and checks mobile framing. Crypt/foundry ring contrast is more subtle than sewer/vault/basement.
- `backgrounds/boss_*.webp`: three opaque 1536×1024 side-on stages with clear lower floor.
- `backgrounds/company_map.webp`: six themed entrances, paths to central HQ and blank label plaques, 1024×1536 opaque.
- `adventurers/*_2.webp`: eight distinct class variants; 1024×1024 transparent, left-facing, normalized to ~70% cell height and feet near 88%.

## Tommy's additional character request

See [character-library/README.md](character-library/README.md) for the visual gallery and class allocation, and [manifest.json](character-library/manifest.json) for all 216 stable appearance IDs and 432 frame rectangles. 18 atlases, each with 12 adjacent idle/action pairs. 24–29 appearances per class. Each 256×256 pose has transparent padding; paired scale, foot baseline ~225 px. This is an additive art library, not 216 new classes, named story characters, or 432 separately loaded assets. Some appearances share common facial archetypes or related costume silhouettes; small pose/effect details may differ. Only two distinct poses per appearance, not full animation timelines; Claude integrates frame switching/tweens and runtime effects. All sheets follow the approved layered cut-cardstock aesthetic.

## QA and remaining work

Local validation: 28 required WebPs exactly, expected dimensions/modes, positive alpha foreground and transparent background for sprites, normalized hero baselines/heights, 16+11 icon occupancy and zero alpha on cells 11–15 of traps. All 18 atlases 1024×1536 RGBA; all 432 cells verified nonempty, padded, aligned to baseline 218–230 px. Atlas pairs reviewed visually; action poses include thrusts, casts, bows drawn, swings and musical cues. Icon order, eight standalone hero variants, six board scenery and six company map entrances checked visually. Isolated image components were cropped and aligned mechanically for predictable cell slicing, keeping the source paper art. This local QA does not prove the runtime loader, performance, animations or Pages deployment; Claude owns those tests. Combined WebP size 10,776,062 bytes (~10.3 MiB); load class sheets lazily and use source rectangles or slice at build time. No code, existing art-source/v04 files, or prior catalogs modified.
