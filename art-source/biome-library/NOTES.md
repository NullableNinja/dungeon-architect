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
- The manifest uses `status: proposed` and `division: true` per the source brief. The runtime already defines `postal`, `kitchen` and all four special tile IDs. The two submitted text bundles match those IDs and existing memo-effect names.

## Level B13

The Level B13 atlas uses the Crypt’s sixteen-cell order with a mustard and concrete palette. The modular floor and stand-ups are in [the board library](../board-library/README.md). [The stages](stages/README.md) supply four original variants per battle kind. The biome registry points to each kind’s first variant as a source reference, with all sixteen slots listed separately in the stage registry.

## The Hold Line

The Hold Line atlas follows the Crypt’s sixteen-cell order with a sky and blue-grey palette. Its [board kit](../board-library/README.md) covers the floor, the Switchboard, the three boss façades, slabs, dressing and decals. The [stage registry](stages/README.md) holds all sixteen variants.

## The Server Pits

The Server Pits use the Crypt’s order for sixteen original tiles. Basalt, green paper indicators and contained orange coolant tie the atlas to its [modular board](../board-library/README.md). The biome registry points to the first stage per kind, and [the stage registry](stages/README.md) lists all sixteen original backdrops.

## Inhuman Resources

The rose and manila tile atlas follows Crypt cell order. [The modular board kit](../board-library/README.md) assembles around the Complaints Box and [the stage library](stages/README.md) includes the interviews, benefits windows and Heart rooms.

## The Brand Pit

The purple and ember tile atlas uses the Crypt’s sixteen-cell order. A blank intake booth, folded envelope and little megaphone tie the round-trip marks to the [board kit](../board-library/README.md). [The stage library](stages/README.md) supplies sixteen different venues across the four battle tiers.


## Hall of Litigation

The sixteen-cell Crypt-order atlas uses ink navy and wax red. The [diorama source kit](../board-library/README.md) assembles around the Infernal Contract. [The library of stages](stages/README.md) covers the court, archives and all four final Hearts.
