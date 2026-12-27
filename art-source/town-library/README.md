# Town paper art

The Town contains exact-size lossless runtime WebPs and editable PNG source layers. Claude’s runtime can align each piece from the top-left of its canvas. The building base has closed doors and unlit windows. The lit version is a full replacement with the same alpha silhouette. Each animation frame contains only its moving paper part and uses the same canvas.

| Batch | Files | Review |
|---|---|---|
| T1 | Elevator, Tavern, Head Office, lot, signposts, sky, ridge, road, lamp, bunting and bench | [Street at half size](gallery/t1-street.webp) · [Cream and basalt](gallery/t1-facades.webp) |
| T2 | Forge, Treasury, Mergers, Temp Agency and Clinic | [Street at half size](gallery/t2-street.webp) · [Cream and basalt](gallery/t2-facades.webp) · [Motion frames](gallery/t2-motion.webp) |
| T3 | Boardroom, Training, Archive, Shareholder Relations, Notice Board and Branch Offices, plus six interior bands | [Street at half size](gallery/t3-street.webp) · [Cream and basalt](gallery/t3-facades.webp) · [Motion frames](gallery/t3-motion.webp) · [Interior bands](gallery/t3-interiors.webp) |

The PNG names match the runtime file stems. Each asset folder keeps its base, lit state and independent motion frames as editable source layers. The manifest uses repository-relative runtime paths, `part: null` for unanimated layers, and a 1-based frame number for each animation. The three signpost variants use the shared `signpost` ID, with `a`, `b` or `c` in `part`.

Run `python3 -I art-source/town-library/validate.py --batch T1` with Pillow. Omit `--batch` to check every delivered batch. The validator checks the manifest and file inventory, WebP encoding, matching PNG pixels, clear borders, common silhouettes, grounded baselines, separate frames and color at each tileable seam.

The street gallery composes the two lighting states at half size. The source files leave the die-cut edge and under-building shadow for Claude’s runtime pass.

## The repaint (S1–S3, manifest v2)

The Town street repaint (`docs/proposals/redesign-v2/lane1/TOWN_ART_REQUEST.md`) arrives in batches S1–S3 on the same paths. The manifest moves to `schemaVersion: 2` with S1, and every S row carries `edge: false` (no die-cut edge, which the Town no longer has), plus `emblem` and `door` boxes on department base rows (null elsewhere). A repainted id replaces every T row of that id, so drop its old parts (the T1 Tavern's mug, the Head Office's time clock) with their masters and runtime files. Ids the repaint does not cover (the ridge, the signposts, the interiors) stay until the runtime stops using them.

Run `python3 -I art-source/town-library/validate.py --batch S1`. On top of the T checks it checks:
- that facades are 900 px tall and 560–720 px wide, stand on a 30 px step band and reach the top 120 px;
- that there is no near-white run along the alpha edge;
- that the emblem and door boxes are inside the canvas, with the door ending within 40 px of the ground;
- the 4-column wrap;
- a seam test on a 512 px crop centred on each strip's wrap. In every 32 px band of opaque, textured paint, the detail within 32 px of the join must stay at least half that of the crop's outer columns, so a smeared join fails. The join column must not jump either.

The runtime files may be the lossless handoff or `tools/process-v05-art.py` output. The processor encodes the bases lossily and crops the lit overlays and parts, taking S1 from about 11 MB to about 2 MB. It writes the emblem and door boxes to `artLibrary.json` `town`. `tests/test_town_art_pipeline.py` covers the pipeline on synthetic fixtures.

## S4: the Events place (doc 72 D10; requested by E3 and S7, 2026-12-26)

The live events get their own place on Main Street. It is one facade in the S1–S3 style and camera, following everything in `TOWN_ART_REQUEST.md` §1–§2: a painted papercraft scene piece, no white die-cut edge, no text, 900 px tall, the ground line on the bottom edge, eye level 300 px, a 260 px ground floor, a 190 px door with a 30 px step, and the emblem and door boxes in the manifest.

| id | Piece | Size (px, 2×) | Layers |
|---|---|---|---|
| `events` | **Events**: a narrow office front dressed for the event, with paper bunting strung across its own front, a shredder visible in the ground-floor window, a cork board of notices in the upper window, and a pictorial emblem banner (a party popper crossed with a shredded memo, no words) | 600 × 900 | base, lit, `shred` ×3 (paper ribbons spilling from the shredder in the window) |

Deliver it like S1–S3: `codex/town-s4`, a staged or canonical layout (`compose_repaint.py` folds a staged `repaint/manifest-s4.json`), and `validate.py --batch S4 --strict` printing `PASS: 5 files`. The lit layer must glow: warm windows and silhouettes, as on the Tavern and Forge.

## S5: the Store (the lead, 2026-12-26; cut to the Store on 2026-12-27)

