# Batch 1 QA notes

- Five required WebPs, 30 effects, 104 nonempty source cells and 16 fully transparent unused cells (projectile row columns 2–3). Combined source WebP payload: 1,000,992 bytes (0.95 MiB).
- Art follows approved dimensional cut-cardstock style and element palette; source reference art from the existing v0.5 effects. Visually checked all rows. Mechanically extracted isolated alpha silhouettes, normalized shared row scale and centered each effect to exact cells. One burgundy droplet crossed the source poison/bleed row boundary, so it was assigned to the intended bleed row during packaging. Source originals retained.
- The stronger evolved skill images are variations on existing art; some trail/impact details are subtle, and status loops are four distinct static art poses rather than a continuous animation. Some fading frames are intentionally sparse. Body + trail is two simultaneous layers, not sequential frames.
- Runtime overlays, projectile rotation, timing at 4×, combo mechanics, loader/pipeline and performance remain Claude's responsibility. This adds no new mechanics or IDs beyond the explicit art brief.

# Batch 2 QA notes

- Added one transparent 1024×1536 WebP at q90, with all 24 cells occupied. New source payload 277,732 bytes. The original five WebPs and all prior manifest records are preserved.
- Inspected all six rows against a dark background, including 128 px previews. The coin shower keeps coins distributed vertically in every frame. The gear and soul effects break apart and fade. The thief-dash row keeps a dropped coin visible as the dust dissipates.
- The sack and door are four selectable states. The full and bursting sacks share a fixed base with the earlier sack states. The vault door uses a consistent stone opening and base across all four poses. The swinging panel is illustrated individually in the ajar and open states, so use these as discrete changes.
- The validator checks exact row order, bounds and transparency, distinct frames, timings, anchors and named states. Runtime slicing, ceremony hookup and playback tuning await Claude.

## Batch 3 QA notes

- `fx_paper_01.webp` adds 24 transparent-background cells. Reviewed all rows on ink and cream. The five impacts fade across their last poses, and the gold thread keeps the same endpoints through its stitch cycle.
- The validator checks effect IDs, element, centre anchor, timings and cell padding. It also covers the previous combat and loot sheets, including the named loot states.

## Batch 4 QA notes

- `fx_career_01.webp` contains 12 occupied source cells. The 12 spare cells are fully transparent. The three effects use magic metadata and have no skill, combo, or status attachment.
- The lossless atlas uses 247,050 bytes. The poses were reviewed at 64 px per frame on ink (`#170a0d`) and cream (`#f1e3d3`).
- The existing `rarity_promotion` ID identifies the Merger visual. Claude owns the Title, Merger, and Renewal playback hooks.
