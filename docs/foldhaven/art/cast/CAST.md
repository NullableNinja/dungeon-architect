# Foldhaven • The people on the other side

**Visual test · Draft for Tommy's review** · [Cast viewer](index.html) · [Named roster and dialogue](roster.json) · [Design decisions](../../DESIGN.md#21-decision-register)

**Named characters are additional to each species’ regular cast.** This visual test covers Human adventurers and thirteen monster families. The [100 monster concepts](bestiary.html) are separate single-pose studies. See the [review notes](README.md) for the export format, limitations and download.

| Draft group | Identities | Five poses each |
|---|---:|---:|
| Human regulars | 10 | 50 |
| Goblin regulars | 10 | 50 |
| Slime regulars | 10 | 50 |
| Skeleton regulars | 10 | 50 |
| Bat regulars | 10 | 50 |
| Dragon regulars | 10 | 50 |
| Mimic regulars | 10 | 50 |
| Werewolf regulars | 10 | 50 |
| Zombie regulars | 10 | 50 |
| Imp regulars | 10 | 50 |
| Harpy regulars | 10 | 50 |
| Lich regulars | 10 | 50 |
| Ogre regulars | 10 | 50 |
| Orc regulars | 10 | 50 |
| New named characters | 20 | 100 |
| Returning named characters, Nell and Mox | 2 | 10 |
| **Exported for review** | **162** | **810** |

Each regular family gets five female and five male identities. The named Human and Goblin pairs below are one writing study. Future encounters should draw on the species that live and work in each region. The mix of species and the frequency of encounters remain open for review. Names, roles, abilities, dialogue and incidents remain proposals.

## Ten incidents, twenty witnesses

Play the Goblin account first. On the human return, match one visible detail down to its position. Let the second witness change what the player thinks happened. The short lines live in [roster.json](roster.json). The abilities below give each person a reason to join a team. None is required to see a scene.

| Shared image | Monster account and role | Adventurer account and role |
|---|---|---|
| **An empty bar of music** | **g10 · Bim Peal**, bell choirmaster, waits for the miners to sing back before moving the lift. His cue brings a delayed ally back into the turn. | **h01 · Orla Venn**, choral mage, hears a whole pit crew spoil her perfectly measured rest. Her party shields itself during a silent beat. |
| **A half-punched ticket** | **g07 · Vik Halfstub**, ticket inspector, sells roof passage because the tram seats are submerged. He flags a flooded route before dispatch. | **h02 · Jessa Pell**, trail runner, braves the roof with a satchel of complaints about the fare. She can scout the next fork before committing. |
| **Three dents in copper** | **g01 · Tarka Clink**, boiler forewoman, hears her apprentice answering from inside a cold tank. She brings a stalled production line back into service. | **h03 · Della Rusk**, rescue knight, thinks the machine has a heartbeat. She intercepts the first blow meant for a wounded ally. |
| **A fleck of jam** | **g08 · Orrin Pith**, orchard keeper, welcomes the queen bee he raised. He improves the next orchard harvest after a supplier delivers nectar. | **h04 · Wynn Clover**, apiary scout, mistakes a reunion for a swarm attack. She marks a concealed enemy for the party. |
| **A star that dips twice** | **g04 · Lumi Gloam**, night scout, sneezes into a lamp while guiding lost workers. She reveals a hidden board hazard. | **h05 · Samira Dusk**, star-seer, plots a new constellation around the moving light. She previews an expedition encounter before a route choice. |
| **A worn extra stair** | **g06 · Bod Crate**, freight porter, knows which step catches a loaded cart. He can combine two small deliveries on a single route. | **h06 · Brother Hal**, temple monk, discovers the delivery entrance after a lifetime of counting the front steps. He turns a blocked hit into ultimate energy. |
| **A letter worn through at the fold** | **g05 · Auntie Loaf**, innkeeper, reads a tenant the same letter every Sunday. A rest at her inn restores an exhausted companion. | **h07 · Ivo Fleet**, rain courier, comes to investigate six years of duplicate delivery charges. Only the reading fee recurs. He brings a missed supply stop to camp. |
| **A blanket around a soup pot** | **g02 · Fenna Cap**, herbalist, keeps a medicinal culture alive under wool. Her brew clears Ink Blot. | **h08 · Tobin Frost**, glacier medic, has one more patient than he expected. A field dressing protects a recovering hero from the next hit. |
| **A falling brass pin** | **g09 · Zapp Tongs**, furnace diver, spots a loose fastener under the tram bridge. He can redirect heat away from one threatened board space. | **h09 · Rufus Lark**, acrobat, catches it mid-somersault. Everybody is looking down at the bridge. His dodge opens a counterattack. |
| **A row of chimneys at ankle height** | **g03 · Zig Plumb**, tunnel surveyor, maps the houses of a sunken street by their roofs. She finds a safe way around a cave-in. | **h10 · Oswin Page**, cartographer, must add a depth scale to his street atlas. His annotations reveal an alternate Guild route. |

