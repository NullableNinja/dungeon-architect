# ChatGPT queue item: Town street v2, repainted (paste as-is)

**Status:** requested by Lane 1 (Redesign v2) for the lead, 2026-12-26. **Why:** Tommy picked the street as home, then
said of it: "I like the street, but right now it looks like shit". All four problems are real: the art looks cheap and
clip-art-like; the scene is empty and flat; the UI sits on top of it; and the vibe is too cartoonish for the adult
dark-corporate tone. Layout and lighting are being solved in code (`docs/proposals/redesign-v2/lane1/town-a1`, `-a2`,
`-a3`: layered parallax, fog, lamp pools, status on sign plates, one lit "next" building). **The art has to be
repainted.** This item replaces doc 59's street art. It keeps doc 59's paths, manifest, processor and validator
conventions, so the runtime only has to switch a table.

Read first: `docs/59_TOWN_ART.md` (the conventions this item extends), `docs/51_CREATIVE_DIRECTION.md` A1–A10,
`art-source/town-library/README.md`, `art-source/town-library/validate.py`, `tools/process-v05-art.py` `town()`, and
the three layout prototypes above (open them from disk, states `fresh` and `3h`).

---

## 1. Art direction

**One line:** a moody, adult, dusk street in Hell's business district, papercraft built like a mature illustrated
diorama, not like a sheet of stickers.

- **Papercraft, grown up.** Keep the house material: layered cut cardstock with real thickness, light from the upper left,
  restrained grain (A6, A7). But paint it like a museum diorama lit from inside: soft painted light and shadow on every
  layer, ambient occlusion where paper meets paper, depth between the layers.
- **No white sticker outlines.** No die-cut edge, no white rim, no outline stroke on any street piece. Edges are the
  paper's own colour, a shade darker where they turn away from the light.
- **Muted palette, painted light.** The base is basalt, soot, aubergine, umber, oxblood, tarnished brass and old bone.
  Saturated colour appears only as light: amber windows and lamps, the lava glow low on the horizon, one infernal
  accent per facade. No bright cartoon reds or candy colours, and no flat fills.
- **Adult, corporate, a little sinister.** The district is a financial quarter that happens to be in Hell: stone and
  brass office fronts, glass and iron, plaques, revolving doors, pneumatic tubes, gargoyles on cornices, chained
  ledgers. Satire lives in the details (a "now hiring" board with no words, a tidy queue rope outside the Tavern), never
  in exaggerated cartoon shapes.
- **Proportions:** real architecture, about 3–5 storeys, with storey heights consistent across the street. No squat
  toy houses and no needle towers.
- **Characters keep their approved style.** Monsters and heroes do not change; they stand in front of this street and
  should read clearly against it. The Town gets the darker, richer treatment.
- **No text or numerals in any image** (A8). Every sign plate, board and banner is blank; the game writes the words.

**Reference descriptions (words only, no game names):**
1. *A late-evening street in an old financial quarter, built from layered cut paper and photographed like a museum
   diorama: iron-bracket shop signs, gaslit windows, wet cobbles reflecting amber, a faint haze between the layers.*
2. *Victorian office and shop fronts at dusk with a gothic edge: brass revolving doors, stone cornices with small
   gargoyles, plum and soot-coloured stone, warm light spilling onto the pavement from doorways.*
3. *A corporate underworld drawn as premium adult board-game box art: restrained, moody, a lava glow on the horizon
   behind a skyline of towers and chimneys, nothing bouncy or cute, everything with weight and texture.*

## 2. One street, one camera

- **A shared canvas height for facades: 900 px** (2×), with the **ground line on the bottom edge**. Widths vary (below).
- **Eye level 300 px above the ground line** (a person on the pavement). Facades are straight-on front elevations; no
  side walls show. Any cornice, balcony or sign that projects is drawn as seen from that eye level, so two facades side
  by side share one horizon.
- **Storey heights:** ground floor 260 px, upper floors 180 px each. Doors are 190 px tall with a 30 px step and kerb at
  the bottom; every facade has the step, so it stands on the pavement.
- **Built-in hanging sign plate:** every department facade carries one blank sign plate on a wrought-iron bracket, left
  of the door at about 360–440 px above the ground line, about 150 × 64 px. Record its box in the manifest (`sign`,
  §4) so the game writes the name and status on it.
- **Lit and unlit:** the `base` layer has unlit windows and a shut door; the `lit` layer is the same facade with warm
  windows (some with a silhouette: a goblin at the bar, an imp at a ledger), the door ajar with light spilling onto the
  step. It is a full replacement with the same alpha silhouette, as in doc 59 (the processor keeps only the changed
  pixels).
