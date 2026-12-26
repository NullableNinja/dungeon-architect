# ChatGPT queue item: Town street v2, repainted (paste as-is)

**Status:** requested by Lane 1 (Redesign v2) for the lead, 2026-12-26. **Why:** Tommy picked the street as home, then
said of it: "I like the street, but right now it looks like shit". All four problems are real: the art looks cheap and
clip-art-like; the scene is empty and flat; the UI sits on top of it; and the vibe is too cartoonish for the adult
dark-corporate tone. Layout and lighting are being solved in code (`docs/proposals/redesign-v2/lane1/town-a1`, `-a2`,
<<<<<<< HEAD
`-a3`: layered parallax, fog, lamp pools, status on sign plates, one lit "next" building). **The art has to be
repainted.** This item replaces doc 59's street art. It keeps doc 59's paths, manifest, processor and validator
conventions, so the runtime only has to switch a table.

Read first: `docs/59_TOWN_ART.md` (the conventions this item extends), `docs/51_CREATIVE_DIRECTION.md` A1–A10,
`art-source/town-library/README.md`, `art-source/town-library/validate.py`, `tools/process-v05-art.py` `town()`, and
the three layout prototypes above (open them from disk, states `fresh` and `3h`).

---

=======
`-a3`, and now **`town-a4`**, one place per screen). **The art has to be repainted.** This item replaces doc 59's street art.

**Primary style reference (updated 2026-12-26): Tommy's mock,
`docs/proposals/redesign-v2/lane1/reference/tommy-chatgpt-street-mock.webp`.** It is the target for look and layout.
Where this document and the mock disagree, the mock wins. Its layout is built in
`docs/proposals/redesign-v2/lane1/town-a4/index.html`: one place per screen, centred, neighbours peeking in at the
edges, arrows, a Directory and a place card under the street. So **each facade is now a full painted scene framed for a
one-per-screen view** (§2), on a camera shared by every facade so that the neighbours at the edges line up. It keeps doc 59's paths, manifest, processor and validator
conventions, so the runtime only has to switch a table.