**First pair to stage.** Show Tarka at the inspection hatch watching three dimples press inward. On the third, her apprentice taps a reply. When the story returns to Della, pull back to show her knocking from the outside. Caption each knock. Keep the boiler cold and the apprentice safe. This proposed incident is separate from Hollowbell's three bells.

**Returning witnesses.** Keep **mox · Mox** as the mechanic below the grate and **nell · Nell** as the knight closing the school gate. Mox can identify a failing pump. Nell can escort an injured ally. Preserve the third cracked bell, the school evacuation and Mox's rescue in [Three bells](../../HOLLOWBELL.md). Use the [story treatment](../../STORY.md) to check what a witness can know. Keep evidence optional and story replay free of additional payout.

## Claude's production plan

1. **Reconcile the inventory.** When Claude's full asset list arrives, key each request by existing ID, consuming screen, species or region, state, required size and reference. Match current assets before commissioning new work. Record reuse, revision, missing or accepted, plus source, export, reviewer and test location. Keep the full-game total open.
2. **Budget each species separately.** For each additional species, start with five female and five male regular identities. At five poses this is 50 regular sprites per species. Add five more per named identity, including returning characters. Count a shared asset once across scenes. Budget distinctive evolutionary forms and job costumes separately when they need new silhouettes. For unusual bodies, review a scale lineup and movement test before expanding a batch.
3. **Separate recruits from characters.** Assign generated recruits a persistent instance ID and a regular look. Reserve authored names and face designs. Keep stable named IDs across gear changes, faction training, appearances and assignments. The roster.json writing file holds 22 named records. The gallery roster.js includes everyone. Map returning IDs to existing records. Keep generated hires competitive through useful specialties. A story appearance grants no ownership.
4. **Check five readable actions.** Review `idle` for silhouette, `stride` for a planted step, glide, roll or hop, `skill` for intention, `hit` for recoil and `victory` for personality. Keep faces, palette, proportions, pins, dominant side and foot anchors consistent. Give hovering creatures a stable flight line. Inspect each pose on light and dark paper at 64, 96 and 128 CSS pixels. Check the occupied board tile, four-person Guild lineup and fast auto battle. Show equipped items in inventory and leave puppet hands empty in every pose.
5. **Preserve a reversible art pipeline.** Use the source PNG sheets under `sources/`. Resolve review sprites by `sprites/<id>-<pose>.webp`. Record cell bounds, pivots, transparent margins and facing in the art inventory. Load visible actors first, defer unseen poses and reuse the idle image if a pose is unavailable. Compare the proposed five-pose format with the [current production intake](../../../../art-source/character-scale/CHARACTERS.md) before connecting it to gameplay. The viewer is an art test.

### Graphics beyond the cast

| Next sample | Art to plan with Claude | In-game proof before scaling |
|---|---|---|
| Scenes and travel | One wide plate per test location with camera limits, foot line, interaction anchors and optional foreground, middle and distant layers. | Pan without exposing gaps. Restore the same location after closing a window. |
| Maps and boards | Shared regional map, paths, open and undiscovered states, stitched tile faces, event symbols, pawn highlight and die. | Read a fork and a landing without opening a list. |
| Pop-ups and menus | Reusable encounter, choice, result and confirmation frames. Keep text, values, focus and buttons in the UI. | At 320 CSS pixels, show the consequence before confirmation and return to the same scene on cancel. |
| Other graphics | Portrait crops, stand-alone equipment, products, cargo, condition marks, impact effects, route seals, receipts, Chronicle props and matching viewpoints. | Verify transparent edges, a clear static state, reduced motion, readable labels and spoiler-safe descriptions. |

Start with a single working scene from each relevant [art batch](../enterprise/README.md). Record which art a player actually sees in that scene. Use those results to size the remaining queue once Claude supplies the complete list.