**Revised 2026-12-27:** `bestiary` and `endless` are dropped, because they fold into the Tavern and the Dungeons. Paint only `store`.

Three more places on the street (now one), built exactly like S4's `events`: painted papercraft scene pieces in the S1–S3 style and camera (`TOWN_ART_REQUEST.md` §1–§2), with no white die-cut edge and no text or numerals. Each is 600 × 900 with the ground line on the bottom edge, eye level 300 px, a 260 px ground floor, 180 px upper floors, a 190 px door on a 30 px step, the roofline within the top 120 px, and a pictorial emblem banner. The `emblem` and `door` boxes go in the manifest.

| id | Piece | Size (px, 2×) | Layers |
|---|---|---|---|
| `store` | **Store**: the company shop, a gift counter behind a bow window. Shelves of branded mugs, plush imps and boxed merchandise, a brass bell over the door, a striped awning. Emblem: a ribboned gift box. | 600 × 900 | base, lit |

**The lit layer must glow**: warm windows with silhouettes and the door ajar, as on the Tavern and Forge. `validate.py --strict` checks this (at least 3% of the changed pixels reach L* 75).

**Delivery:**
- Branch `codex/town-s5`, either canonical or staged (`repaint/manifest-s5.json`; `compose_repaint.py` folds it).
- `python3 -I art-source/town-library/validate.py --batch S5 --strict` must print `PASS: 2 files`.
- A contact sheet `gallery/s5-street.webp` with the facade beside S1's Tavern and Head Office on the road, unlit and lit, and each in the A4 phone crop.
- A ledger entry and a work log.

> Copy-paste prompt: "Make Dungeon Architect's Town batch S5 exactly as the S5 section of `art-source/town-library/README.md`
> says: the `store` facade, 600 × 900, base and lit, painted in the S1–S3 Town style and camera (read
> `docs/proposals/redesign-v2/lane1/TOWN_ART_REQUEST.md` §1–§2 and look at Tommy's mock first). No die-cut edge, no text,
> emblem and door boxes in the manifest, the validator `--batch S5 --strict` PASS, the contact sheet, a PR from
> `codex/town-s5`."

## S6: Competitor Analysis (the lead and S7, 2026-12-26)

One more place on the street, built exactly like S4 and S5. The existing competitor-library art cannot stand in: its doors are open archways and its surfaces are interior scenes on another camera.

| id | Piece | Size (px, 2×) | Layers |
|---|---|---|---|
| `competitor` | **Competitor Analysis**: a rival firm's premises, slightly too polished for the street. A glossy black-and-plum frontage with frosted glass, a velvet rope and a doorman's lectern, and a corkboard of pinned rival logos and red string seen through the window. A spyglass and a stack of dossiers sit on the sill. Emblem: a magnifying glass over a chess knight. | 600 × 900 | base, lit |

The same rules as S5 apply:
- the S1–S3 camera and geometry, no die-cut edge, no text;
- `emblem` and `door` boxes on the base row;
- the lit layer must glow;
- `validate.py --batch S6 --strict` must print `PASS: 2 files`;
- branch `codex/town-s6`.

## S7: the Monster Mixer (Tommy's approved Town buildings, 2026-12-27)

Tommy approved six Town buildings: Dungeons (`elevator`), Monster Mixer, Tavern (`tavern`), Blacksmith (`forge`), Head Office (`headoffice`) and Notice Board (S2's `memo`). Only the Monster Mixer is new art. It is built exactly like S4–S6: the S1–S3 camera and geometry, no die-cut edge, no text, `emblem` and `door` boxes on the base row, and a lit layer that glows.

| id | Piece | Size (px, 2×) | Layers |
|---|---|---|---|
| `mixer` | **Monster Mixer**: a lively staff club and recruitment hall for monsters. Neon-ish paper lanterns, a hiring board of monster mugshots in the window, a velvet-rope queue of eager recruits on the step, and a bouncer imp by the door. Emblem: a cocktail glass with a horned silhouette. | 600 × 900 | base, lit |

`validate.py --batch S7 --strict` must print `PASS: 2 files`. Branch `codex/town-s7`.

## S8: the Notice Board kiosk (HOLD)

This was asked for with S7, but it is **on hold**, because S2's `memo` facade (Memo from the Board: a post office front with a pin-board and animated notes) already draws the Notice Board place. Paint it only if the queue marks it GO.

| id | Piece | Size (px, 2×) | Layers |
|---|---|---|---|
| `notices` | **Notice Board**: a civic noticeboard kiosk with a clock, overflowing pinned memos, sealed envelopes and a daily job roster. Emblem: a pushpin over a scroll. | 600 × 900 | base, lit |

`validate.py --batch S8 --strict` must print `PASS: 2 files`. Branch `codex/town-s8`.
