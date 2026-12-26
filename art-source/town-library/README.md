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
