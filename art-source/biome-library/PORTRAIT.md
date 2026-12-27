# Portrait stages (PS batches)

**Status:** intake ready (stream A1, 2026-12-27). Commissioned by Tommy. The Competitor Analysis rooms currently crop a 960 × 640 landscape stage into a phone room about 585 px tall, which cuts the scenes off and puts the divider post through the middle. These stages are painted for portrait instead.

## PS1: pilot, Basement and Postal (12 files)

Each biome gets **six panels**, each a full room painted for a portrait phone screen:

| Panel | Room |
|---|---|
| `walk_1` … `walk_4` | The four corridor rooms of a rival's premises, walked in any order. They **tile left to right in any order**, so each panel's left and right 24 px edges must meet any other walk's edges (same wall colour, skirting height, floor line and light). Each has one **blank sign plate** on the back wall, where the game writes the room's name. |
| `secret` | The secret room behind the Bullseye door. |
| `ceo` | The CEO's office, where the rival's CEO stands to fight. Keep the centre floor clear for the CEO sprite. |

**Style:** match the existing Basement and Postal art (`art-source/biome-library/basement/`, `postal/`) and doc 51 A1–A10, papercraft. **No text or numerals** in any image; the sign plates are blank. The floor meets the back wall at a consistent row in every panel of a biome (`floor_y`), at about 70% of the height. The floor below it is where heroes and monsters stand, so keep it clear of large props in the middle third.

**Sizes:** every master is **1170 × 1560** (3 : 4, 2× the room), **opaque**.

**Delivery:**
- Masters: `art-source/biome-library/portrait/<biome>/<panel>.png`, for example `portrait/basement/walk_1.png`.
- Manifest: `art-source/biome-library/portrait/manifest.json`:
  ```json
  {"schemaVersion": 1, "library": "portrait-stages", "entries": [
    {"id": "basement_walk_1", "biome": "basement", "panel": "walk_1", "file": "basement/walk_1.png",
     "w": 1170, "h": 1560, "batch": "PS1", "floor_y": 1090, "plate": {"x": 420, "y": 180, "w": 330, "h": 90}},
    …]}
  ```
  The order is `basement` then `postal`, each `walk_1`–`walk_4`, `secret`, `ceo`. `floor_y` is the floor and wall row. `plate` is the blank sign plate's box on the walk panels and `null` on `secret` and `ceo`.
- Runtime: run `python3 -I tools/process-v05-art.py`. It writes `src/v04/art/v05/stages/portrait/<biome>-<panel>.webp` at 1170 × 1560 and at most 350 KB, and the `portraitStages` block of `artLibrary.json`. Do not write runtime files by hand: the processor removes files it does not make.
- Gate: `python3 -I art-source/biome-library/validate.py --portrait --batch PS1 --strict` must print `PASS: 12 portrait stages`. It checks:
  - the sizes and opacity;
  - `floor_y` and `plate`;
  - the runtime size and the 350 KB cap;
  - the walk seams: for each biome, every walk's right 24 px against every walk's left 24 px, mean absolute RGB difference at most 18.
- Contact sheet `art-source/biome-library/gallery/ps1.webp`: each biome's four walks side by side in two different orders with the joins marked, the secret and CEO rooms, and one panel at 390 × 585 with a hero and a monster on the floor.
- Open a PR from `codex/portrait-stages-ps1` with a ledger entry and a work log.

> Copy-paste prompt: "Make Dungeon Architect's portrait stages batch PS1 exactly as `art-source/biome-library/PORTRAIT.md`
> says: Basement and Postal, six panels each (`walk_1`–`walk_4`, `secret`, `ceo`), 1170 × 1560 opaque masters painted for a
> portrait phone room in the existing biome style, walks that tile in any order, blank sign plates, no text. Write the
> manifest with `floor_y` and `plate`, run the art processor, pass
> `validate.py --portrait --batch PS1 --strict`, build the contact sheet, and open a PR from `codex/portrait-stages-ps1`."

## PS2–PS5: the remaining rival premises (Tommy approved PS1, 2026-12-27)

The same spec, panels, sizes, manifest, processor step and validator as PS1, with **two changes from the PS1 review**:

1. **Keep the whole wall band continuous, not only the floor.** The upper wall band, the ceiling beam and any cornice must sit at **the same height on all four walk panels**, at both edges. Basement's beams stepped at the joins. Postal worked best: its walks share a **structural pillar or column at each edge**, and the join falls inside the pillar. Put one at the left and right edge of every walk panel, the same width and height on all four.
2. **The `ceo` panel gets a blank plate too**, on the back wall above the CEO, where the game hangs the CEO's department name. Its manifest `plate` is a box, as on the walks (PS1's CEO rooms have none). `secret` keeps `plate: null`.

| Batch | Biomes (in manifest order) | Files | Branch |
|---|---|---|---|
| PS2 | `sewer`, `crypt`, `vault` (rivals 2–4's first premises) | 18 | `codex/portrait-stages-ps2` |
| PS3 | `parking`, `legal`, `kitchen` | 18 | `codex/portrait-stages-ps3` |
| PS4 | `foundry`, `servers`, `tower`, `marketing` | 24 | `codex/portrait-stages-ps4` |
| PS5 | `callcentre`, `hr`, `executive` | 18 | `codex/portrait-stages-ps5` |

Each batch's entries are appended after the earlier batches in `portrait/manifest.json`, biome by biome, in the order `walk_1`–`walk_4`, `secret`, `ceo`. Match each biome's existing art in `art-source/biome-library/<biome>/`. The gate is `python3 -I art-source/biome-library/validate.py --portrait --batch PS<n> --strict`, which must print `PASS: <files> portrait stages`. It fails a CEO panel without a plate from PS2 on.

> Copy-paste prompt (replace N and the biomes): "Make Dungeon Architect's portrait stages batch PS<N> (<biomes>) exactly
> as `art-source/biome-library/PORTRAIT.md` says, including the PS2–PS5 changes: the wall band, ceiling beam and an edge
> pillar at the same height on all four walks, and a blank plate on the CEO room. Six panels per biome, 1170 × 1560
> opaque, matching each biome's existing art, no text. Append the manifest entries, run the art processor, pass
> `validate.py --portrait --batch PS<N> --strict`, build the contact sheet, and open a PR from
> `codex/portrait-stages-ps<N>`."
