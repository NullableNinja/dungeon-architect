# Foldhaven • Art production sheet 01

29 December 2026 · Prototype artwork · [Interactive scale check](review.html) · [Asset manifest](manifest.json) · [Play the example](../../play/index.html)

![A copper boiler house, a scarlet forge and a teal instrument workshop share a street below a volcano.](../../play/assets/cinderpeak.webp)

**First art test.** Cover the text. Can a player find the boiler house, the foundry and the instrument shop by sight? After a purchase, can they tell whose sign is over the door? Keep a compact accessible label for every action, even where the illustration seems obvious.

Open [review.html](review.html) from a checkout with the adjacent play assets. It reads the same files as the example and has no save or network service dependency. Tap the four stops, hide the foreground, then check the crew at 64, 96 and 128 CSS pixels on light and dark paper. The scaled scene is an art inspection tool. The playable owns the actual interaction and camera.

## What exists

Four new generated PNG originals produce ten web exports. Three more exports reuse existing Foldhaven art. Each remains a visual study pending Tommy's review. The [manifest](manifest.json) records exact paths, dimensions, byte counts, SHA-256 values, cutout bounds, source relationships and proposed street anchors. It covers this sheet only.

| Original or reference | Export for the example | Purpose |
|---|---|---|
| [Cinderpeak](cinderpeak.png) · 1902 × 827 | [Street](../../play/assets/cinderpeak.webp) | A side-facing street, three silhouettes and a single baseline. No text baked into the scene. |
| [Chiefs](chiefs.png) · 2172 × 724 | [Bram](../../play/assets/bram.webp) · [Ada](../../play/assets/ada.webp) | Bram Swarf wears a kettle-red helmet. Ada Graycaliper wears oversized brass goggles. Each echoes their own workshop. |
| [Vat](vat.png) · 1312 × 1199 | [Slime Farm](../../play/assets/vat.webp) | The slime's expression and bright green gel carry the small-scale read. The gauge, tap and bottle explain production. |
| [Symbols](icons.png) · 1536 × 1024 | [Slime](../../play/assets/icon-0.webp) · [Foundry](../../play/assets/icon-1.webp) · [Map](../../play/assets/icon-2.webp) · [Book](../../play/assets/icon-3.webp) · [Coin](../../play/assets/icon-4.webp) · [Cart](../../play/assets/icon-5.webp) | Six cutouts in reading order, exported at 150 × 150. Show the wallet name in type so a coin cannot imply a Gold conversion. |
| [Wireframe D](../../wireframe/README.md) · reused | [Fungal Caverns](../../play/assets/cave.webp) · [Mox](../../play/assets/mox.webp) · [Nell](../../play/assets/nell.webp) | Exact copies of the existing cavern and two puppets for a style comparison across regions. |

The original PNGs are flat sources. Moving parts, handoff rigging and alternate poses need separate art. Preserve the source files and serve the WebPs on the phone. The 13 WebPs above total 1,306,312 bytes. Decode only the scenes in use.

## Place the cast on the stage

Measure coordinates on the **uncropped image** from the top left. Render the street to its intended height, preserve the source ratio and pan inside a clipped viewport. Multiply each normalized coordinate by the rendered image dimension before subtracting the camera offset. Clamp at both ends. Keep the selected door visible after rotation or when returning from another activity.

| Street feature | Placement | Check |
|---|---|---|
| Lowchimney Boilers | x 17.9% | The bent chimney and portholes remain visible above Bram. |
| Infernal Foundry | x 50.0% | Keep the anvil recognizable behind the actor. The opening can carry the fire effect. |
| Sootglen Instruments | x 86.8% | Preserve the large red needle when Ada appears. |
| Cinderpeak feet and wheels | y 87.5% | Walkable strip spans roughly 84–90.5% of image height. Keep actor feet on this line while moving. |
| Existing cavern feet | y 78% | Use the cavern's own shelf when placing Mox and the vat. |

Bram's 680 × 480 WebP and Ada's 689 × 480 WebP include generous transparent side margins. Set height, preserve aspect and use the silhouette rather than the canvas to place labels and measure collision. Bram paints 333 pixels across and Ada 343 at the measured alpha threshold. Avoid shrinking either portrait to fit a narrow square. Keep essential interactions at least 44 × 44 CSS pixels.

For the first ownership comparison, reuse the same building. If absorbed, add a parent banner and a working connection to the forge. If retained, leave the old crest and add a small parent seal beside it. Keep the same workers and evidence in both versions. Supply a text equivalent and a static end state. These treatments are **suggestions for the next pass**. The pressure certificate should remain a distinct symbol from the ownership seal.

