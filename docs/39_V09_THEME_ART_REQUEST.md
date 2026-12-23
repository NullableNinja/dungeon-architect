# 39 — v0.9 theme art request: the infernal company scrapbook (queue item 9)

**For ChatGPT / Codex.** Deliver this as one batch on branch `codex/v09-theme-art`, following AGENTS.md (ledger entry,
work log, validator PASS). Stay inside `art-source/theme-library/**` plus `PROJECT_LEDGER.md` and your work log.
**Why:** Tommy chose the v0.9 look in [doc 37](37_THEME_CASE_STUDY.md): the monster company's own scrapbook, cream pages
singed by hellfire, resting on a basalt desk lit by lava, with a blueprint raid board, wax seals and Infernal Board
stationery. The papercraft characters and effects stay exactly as they are; this batch is the **paper world around them**.
Look at `docs/theme-case-study/row-infernal-desk.png` and `row-infernal.png` before drawing anything: the runtime CSS
already fakes these surfaces, and your art replaces the fakes.

## Standing rules

- **No text, letters or numerals in any image.** The game renders all words itself (and translates them later).
- Papercraft finish: cut cardstock and paper, soft contact shadows baked only where stated, restrained grain. Warm, cozy,
  a little spooky; never grim. Not glossy, not pixel art, not photographic.
- Palette (exact anchors; tints and shades allowed): page cream `#F8F1E3`, ink navy `#23304B`, ember/tomato `#D8401C`,
  teal `#23968B`, mustard `#EAAA25`, plum `#7B4799`, basalt `#3A2F2C`, lava glow `#FF8A2A`.
- Formats: WebP. **Lossless with alpha** for anything with transparency; **quality 82, no alpha** for opaque surfaces.
- **Tileable** files must tile seamlessly in both axes (check a 2×2 tiling before you commit).
- Sheets: every used cell keeps at least 12 px of fully transparent margin; unused cells are fully transparent.
- Review every file at its display size on cream `#F8F1E3` and on basalt `#3A2F2C`.

## Deliverables: `art-source/theme-library/` (new library)

| id | file | size (px) | alpha | tile | what it is |
|---|---|---|---|---|---|
| `paper_lined` | `surfaces/paper_lined.webp` | 512×512 | no | yes | cream notebook paper, faint blue rules every 26 px, no margin line (the runtime draws it) |
| `paper_graph` | `surfaces/paper_graph.webp` | 512×512 | no | yes | cream graph paper, faint blue 18 px grid |
| `paper_kraft` | `surfaces/paper_kraft.webp` | 512×512 | no | yes | warm kraft card, fibre flecks |
| `blueprint` | `surfaces/blueprint.webp` | 512×512 | no | yes | blueprint paper `#22548E`-ish, fine white 18 px grid, slight paper texture |
| `basalt_desk` | `surfaces/basalt_desk.webp` | 1024×1024 | no | yes | dark basalt desk top with a few hairline lava veins; calm enough to sit behind cream pages |
| `singe_corner` | `edges/singe_corner.webp` | 512×512 | yes | no | ONE top-left page corner, scorched: charred rim fading to toasted brown to clear; the runtime rotates it for the other corners |
| `singe_edge` | `edges/singe_edge.webp` | 1024×128 | yes | x only | a scorched page edge strip along the top; tiles horizontally |
| `seals` | `seals/seals.webp` | 1024×1024, 4×4 cells of 256 | yes | no | wax seals, see below |
| `letterhead` | `stationery/letterhead.webp` | 1024×256 | yes | no | Infernal Board letterhead band: a horned crest left, ornamental rule to the right, empty space for runtime text |
| `crest` | `stationery/crest.webp` | 512×512 | yes | no | the Infernal Board crest on its own: horns, a ledger book and flames; no letters |
| `form_header` | `stationery/form_header.webp` | 1024×192 | yes | no | a carbon-copy form header (boxes and rules, pink carbon edge on the left), empty fields |
| `tapes` | `tape/tapes.webp` | 1024×512, 1 column × 5 rows of 1024×~96 | yes | x only | washi/masking strips with torn ends: row 0 ember with tiny flame flecks, 1 teal stripes, 2 mustard dots, 3 plum stripes, 4 plain masking tape |
| `embers` | `fx/embers.webp` | 1024×256, 4 frames of 256 | yes | no | a loop of 3–5 drifting ember sparks (frame-by-frame), for the desk edges |

**Seal cells (row-major, cell = index):**
- 0–3: horned wax seal (two small horns on a round seal) in ember, plum, teal, mustard;
- 4: the ember seal cracked open (for "opened" moments);
- 5: the crest pressed into ember wax;
- 6–7: plain wax blobs in ember and plum (no emblem);
- 8–15: fully transparent.

## Manifest: `art-source/theme-library/manifest.json`

```json
{ "schemaVersion": 1,
  "entries": [
    { "id": "paper_lined", "file": "surfaces/paper_lined.webp", "kind": "surface", "width": 512, "height": 512, "alpha": false, "tile": "xy" },
    { "id": "seal_horn_ember", "file": "seals/seals.webp", "kind": "seal", "cell": 0, "x": 0, "y": 0, "width": 256, "height": 256, "alpha": true, "tile": "none" },
    { "id": "embers", "file": "fx/embers.webp", "kind": "fx", "frames": 4, "fps": 8, "loop": true, "width": 1024, "height": 256, "alpha": true, "tile": "none" }
  ] }
```

One entry per id in the table. Seals get one entry each, with exactly these ids: `seal_horn_ember`, `seal_horn_plum`,
`seal_horn_teal`, `seal_horn_mustard`, `seal_broken_ember`, `seal_crest_ember`, `seal_blank_ember`, `seal_blank_plum`.
The tapes get `tape_ember`, `tape_teal`, `tape_mustard`, `tape_plum`, `tape_masking`, each with its row rectangle.
`kind` is one of `surface`, `edge`, `seal`, `stationery`, `tape`, `fx`; `tile` is one of `xy`, `x`, `none`.

## Validator: `art-source/theme-library/validate.py`

Model it on `art-source/ui-kit/validate.py`. Run it with `python3 -I art-source/theme-library/validate.py`. On success it
prints one line starting `PASS:`. It checks:
- every manifest id exists, files exist, sizes match;
- alpha mode matches (`alpha: false` files have no alpha channel);
- sheet cells keep the 12 px transparent margin, used cells are not empty, unused seal cells are fully transparent;
- `tile: xy` files tile seamlessly (compare opposite edges: mean absolute difference under 6/255); `tile: x` files likewise on left/right only;
- `embers` has exactly 4 non-empty frames.

## Also

- `README.md`: a gallery of every file.
- `NOTES.md`: your QA notes (2×2 tiling checked, sizes viewed, palette sampled).
- Do not touch `src/**`. Claude processes the library into the runtime and wires it into the v0.9 theme.