- **No baked ground shadow** (the game adds one) and no sky behind the facade (transparent above the roofline).

## 3. Asset list, batches and sizes

All sizes are 2× and exact. Batches run **S1 → S2 → S3** back to back, one PR each: `codex/town-s1`, `codex/town-s2`,
`codex/town-s3`. File stems follow doc 59: `<id>-base`, `<id>-lit`, `<id>-<part>-<n>`.

### S1: what a new player sees (the first screen and the backdrop)

| id | Piece | Size (px, 2×) | Layers |
|---|---|---|---|
| `elevator` | **Dungeons**: a brass-and-basalt lift house, a cage door, a floor dial over it, steps down into the glow | 300 × 900 | base, lit, `dial` ×3 |
| `tavern` | **Tavern**: a three-storey public house, heavy timber and soot brick, bay windows, a hanging lantern, a queue rope | 420 × 900 | base, lit, `smoke` ×3 |
| `headoffice` | **Head Office**: the tallest front on the street, stone columns, a clock in the pediment, a revolving door | 440 × 900 | base, lit, `flag` ×2 |
| `lot` | An empty plot behind an iron fence with a blank hoarding (for places not open yet) | 320 × 900 | base |
| `sky` | Sky, **tileable with no seam**: deep dusk, low cloud bands lit from below, the volcano and its lava glow low on the horizon | 2048 × 1456 | base (opaque), `lava` ×3 |
| `skyline-far` | Far skyline, tileable: towers, spires, chimneys venting faint embers, a few lit windows; a flat silhouette with soft haze | 2048 × 600 | base |
| `skyline-mid` | Mid skyline, tileable: rooftops, water towers, a crane, an empty billboard frame, more detail and contrast than far | 2048 × 520 | base |
| `skyline-near` | Near backdrop, tileable: the backs and side walls of buildings across the street, dark, with a few warm windows | 2048 × 420 | base |
| `road` | Pavement and road, tileable **with no visible seam or repeat near it**: kerb, cobbles slightly wet, a gutter grate, worn paving | 2048 × 360 | base |
| `lamp` | Street lamp, iron, three-armed, about 2.6 storeys tall | 120 × 520 | base, lit |
| `fog` | Low fog overlay, tileable, soft painted wisps on transparent | 2048 × 360 | base (alpha) |
| `embers` | Drifting embers overlay, sparse, on transparent | 512 × 512 | `drift` ×3 |

### S2: the working street

| id | Piece | Size | Layers |
|---|---|---|---|
| `forge` | **Forge**: a brick workshop, an open hearth glowing through a grille, a chimney | 400 × 900 | base, lit, `sparks` ×3, `smoke` ×3 |
| `treasury` | **Treasury**: a bank front with a vault door behind brass bars, an awning | 380 × 900 | base, lit, `awning` ×2 |
| `mergers` | **HR**: a narrow office with a frosted door, filing visible through the glass, an in-tray slot | 320 × 900 | base, lit, `stamp` ×2 |
| `memo` | **Memo from the Board** (replaces Notice Board and Archive): a post office front with a brass mail slot, pneumatic tubes, a pin-board in the window | 340 × 900 | base, lit, `notes` ×3 |
| `tempagency` | **Temp Agency**: a kiosk front with a queue of cardboard stand-ins | 280 × 900 | base, lit, `temp` ×3 |

### S3: uptown

| id | Piece | Size | Layers |
|---|---|---|---|
| `boardroom` | **Boardroom**: a glass-and-iron tower front, the boardroom lit on the top floor | 380 × 900 | base, lit, `envelope` ×2 |
| `training` | **Careers**: a lecture-hall front, tall windows, a blank board inside | 360 × 900 | base, lit |
| `shareholders` | **Buyout** (Shareholder Relations): columns, a pediment, portrait frames in the windows | 420 × 900 | base, lit, `frames` ×3 |
| `branches` | **Branch Offices**: a row of identical small office fronts in perspective-free elevation | 380 × 900 | base, lit |
| `clinic` | **Occupational Health**: a clinic front, a green-glass lamp, steam from a vent | 340 × 900 | base, lit, `steam` ×3 |
| `bench` | Iron bench | 220 × 130 | base |
| `mailbox` | Pillar box, oxblood and brass | 120 × 220 | base |
| `gargoyle` | Gargoyle on a short plinth (pavement prop) | 160 × 220 | base |
| `crates` | Stacked crates with a chained ledger | 180 × 150 | base |
| `cart` | A parked delivery handcart | 260 × 180 | base |
| `bunting` | Office pennants on a wire, muted, tileable | 512 × 96 | base |