Read first: `docs/59_TOWN_ART.md` (the conventions this item extends), `docs/51_CREATIVE_DIRECTION.md` A1–A10,
`art-source/town-library/README.md`, `art-source/town-library/validate.py`, `tools/process-v05-art.py` `town()`, and
the mock, and `town-a4` (open it from disk, states `fresh`, `3h`, `20h` and `ready`; it uses today's art, edge-free).

---

>>>>>>> origin/claude/redesign-v2-lane1
## 1. Art direction

**One line:** a moody, adult, dusk street in Hell's business district, papercraft built like a mature illustrated
diorama, not like a sheet of stickers.

<<<<<<< HEAD
=======
**What to take from the mock** (match it):
- **Painted facades, finished like scenes:** rich painted light on every surface, terracotta tile roofs, timber, stone,
  brass trims and studs, deep window reveals, chunky sills, a heavy door with a ring.
- **Lit windows with life inside:** warm amber glass, silhouettes behind it (drinkers at the bar, a clerk at a ledger), a
  prop on the sill (a mug). In the `lit` layer, and only there.
- **An emblem, not a word:** a painted hanging banner or shield with a pictorial emblem (the Tavern's goblet). No text.
- **No white edges anywhere.**
- **A layered dusk skyline behind:** two or three depths of rooftops, towers and spires against a blue-violet sky warming
  to rose at the horizon, many small lit windows, **chimney smoke** rising.
- **Bunting across the street**, sagging between the buildings above roof height, muted pennants.
- **A lit iron lamp** at the front between places, glowing, throwing a pool.
- **Wet cobbles and a kerb**, warm light pools and soft reflections under the windows and the lamp.

>>>>>>> origin/claude/redesign-v2-lane1
- **Papercraft, grown up.** Keep the house material: layered cut cardstock with real thickness, light from the upper left,
  restrained grain (A6, A7). But paint it like a museum diorama lit from inside: soft painted light and shadow on every
  layer, ambient occlusion where paper meets paper, depth between the layers.
- **No white sticker outlines.** No die-cut edge, no white rim, no outline stroke on any street piece. Edges are the
  paper's own colour, a shade darker where they turn away from the light.
<<<<<<< HEAD
- **Muted palette, painted light.** The base is basalt, soot, aubergine, umber, oxblood, tarnished brass and old bone.
  Saturated colour appears only as light: amber windows and lamps, the lava glow low on the horizon, one infernal
  accent per facade. No bright cartoon reds or candy colours, and no flat fills.
=======
- **Rich but painted, never flat.** The base is basalt, soot, aubergine, umber, oxblood and terracotta, tarnished brass
  and old bone, as in the mock. The brightest colour is light: amber windows and lamps, and the rose and lava glow low
  on the horizon. No candy colours and no flat fills.
>>>>>>> origin/claude/redesign-v2-lane1
- **Adult, corporate, a little sinister.** The district is a financial quarter that happens to be in Hell: stone and
  brass office fronts, glass and iron, plaques, revolving doors, pneumatic tubes, gargoyles on cornices, chained
  ledgers. Satire lives in the details (a "now hiring" board with no words, a tidy queue rope outside the Tavern), never
  in exaggerated cartoon shapes.
- **Proportions:** real architecture, about 3–5 storeys, with storey heights consistent across the street. No squat
  toy houses and no needle towers.
- **Characters keep their approved style.** Monsters and heroes do not change; they stand in front of this street and
  should read clearly against it. The Town gets the darker, richer treatment.
<<<<<<< HEAD
- **No text or numerals in any image** (A8). Every sign plate, board and banner is blank; the game writes the words.
=======
- **No text or numerals in any image** (A8). Boards and banners carry no words; emblems are pictures. The game writes the words on the place card.
>>>>>>> origin/claude/redesign-v2-lane1

**Reference descriptions (words only, no game names):**
1. *A late-evening street in an old financial quarter, built from layered cut paper and photographed like a museum
   diorama: iron-bracket shop signs, gaslit windows, wet cobbles reflecting amber, a faint haze between the layers.*
2. *Victorian office and shop fronts at dusk with a gothic edge: brass revolving doors, stone cornices with small
   gargoyles, plum and soot-coloured stone, warm light spilling onto the pavement from doorways.*
3. *A corporate underworld drawn as premium adult board-game box art: restrained, moody, a lava glow on the horizon
   behind a skyline of towers and chimneys, nothing bouncy or cute, everything with weight and texture.*

<<<<<<< HEAD
## 2. One street, one camera

- **A shared canvas height for facades: 900 px** (2×), with the **ground line on the bottom edge**. Widths vary (below).
=======
## 2. One street, one camera, one place per screen

- **Framing (new, from the mock):** the phone shows one facade centred at about **78% of the screen width** (about
  300 of 390 px), with about 45 px of each neighbour showing at the edges. The scene above the place card is about
  515 px tall at 390 × 844; the facade fills about 60% of it. So a facade is **a full painted scene piece**: the building
  with its step, its own props (barrels, a sandwich board with no words, a flower box, a queue rope) and its emblem, on
  a transparent background. There is no sky behind it, because the skyline layers show there and the neighbours have to
  line up.
- **A shared canvas height for facades: 900 px** (2×), with the **ground line on the bottom edge**. **Widths are now 560–
  720 px** (below), so a facade is about as wide as it is tall, as in the mock. Use the whole height: the roofline sits
  within the top 120 px, and only chimney smoke goes above it. No empty headroom; the old art wasted up to 40% of the
  canvas.
>>>>>>> origin/claude/redesign-v2-lane1
- **Eye level 300 px above the ground line** (a person on the pavement). Facades are straight-on front elevations; no
  side walls show. Any cornice, balcony or sign that projects is drawn as seen from that eye level, so two facades side
  by side share one horizon.
- **Storey heights:** ground floor 260 px, upper floors 180 px each. Doors are 190 px tall with a 30 px step and kerb at
  the bottom; every facade has the step, so it stands on the pavement.
<<<<<<< HEAD
- **Built-in hanging sign plate:** every department facade carries one blank sign plate on a wrought-iron bracket, left
  of the door at about 360–440 px above the ground line, about 150 × 64 px. Record its box in the manifest (`sign`,
  §4) so the game writes the name and status on it.
- **Lit and unlit:** the `base` layer has unlit windows and a shut door; the `lit` layer is the same facade with warm
  windows (some with a silhouette: a goblin at the bar, an imp at a ledger), the door ajar with light spilling onto the
  step. It is a full replacement with the same alpha silhouette, as in doc 59 (the processor keeps only the changed
=======
- **An emblem, not a sign plate:** in the one-per-screen layout the name and status live on the place card under the
  street, so facades need no blank plate. Each department carries one painted emblem banner or shield (pictorial, no
  text), about 90 × 130 px, at or above the first floor. Record its box in the manifest (`emblem`, §4).
- **Lit and unlit:** the `base` layer has unlit windows and a shut door; the `lit` layer is the same facade with warm
  windows, as in the mock: **silhouettes behind the glass** (a goblin at the bar, an imp at a ledger), a prop on the
  sill, the door ajar with light spilling onto the step. It is a full replacement with the same alpha silhouette, as in doc 59 (the processor keeps only the changed
>>>>>>> origin/claude/redesign-v2-lane1
  pixels).
- **No baked ground shadow** (the game adds one) and no sky behind the facade (transparent above the roofline).

## 3. Asset list, batches and sizes

All sizes are 2× and exact. Batches run **S1 → S2 → S3** back to back, one PR each: `codex/town-s1`, `codex/town-s2`,
`codex/town-s3`. File stems follow doc 59: `<id>-base`, `<id>-lit`, `<id>-<part>-<n>`.

### S1: what a new player sees (the first screen and the backdrop)

| id | Piece | Size (px, 2×) | Layers |
|---|---|---|---|
<<<<<<< HEAD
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
=======
| `elevator` | **Dungeons**: a brass-and-basalt lift house, a cage door, a floor dial over it, steps down into the glow | 560 × 900 | base, lit, `dial` ×3 |
| `tavern` | **Tavern**: a three-storey public house, heavy timber and soot brick, bay windows, a hanging lantern, a queue rope | 680 × 900 | base, lit, `smoke` ×3 |
| `headoffice` | **Head Office**: the tallest front on the street, stone columns, a clock in the pediment, a revolving door | 640 × 900 | base, lit, `flag` ×2 |
| `lot` | An empty plot behind an iron fence with a blank hoarding (for places not open yet) | 600 × 900 | base |
| `sky` | Sky, **tileable with no seam**: deep dusk, low cloud bands lit from below, the volcano and its lava glow low on the horizon | 2048 × 1456 | base (opaque), `lava` ×3 |
| `skyline-far` | Far skyline, tileable: towers, spires, chimneys, many tiny lit windows; blue-violet with soft haze (the mock's top band) | 2048 × 600 | base |
| `skyline-mid` | Mid skyline, tileable: gabled rooftops, a clock tower, chimneys, more lit windows, more detail and contrast than far | 2048 × 520 | base |
| `skyline-near` | Near backdrop, tileable: the backs and side walls of buildings across the street, dark, with warm windows | 2048 × 420 | base |
| `chimney-smoke` | A rising smoke plume on transparent, to place on skyline chimneys | 160 × 400 | `rise` ×3 |
| `road` | Pavement, kerb and road, tileable **with no visible seam or repeat near it**: paving, a stone kerb, **wet** cobbles with soft highlights (the game adds the warm pools and reflections) | 2048 × 360 | base |
| `lamp` | Street lamp, iron, one lantern head (the mock's lamp), about 2.4 storeys tall | 120 × 560 | base, lit |
>>>>>>> origin/claude/redesign-v2-lane1
| `fog` | Low fog overlay, tileable, soft painted wisps on transparent | 2048 × 360 | base (alpha) |
| `embers` | Drifting embers overlay, sparse, on transparent | 512 × 512 | `drift` ×3 |

### S2: the working street

| id | Piece | Size | Layers |
|---|---|---|---|
<<<<<<< HEAD
| `forge` | **Forge**: a brick workshop, an open hearth glowing through a grille, a chimney | 400 × 900 | base, lit, `sparks` ×3, `smoke` ×3 |
| `treasury` | **Treasury**: a bank front with a vault door behind brass bars, an awning | 380 × 900 | base, lit, `awning` ×2 |
| `mergers` | **HR**: a narrow office with a frosted door, filing visible through the glass, an in-tray slot | 320 × 900 | base, lit, `stamp` ×2 |
| `memo` | **Memo from the Board** (replaces Notice Board and Archive): a post office front with a brass mail slot, pneumatic tubes, a pin-board in the window | 340 × 900 | base, lit, `notes` ×3 |
| `tempagency` | **Temp Agency**: a kiosk front with a queue of cardboard stand-ins | 280 × 900 | base, lit, `temp` ×3 |
=======
| `forge` | **Forge**: a brick workshop, an open hearth glowing through a grille, a chimney | 680 × 900 | base, lit, `sparks` ×3, `smoke` ×3 |
| `treasury` | **Treasury**: a bank front with a vault door behind brass bars, an awning | 660 × 900 | base, lit, `awning` ×2 |
| `mergers` | **HR**: a narrow office with a frosted door, filing visible through the glass, an in-tray slot | 600 × 900 | base, lit, `stamp` ×2 |
| `memo` | **Memo from the Board** (replaces Notice Board and Archive): a post office front with a brass mail slot, pneumatic tubes, a pin-board in the window | 600 × 900 | base, lit, `notes` ×3 |
| `tempagency` | **Temp Agency**: a kiosk front with a queue of cardboard stand-ins | 560 × 900 | base, lit, `temp` ×3 |
>>>>>>> origin/claude/redesign-v2-lane1

### S3: uptown

| id | Piece | Size | Layers |
|---|---|---|---|
<<<<<<< HEAD
| `boardroom` | **Boardroom**: a glass-and-iron tower front, the boardroom lit on the top floor | 380 × 900 | base, lit, `envelope` ×2 |
| `training` | **Careers**: a lecture-hall front, tall windows, a blank board inside | 360 × 900 | base, lit |
| `shareholders` | **Buyout** (Shareholder Relations): columns, a pediment, portrait frames in the windows | 420 × 900 | base, lit, `frames` ×3 |
| `branches` | **Branch Offices**: a row of identical small office fronts in perspective-free elevation | 380 × 900 | base, lit |
| `clinic` | **Occupational Health**: a clinic front, a green-glass lamp, steam from a vent | 340 × 900 | base, lit, `steam` ×3 |
=======
| `boardroom` | **Boardroom**: a glass-and-iron tower front, the boardroom lit on the top floor | 620 × 900 | base, lit, `envelope` ×2 |
| `training` | **Careers**: a lecture-hall front, tall windows, a blank board inside | 640 × 900 | base, lit |
| `shareholders` | **Buyout** (Shareholder Relations): columns, a pediment, portrait frames in the windows | 720 × 900 | base, lit, `frames` ×3 |
| `branches` | **Branch Offices**: a row of identical small office fronts in perspective-free elevation | 680 × 900 | base, lit |
| `clinic` | **Occupational Health**: a clinic front, a green-glass lamp, steam from a vent | 620 × 900 | base, lit, `steam` ×3 |
>>>>>>> origin/claude/redesign-v2-lane1
| `bench` | Iron bench | 220 × 130 | base |
| `mailbox` | Pillar box, oxblood and brass | 120 × 220 | base |
| `gargoyle` | Gargoyle on a short plinth (pavement prop) | 160 × 220 | base |
| `crates` | Stacked crates with a chained ledger | 180 × 150 | base |
| `cart` | A parked delivery handcart | 260 × 180 | base |
<<<<<<< HEAD
| `bunting` | Office pennants on a wire, muted, tileable | 512 × 96 | base |
=======
| `bunting` | Pennants on a sagging wire, muted oxblood, bone and teal, tileable (one sag per tile, as in the mock) | 1024 × 160 | base |
>>>>>>> origin/claude/redesign-v2-lane1

## 4. Files, manifest and validator

- **Runtime:** `src/v04/art/v05/town/<stem>.webp`, lossless WebP with alpha (the `sky` opaque). These replace doc 59's
  files for the same ids; new ids (`skyline-*`, `fog`, `embers`, `memo`, `mailbox`, `gargoyle`, `crates`, `cart`) are
  new files. Do not delete doc 59 files the runtime still uses until the lead switches the table.
- **Masters:** layered PNGs in `art-source/town-library/<id>/<stem>.png` (exact runtime size, editable layers kept).
- **Manifest:** `art-source/town-library/manifest.json`, schema version 2, one entry per runtime file:
<<<<<<< HEAD
  `{ "file", "id", "layer", "part", "frame", "w", "h", "batch", "edge": false, "sign": {"x","y","w","h"} | null }`.
  `edge: false` tells the pipeline not to bake the white die-cut edge (§5). `sign` is the blank plate's box on department
  facades (base entries), null elsewhere.
- **Validator:** extend `art-source/town-library/validate.py` with batches `S1`, `S2`, `S3` and the sizes above, keeping
  T1–T3. For S batches it also checks:
  - every facade is **900 px tall**, its bottom row has content (ground line), and its bottom 30 px is the step and kerb;
  - **no white rim:** no run of near-white pixels (L > 92) along the alpha edge;
  - the `sign` box lies inside the canvas, between 300 and 520 px above the ground line, and is blank (low variance);
=======
  `{ "file", "id", "layer", "part", "frame", "w", "h", "batch", "edge": false, "emblem": {"x","y","w","h"} | null, "door": {"x","y","w","h"} | null }`.
  `edge: false` tells the pipeline not to bake the white die-cut edge (§5). `emblem` is the painted emblem's box and
  `door` the doorway's box on department facades (base entries; the game puts the light pool under the door), null
  elsewhere.
- **Validator:** extend `art-source/town-library/validate.py` with batches `S1`, `S2`, `S3` and the sizes above, keeping
  T1–T3. For S batches it also checks:
  - every facade is **900 px tall** and 560–720 px wide, its bottom row has content (ground line), its bottom 30 px is the
    step and kerb, and **content reaches the top 120 px** (no empty headroom);
  - **no white rim:** no run of near-white pixels (L > 92) along the alpha edge;
  - the `emblem` and `door` boxes lie inside the canvas; the door's bottom is within 40 px of the ground line;
>>>>>>> origin/claude/redesign-v2-lane1
  - the tileable strips wrap: left and right 4 px columns within ΔE 3, **and** no visible seam in a 512 px crop centred
    on the wrap (the old sky strip smeared about 150 px at each seam);
  - lit and base share the alpha silhouette; every frame of a part has the same size.
  It prints `PASS: <n> files` or each failure. Run `python3 -I art-source/town-library/validate.py --batch S1`.

## 5. Engineering notes (for the lead, not ChatGPT)

- `tools/process-v05-art.py` `town()` marks every non-strip base `baked` and `tools/bake-paper-outline.py` then adds the
  9 px white die-cut edge. That is the sticker look. **Skip the bake for manifest entries with `edge: false`** and keep
  the soft under-building shadow in the runtime only.
<<<<<<< HEAD
- Add the new ids to `TOWN_STRIPS` (`skyline-far`, `skyline-mid`, `skyline-near`, `fog`) and carry `sign` boxes into
  `artLibrary.json` so the street writes the name and status on the painted plate.
=======
- Add the new ids to `TOWN_STRIPS` (`skyline-far`, `skyline-mid`, `skyline-near`, `fog`) and carry the `emblem` and
  `door` boxes into `artLibrary.json`.
- The runtime layout is `town-a4`: a scroll-snap strip, one slot per place at 78% of the width, the facade sized by
  height, a lamp between slots, arrows that step one slot, and the place card and Directory in the DOM. The reflections
  and warm pools on the cobbles are CSS. Until S1 lands, the prototype uses the un-baked masters of today's art.
>>>>>>> origin/claude/redesign-v2-lane1
- Map `memo` to Memo from the Board (it replaces `noticeboard` and `archive` on the street).

## 6. Acceptance

1. The validator prints `PASS:` for the batch.
2. **A contact sheet per batch**, `art-source/town-library/gallery/s<N>-street.webp`, showing:
   - the batch's facades side by side on the `road` with the three skyline layers, the sky, the lamps and fog behind
     them, at display size (half the 2× sizes), **unlit and lit** (two rows);
<<<<<<< HEAD
   - one **390 × 844 phone crop** of the street at dusk, with a monster and a hero standing on the pavement, so the
     character contrast can be judged;
   - each facade on cream and on basalt (as doc 59 §2);
   - for each tileable strip, a 3-tile wrap test with the seams marked.
3. The facades read as one street: same eye level, storey heights, step height and light direction.
=======
   - **the mock match:** a **390 × 844 phone crop in the `town-a4` layout** (the Tavern centred, Dungeons and Head
     Office peeking in at the edges, with the skyline, bunting, lamp and cobbles), **side by side with Tommy's mock** at the
     same size. A second crop adds a monster and a hero on the pavement, so the character contrast can be judged;
   - each facade on cream and on basalt (as doc 59 §2);
   - for each tileable strip, a 3-tile wrap test with the seams marked.
3. The facades read as one street: same eye level, storey heights, step height and light direction. **Each facade
   holds the screen on its own**, as the Tavern does in the mock, and the neighbours at the edges line up with it.
>>>>>>> origin/claude/redesign-v2-lane1
4. Nothing reads as a sticker: no white rims, no outline strokes, no flat fills.
5. A ledger entry and a work log per PR (AGENTS.md); the PR links the contact sheet.

## 7. Copy-paste prompt (one session per batch)

> You are repainting the Town street for Dungeon Architect, a mobile idle game about running a dungeon as a
> corporation in Hell. Read `docs/proposals/redesign-v2/lane1/TOWN_ART_REQUEST.md` (this item: art direction, one
> camera, the asset table, files and acceptance), then `docs/59_TOWN_ART.md`, `docs/51_CREATIVE_DIRECTION.md` A1–A10
<<<<<<< HEAD
> and `art-source/town-library/README.md`. Open `docs/proposals/redesign-v2/lane1/town-a2/index.html` from disk to see
> the layout and lighting the art goes into. Make batch **S1** exactly: the ids, sizes, layers and frames in §3, one
> shared camera (§2), no white die-cut edge, no text, a blank sign plate on every department facade with its box in the
> manifest. Write masters to `art-source/town-library/<id>/`, runtime files to `src/v04/art/v05/town/`, the v2 manifest
> and the validator checks (§4), and run the validator until it prints `PASS:`. Build the contact sheet (§6) and open a
> PR from `codex/town-s1` with a ledger entry and a work log (AGENTS.md). Then start S2 the same way, then S3.
=======
> and `art-source/town-library/README.md`. **Look at the primary style reference first:
> `docs/proposals/redesign-v2/lane1/reference/tommy-chatgpt-street-mock.webp`. Match its look; where this item and the
> mock disagree, the mock wins.** Open `docs/proposals/redesign-v2/lane1/town-a4/index.html` from disk to see the
> one-place-per-screen layout the art goes into. Make batch **S1** exactly: the ids, sizes, layers and frames in §3, one
> shared camera framed for one place per screen (§2), each facade a full painted scene piece on transparent, no white
> die-cut edge, no text, a painted emblem and the door box in the manifest. Write masters to
> `art-source/town-library/<id>/`, runtime files to `src/v04/art/v05/town/`, the v2 manifest and the validator checks
> (§4), and run the validator until it prints `PASS:`. Build the contact sheet (§6), including the side-by-side with the
> mock, and open a PR from `codex/town-s1` with a ledger entry and a work log (AGENTS.md). Then start S2 the same way, then S3.
>>>>>>> origin/claude/redesign-v2-lane1