## What to draw next

The staged list is a proposal for the redesign. Check the existing game library for each subject before commissioning replacements. Each row asks for an in-scene test before expanding the set.

| Batch | Scope and proposed starting sizes | Exit check |
|---|---|---|
| 01 · Enterprise pilot · delivered as studies | The four originals, web cuts and three earlier references above. | Review the street and face silhouettes at one-handed phone scale. |
| 02 · Enterprise states · proposed | One 384 px delivery cart with removable gel and shield cargo. Two 256 px ownership marks, a pressure certificate and a 512 px connecting pipe. Supply still states for idle, operational and expanded. | A player can see the result of an order and distinguish either acquisition outcome with motion off. |
| 03 · Dungeon Defense · proposed | Start with the [stitched tile study](../Stitched-Squares.png). Separate one clipped tile base, occupied highlight, a die and four event symbols at 256 px each. Reuse the cavern plate and redraw only missing approaches, impacts and recovery poses. | Show a moving commander, two companions and an approaching raid at 1× and 4×. Keep the occupied tile legible beneath a pawn. |
| 04 · Hero Expeditions · proposed | One landscape with entry, encounter and exit at roughly 2,000 × 800. Separate foreground and sky where parallax helps. Prepare one traveler with travel, stop and impact states plus one clearly different enemy. | A player can distinguish a travel day from an encounter and recognize its outcome without opening the log. |
| 05 · Adventurer's Guild · proposed | One tavern interior, four seats, four portrait crops at 256 px and separate embarking and returning poses. Test a contract seal and a route marker. | The same four people appear in the departure snapshot and return. Changing the active crew cannot repaint a departure already underway. |
| 06 · Chronicle · proposed | Stage [Three bells](../../HOLLOWBELL.md) from both sides. Use the same grate, three stitched sound rings and one cracked third ring. Draw two 4:5 panels around the matched objects plus a peelable paper strip. | The monster sees Mox in danger. The hero sees the same teeth through the grate. Keep water level and timing continuous. Set the two placard readings in UI type and preserve the rescue even after a wipe. |
| 07 · Wider world · proposal after playtests | Reuse a parent business silhouette and swap the regional material, roof, cargo and local specialist. Test one regional subsidiary before covering the [entire catalog](../../ENTERPRISE_CATALOG.md). | A player recognizes the parent operation and region without a label. Every new image can point to an actual interaction, location or story beat. |

## Art direction and handoff

- Favor readable cut cardstock, offset layers, warm cream edges, selective stitching and small brass pins. Let the silhouettes identify the business. Keep explanatory copy, gauges that represent live values and evidence labels in the interface.
- Follow [DA-047 through DA-050](../../DESIGN.md#21-decision-register). The hand-cut puppet treatment remains under evaluation. Stitched Squares and empty-handed character art are agreed. Standalone inventory art can show gear. Keep weapon overlays off every pose.
- A shared emblem can recur on a pressure log and a school claim. Keep the owner behind it out of captions, asset descriptions delivered to players and early unlocks. Keep the established crew identities distinct, including Bram Swarf of Lowchimney and the hero study named Bram.
- These cutouts are free-standing test images. For an existing production creature look, follow the [true-scale intake](../../../../art-source/character-scale/CHARACTERS.md) and its [validator](../../../../art-source/character-scale/validate.py). Its two 768 × 768 cells use one RGBA strip at 1536 × 768, floor y 720 and a 420 px human reference. Preserve species scale and hover offsets. Do not register employer portraits as combat looks.
- Check idle, action and hit against the existing [idle](../Puppet-Idle.png), [cast](../Puppet-Cast.png) and [hit](../Puppet-Hit.png) studies. Preserve costume, handedness, pin placement and foot position. Require real transparent pixels for cutouts. Check against both bright and dark paper before exporting.

## Verification scope

The PNG and WebP files were decoded locally. All 11 WebP cutouts have real alpha and a clear outer border at alpha above 40/255. Both landscapes are opaque. Reused art was byte-matched to Wireframe D. The source and compressed Cinderpeak street have identical dimensions.

The review sheet was exercised in touch-emulated Chromium with reduced motion at 320 × 640, 390 × 844, 430 × 932 and 1280 × 780. The four stops and three requested display heights passed at each size. The page had no unintended horizontal overflow. The panoramic viewport scrolls intentionally. Physical screen contrast, Android behavior and approval of the final style still need review.
