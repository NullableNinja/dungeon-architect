# Biome library — production notes
- Roadmap batch 2 / library batch 1: 12 independently generated full-bleed landscape images, 1536×1024 RGB opaque WebP, paper-cut layered style. Sources are full-resolution individual paintings, mechanically converted to q90 WebP.
- Each setting escalates from room battle to supervisor checkpoint to management antechamber to Dungeon Heart. Sewer uses damp copper and green filtration; foundry uses iron, gold-orange fire and molten crystal; tower uses violet and brass celestial geometry. No actors, text or UI in stage artwork.
- Visually inspected all 12 at native or contact-sheet size. A continuous empty floor is present at the lower portion (roughly 34–42% of height, rather than precisely 40% in every image); estimates of the back-wall/floor boundary are recorded per entry and are guidance, not measured hitboxes. Foundry final has the shallowest floor band; anchor both rows accordingly. Validate mobile 1×/4× battle placement, not merely asset decoding.
- Existing six board backdrops, three old battle stages and three neutral boss backgrounds are referenced unchanged; generic board icons are declared separately as fallbackTiles. Themed tiles are null until library batch 2 / roadmap batch 3. No implied new mechanics or theme IDs.
- Per-theme paths are repository-relative in themes[]; new sheet and entry file paths are library-relative. Stage sheet IDs include theme because stems repeat; canonical stage asset and file also appear in entries[].
- Tommy approved stacked PRs on 2026-12-22 so dependent art deliveries can be prepared before preceding merges. Integrate in order: first this stage batch, then the tile batch, then future cumulative biome batches. Claude remains integrator and Pages publisher.

## Batch 2 / roadmap 3
- Six independent transparent source sheets, mechanically cropped on transparent inter-cell gutters and repacked from 1254×1254 to 1024×1024 (4×4, 256 px cells; art max 194 px). True alpha; no baked labels. 96 individual new cell illustrations.
- Retained exact 10 tile, 3 gate and 3 filler IDs per theme; generic fallback paths remain intact. Theme artwork shares the semantic silhouettes and palette; sewer final gate uses amber rather than the green stage Heart, so this is a visual approximation, not a literal Heart match. Crypt shrine fire is pale cyan; backgrounds are unchanged.
- QA: visual contact sheet plus geometry, opacity, unique pixel hashes, exact IDs. Claude owns runtime scaling, path connections and dynamic board placement.

## Batch 3 / roadmap 7 — remaining boss stages
- Nine independently generated 1536×1024 RGB originals, mechanically converted to opaque q90 WebP; 3,501,528 bytes combined. No prior art modified, no new theme IDs or mechanics.
- Basement is worn plum brick, rusty iron and warm copper boilers; Crypt Annex uses gothic coffin cabinet shapes, gold tracery and mint paper soul motifs; Vault Division is ornate burgundy and jewel-gold treasury geometry.
- For every theme, mini stages are supervisor checkpoints, mid stages are management entry chambers, and final stages feature a faceted heart-shaped gemstone mounted on the rear wall. Each Heart is a separate original; both basement and vault use warm gold/amber crystal colors, distinguished by worn industrial boiler construction versus ornate treasury mechanism.
- Separately visually inspected all nine originals, confirming continuous empty lower floors and no actors, text, UI or foreground obstruction. The conservative floor-band estimates run approximately 35.5–41.8%; the basement final has the shallowest floor band (364px). These are visual estimates, not placement coordinates. Claude should test grounding at mobile battle speed. All stage paths now point to dedicated backdrops, including all 18 boss stages in the six initial themes; legacy neutral assets remain untouched.
- QA: cumulative validator passes 6 theme kits, 27 source sheets, 117 entries (3 newly painted battle stages, 18 boss stages, 96 tiles); byte-checked all 18 prior source sheets and exact preservation of prior manifest sheet and entry rows. New stage images visually inspected at 768×512; no runtime integration/Pages changes.

## Expansion Divisions (v0.7 D7)

- Purgatory Postal Service and Hell’s Kitchen each have a portrait board, four landscape stages, and one 16-cell tile atlas. The source payload is 4,083,542 bytes. Shared tile meanings stay in cells 0–12, the division-specific pair uses 13–14, and the plain path uses 15.
- Independent review estimated 36.5–41.4% clear floor across the eight stages. The boards use wide unobstructed paper margins around their central dioramas. Division path contrast and sprite grounding still need to be checked in the running game.

## Paper Material Batch 5

- Postal uses blue-slate card for the four-sided walkway and a recessed panel of sorting belts, pigeonholes and parcels. Kitchen uses terracotta card around a brass hood, ticket rail, grill and teal walk-in. The subdued trim keeps the route visible where the phone crop puts chits over the inner edge.
- Both boards are 1024×1536 opaque WebPs. The two 1024×1024 RGBA atlases retain the cell order and use square slabs with raised emblems. The emblem layers fit inside the 200 px circular mask. Both atlases pass the square-slab check in all 16 cells. Minimum visible alpha inset is 32 px for Postal and 31 px for Kitchen. Neither has near-white translucent edge pixels.
- Postal board and tiles are 277,788 and 190,432 bytes. Kitchen board and tiles are 297,844 and 226,590 bytes. All four are quality 90 and total 992,654 bytes. The eight battle and boss images are byte-identical to the release base.
- Reviewed at 24 and 96 px on cream and basalt and on the Paper Material cream and ink swatches. Checked the boards at 390×663 with the actual perimeter and shortcut coordinates, cover crop and blueprint blend. The overlay uses the game’s layout as a static proof.
- The manifest uses `status: proposed` and `division: true` per the source brief. The runtime already defines `postal`, `kitchen` and all four special tile IDs. The two submitted text bundles match those IDs and existing memo-effect names.