## 4. Files, manifest and validator

- **Runtime:** `src/v04/art/v05/town/<stem>.webp`, lossless WebP with alpha (the `sky` opaque). These replace doc 59's
  files for the same ids; new ids (`skyline-*`, `fog`, `embers`, `memo`, `mailbox`, `gargoyle`, `crates`, `cart`) are
  new files. Do not delete doc 59 files the runtime still uses until the lead switches the table.
- **Masters:** layered PNGs in `art-source/town-library/<id>/<stem>.png` (exact runtime size, editable layers kept).
- **Manifest:** `art-source/town-library/manifest.json`, schema version 2, one entry per runtime file:
  `{ "file", "id", "layer", "part", "frame", "w", "h", "batch", "edge": false, "sign": {"x","y","w","h"} | null }`.
  `edge: false` tells the pipeline not to bake the white die-cut edge (§5). `sign` is the blank plate's box on department
  facades (base entries), null elsewhere.
- **Validator:** extend `art-source/town-library/validate.py` with batches `S1`, `S2`, `S3` and the sizes above, keeping
  T1–T3. For S batches it also checks:
  - every facade is **900 px tall**, its bottom row has content (ground line), and its bottom 30 px is the step and kerb;
  - **no white rim:** no run of near-white pixels (L > 92) along the alpha edge;
  - the `sign` box lies inside the canvas, between 300 and 520 px above the ground line, and is blank (low variance);
  - the tileable strips wrap: left and right 4 px columns within ΔE 3, **and** no visible seam in a 512 px crop centred
    on the wrap (the old sky strip smeared about 150 px at each seam);
  - lit and base share the alpha silhouette; every frame of a part has the same size.
  It prints `PASS: <n> files` or each failure. Run `python3 -I art-source/town-library/validate.py --batch S1`.

## 5. Engineering notes (for the lead, not ChatGPT)

- `tools/process-v05-art.py` `town()` marks every non-strip base `baked` and `tools/bake-paper-outline.py` then adds the
  9 px white die-cut edge. That is the sticker look. **Skip the bake for manifest entries with `edge: false`** and keep
  the soft under-building shadow in the runtime only.
- Add the new ids to `TOWN_STRIPS` (`skyline-far`, `skyline-mid`, `skyline-near`, `fog`) and carry `sign` boxes into
  `artLibrary.json` so the street writes the name and status on the painted plate.
- Map `memo` to Memo from the Board (it replaces `noticeboard` and `archive` on the street).

## 6. Acceptance

1. The validator prints `PASS:` for the batch.
2. **A contact sheet per batch**, `art-source/town-library/gallery/s<N>-street.webp`, showing:
   - the batch's facades side by side on the `road` with the three skyline layers, the sky, the lamps and fog behind
     them, at display size (half the 2× sizes), **unlit and lit** (two rows);
   - one **390 × 844 phone crop** of the street at dusk, with a monster and a hero standing on the pavement, so the
     character contrast can be judged;
   - each facade on cream and on basalt (as doc 59 §2);
   - for each tileable strip, a 3-tile wrap test with the seams marked.
3. The facades read as one street: same eye level, storey heights, step height and light direction.
4. Nothing reads as a sticker: no white rims, no outline strokes, no flat fills.
5. A ledger entry and a work log per PR (AGENTS.md); the PR links the contact sheet.

## 7. Copy-paste prompt (one session per batch)

> You are repainting the Town street for Dungeon Architect, a mobile idle game about running a dungeon as a
> corporation in Hell. Read `docs/proposals/redesign-v2/lane1/TOWN_ART_REQUEST.md` (this item: art direction, one
> camera, the asset table, files and acceptance), then `docs/59_TOWN_ART.md`, `docs/51_CREATIVE_DIRECTION.md` A1–A10
> and `art-source/town-library/README.md`. Open `docs/proposals/redesign-v2/lane1/town-a2/index.html` from disk to see
> the layout and lighting the art goes into. Make batch **S1** exactly: the ids, sizes, layers and frames in §3, one
> shared camera (§2), no white die-cut edge, no text, a blank sign plate on every department facade with its box in the
> manifest. Write masters to `art-source/town-library/<id>/`, runtime files to `src/v04/art/v05/town/`, the v2 manifest
> and the validator checks (§4), and run the validator until it prints `PASS:`. Build the contact sheet (§6) and open a
> PR from `codex/town-s1` with a ledger entry and a work log (AGENTS.md). Then start S2 the same way, then S3.
