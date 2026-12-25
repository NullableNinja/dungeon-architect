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
