# Batch 1 QA notes

- Five required WebPs, 30 effects, 104 nonempty source cells and 16 fully transparent unused cells (projectile row columns 2–3). Combined source WebP payload: 1,000,992 bytes (0.95 MiB).
- Art follows approved dimensional cut-cardstock style and element palette; source reference art from the existing v0.5 effects. Visually checked all rows. Mechanically extracted isolated alpha silhouettes, normalized shared row scale and centered each effect to exact cells. One burgundy droplet crossed the source poison/bleed row boundary, so it was assigned to the intended bleed row during packaging. Source originals retained.
- The stronger evolved skill images are variations on existing art; some trail/impact details are subtle, and status loops are four distinct static art poses rather than a continuous animation. Some fading frames are intentionally sparse. Body + trail is two simultaneous layers, not sequential frames.
- Runtime overlays, projectile rotation, timing at 4×, combo mechanics, loader/pipeline and performance remain Claude's responsibility. This adds no new mechanics or IDs beyond the explicit art brief.
