# 56 — Battle scenes: four places per fight type, per dungeon (queue item 14)

**For ChatGPT / Codex.** Owner: Claude (Creative Director sub-agent), 2026-12-25. House format of
[doc 39](39_V09_THEME_ART_REQUEST.md), [doc 48](48_V1_ART_REQUEST.md) and [doc 53 §8](53_BOARD_REDESIGN.md). Binding look:
[doc 51](51_CREATIVE_DIRECTION.md) (charter). Deliver one batch per biome, **back to back** (start the next as soon as
the previous PR is open), each on its own branch, following AGENTS.md (ledger entry, work log, validator `PASS:`). Stay
inside `art-source/biome-library/stages/**` plus `PROJECT_LEDGER.md` and your work log. Do not touch `src/**`.

**Why.** Tommy: *"For the auto battles, I'd LOVE to see 3-5 different scenes PER tile type, PER dungeon, that way I (as
the player) can really enjoy some diversity."* Today each biome has one backdrop per fight type, so every minion-room
fight in a dungeon happens in the same room. This request makes it **four places per fight type per biome**: 8 biomes ×
4 fight types × 4 variants = **128 scenes**.

## What exists, and what is kept

Fight types (`StageKind` in `src/v04/engine/artLibrary.ts`): `battle` (minion rooms and ambushes), `boss_mini`
(Supervisor on Duty), `boss_mid` (Management Escalation), `boss_final` (the Dungeon Heart). Biomes: the six HQ themes
(`basement`, `crypt`, `vault`, `sewer`, `foundry`, `tower`, cycled by `themeFor` in `src/v04/engine/data05.ts`) and the
two Divisions (`postal`, `kitchen`).

The 29 biome-library stages (`art-source/biome-library/<biome>/<kind>.webp`, 1536×1024, processed to
`src/v04/art/v05/stages/<biome>-<kind>.webp` at 960×640) plus the v0.4 battle backdrops for Crypt and Vault
(`art-source/v04/backgrounds/battle_<biome>.webp`) were checked against the charter (contact sheet:
`docs/style/character-audit/10-stages.webp`) and measured for an open floor (see the validator):
- **Kept as variant 1 (31 scenes):** all 29 stages and the Crypt and Vault v0.4 battle backdrops. Same hand, papercraft,
  warm, a clean floor band (edge density 0.002–0.043 in the floor band).
- **Replaced (1):** the Basement v0.4 battle backdrop fails the open-floor check (0.053: puddles and a cone on the floor).
  Basement `battle` v1 is new.
- **What variant 1 teaches the new variants:** the HQ boss scenes all use one composition (a symmetric wall with a
  central door or heart, banners and lamps either side), and few of them show the office. Variants 2–4 must change the
  **place, the camera and the props**, not just the colours.

**New work: 97 scenes** (Basement 13, every other biome 12).

## Standing rules

- **No text, letters or numerals** in any image: notice boards hold blank papers, clocks have no numerals, signs are
  blank.
- **Papercraft**: layered cardstock and paper with visible cut edges, restrained grain, soft paper light from the upper
  left. Warm, cozy, a little spooky; never grim. Faceted paper planes are allowed in backdrops (doc 51 A7), never glossy,
  photographic, pixel art or 3D-rendered.
- **Scrapbook palette** anchors: cream `#F8F1E3`, ink navy `#23304B`, ember `#D8401C`, teal `#23968B`, mustard
  `#EAAA25`, plum `#7B4799`, basalt `#3A2F2C`, lava `#FF8A2A`, kraft `#C89B6A`, manila `#E9CF8F`, plus the biome accent
  (table below).
- **Infernal office**: every scene shows at least **two office props** (a filing cabinet, an in-tray, a desk lamp, a notice
  board with blank papers, a water cooler, a clock with no numerals, a punch clock, a coffee mug, a potted plant, a rubber
  stamp rack, a swivel chair) worked into the biome, and at least one infernal cue (ember glow, a horned seal, a lava
  crack, a candle). The joke is the office in the dungeon.
- **Composition (every scene):**
  - **Backdrop only**: no characters, no monsters, no heroes, no creatures of any kind.
  - **The wall** fills the top of the frame, the **floor band** the bottom: the floor starts at a clear horizon line at
    y = 570–690 of 1024 and runs to the bottom edge.
  - **The floor band is open**: plain floor with low-relief texture only. Nothing stands or lies in the middle 80% of
    its width. Props may stand on the floor only at the far left and right 10%, or against the wall above the horizon.
  - The focal point sits in the middle third of the wall, above the horizon, so it reads between the two lines of units.
  - **Camera, per variant**: v2 straight-on to a different wall from v1; v3 three-quarter view, the back wall receding to
    the left or the right; v4 a deep view, down a hall or through an arch, with the far end lit. The floor band stays a
    horizontal band in all three.
- **Grandeur ladder** (read in every biome): `battle` is a working room, low ceiling, one light source, clutter at the
  edges. `boss_mini` is a supervisor's office: one big desk, counter or kiosk as the focal point, warmer light.
  `boss_mid` is a management suite: double doors or a raised platform, banners, symmetry, two light sources, taller.
  `boss_final` is the Dungeon Heart: the tallest space, the glowing paper **heart** clearly visible as the focal point,
  the biome accent and ember light at their strongest. A `boss_final` must read grander than any `boss_mid` of its biome
  in a side-by-side thumbnail.
- **Format**: WebP, **1536×1024, opaque RGB, quality 90** (the source size of the existing library; Claude processes to
  960×640 for the runtime with `tools/process-v05-art.py`, keeping the floor band as fractions).
- Review each scene at 390 px wide (the phone's arena) with two dark blobs on the floor band's left and right thirds
  standing in for the units: the units must stand out.

## File naming

`art-source/biome-library/stages/<biome>-<kind>-v<n>.webp`, n = 2, 3, 4 (and n = 1 for Basement `battle`). Variant 1
of the other slots stays where it is today; the manifest points to it.

## Manifest: `art-source/biome-library/stages/manifest.json`

```json
{ "schemaVersion": 1, "library": "biome-stages", "width": 1536, "height": 1024,
  "entries": [
    { "id": "crypt-battle-v1", "biome": "crypt", "kind": "battle", "variant": 1, "file": "../../v04/backgrounds/battle_crypt.webp",
      "existing": true, "place": "The Vestry", "camera": "straight", "floorBand": { "y": 604, "height": 420, "estimated": true } },
    { "id": "crypt-boss_mid-v1", "biome": "crypt", "kind": "boss_mid", "variant": 1, "file": "../crypt/boss_mid.webp",
      "existing": true, "place": "The Doors of Arrears", "camera": "straight", "floorBand": { "y": 632, "height": 392, "estimated": true } },
    { "id": "crypt-battle-v2", "biome": "crypt", "kind": "battle", "variant": 2, "file": "crypt-battle-v2.webp",
      "existing": false, "place": "The Urn Store", "camera": "straight", "floorBand": { "y": 640, "height": 384, "estimated": false } }
  ] }
```

- One entry for every slot, **128 in all**, ids `<biome>-<kind>-v<n>`. Each batch adds its biome's 16 entries
  (the existing v1 entries with `existing: true` and the floor band copied from `art-source/biome-library/manifest.json`,
  or the estimates above for the two v0.4 files; Crypt `battle` v1 y 604, Vault `battle` v1 y 620).
- `place` is the draft place name from the tables below (the copy pass, doc 55, may rename it); `camera` is `straight`,
  `three_quarter` or `deep`.
- `floorBand.y` is the measured horizon row in source pixels; `height` = 1024 − y; `estimated: false` for new scenes.

## Validator: `art-source/biome-library/stages/validate.py`

Model it on `art-source/theme-library/validate.py`. Run `python3 -I art-source/biome-library/stages/validate.py`
(optionally `--biome crypt` to check one batch). On success it prints one line starting `PASS:`. It checks, for every
entry of the biomes present:
- the file exists, is 1536×1024, and has **no alpha channel**;
- `id` matches `<biome>-<kind>-v<n>`, `kind` is one of the four, `n` is 1–4, and each present biome has all 16 slots;
- `floorBand.y` is 570–690 and `y + height == 1024`;
- **the floor is open**: on the luminance, in the rows `y + 16` to the bottom and the middle 80% of the width, the share
  of pixels whose |dx| + |dy| exceeds 24 is at most **0.05** (the kept stages measure 0.002–0.043);
- **the horizon is real**: the mean |dy| of a 3 px-blurred luminance in rows `y − 12` to `y + 12` is the largest in the
  range 560–720, give or take 24 rows;
- **no near-duplicates**: for the same biome and kind, every pair of variants differs by a mean absolute difference of
  at least 20/255 on 64×43 thumbnails;
- writes `contact_<biome>.webp` (4 columns by kind, 4 rows by variant, 384×256 cells, the place name under each) and
  `contact_all.webp` (the `boss_final` row of every biome, for the grandeur check by eye).

## Also

- `README.md`: the contact sheet of each delivered biome.
- `NOTES.md`: your QA notes per batch (the floor band measured, the 390 px read with two unit blobs, grandeur checked).
- Claude wires it: the processor writes `stages/<kit>-<kind>-v<n>.webp` at 960×640 (v1 keeps today's name), the art
  library records `variants` per kit and kind, and the battle picks a variant deterministically. Proposed for the lead:
  each room slot keeps its own place (`hash(dungeon, tile index) % variants`), and each boss room by dungeon number, so a
  board has up to four different rooms and a dungeon remembers which room is which. That runtime choice is the lead's.

## Biome accents and the 128 places

| biome | accent | materials (all four kinds) |
|---|---|---|
| basement | teal `#23968B` | brick, riveted iron pipes, valve wheels, damp concrete, bunting, goblin maintenance clutter |
| crypt | plum `#7B4799` | purple stone, gothic arches, coffins used as filing cabinets, green candle flames, cobwebs |
| vault | mustard `#EAAA25` | crimson-and-gold marble, brass, velvet ropes, coin stacks, deposit boxes |
| sewer | teal `#23968B` | wet brick, green water, iron grates, mossy pipes, lanterns |
| foundry | lava `#FF8A2A` | riveted iron plates, chains, gears, furnace glow, soot |
| tower | plum `#7B4799` | starry indigo windows, brass instruments, crystals, bookshelves, scrolls |
| postal | teal `#23968B` | teal-grey sorting hall, pigeonholes, parcel belts, pneumatic tubes, brass stamps |
| kitchen | ember `#D8401C` | red-and-cream tiles, copper hoods, steel counters, hanging pans, hellfire grills |

Each table is the biome's 16 places. **K** = kept (variant 1 today), the rest are new.

### SC-1 Basement (13 new)

| kind | v1 | v2 | v3 | v4 |
|---|---|---|---|---|
| battle | **new**: *The Boiler Annex*: a brick room with pennant bunting, crates against the side walls, a lantern, a dripping pipe into a drain in the back wall | *The Mop Closet Bullpen*: four makeshift cubicles of stacked crates under dripping pipes, desk lamps, mop buckets at the edges | *The Fuse Room*: a wall of breaker panels with blank labels, cable spools, a warning-striped door (three-quarter) | *Lost Property Cage*: looking down a wire-cage corridor of lost hard hats, umbrellas and boots, a lit doorway at the end (deep) |
| boss_mini | K *the supervisor's kiosk* | *The Valve Desk*: a foreman's desk under a wall of valve wheels and pressure gauges | *The Timecard Booth*: a punch clock wall with rows of blank cards, a stool and a mug (three-quarter) | *The Break Room*: a vending machine, a kettle, a blank motivational poster, seen through a door (deep) |
| boss_mid | K *the pressure gate* | *The Pump Hall*: twin iron pumps flanking a raised gantry with banners | *The Facilities Office*: blueprints pinned to a brick wall, filing cabinets, a big drafting desk (three-quarter) | *The Steam Manifold*: a hall where every pipe converges into a brass manifold, steam rising (deep) |
| boss_final | K *the boiler heart* | *The Boiler Throne*: the great boiler built into a throne, gauges for a crown, the heart glowing in the firebox | *Main Boiler Floor*: a three-storey boiler with catwalks and ladders, the heart in its pressure dome (three-quarter) | *The Founding Office*: at the end of a pipe tunnel, the company's first desk preserved under a glass cloche, the heart beating above it (deep) |

### SC-2 Crypt Annex (12 new)

| kind | v1 | v2 | v3 | v4 |
|---|---|---|---|---|
| battle | K *The Vestry* | *The Urn Store*: floor-to-ceiling shelves of urns with blank tags, a rolling ladder | *The Filing Catacomb*: coffin drawers stacked to the vault, an in-tray on every lid (three-quarter) | *The Overflow Ossuary*: a long niche hall where bones are sorted into wire in-trays (deep) |
| boss_mini | K *the clerk's altar* | *The Reading Room*: lecterns with open ledgers under green-shaded lamps | *Lost and Found of Souls*: shelves of glass jars with soft lights inside, a counter bell (three-quarter) | *The Notary's Niche*: a desk in a candlelit alcove, a wax-seal press, seen through an arch (deep) |
| boss_mid | K *the doors of arrears* | *The Chapel of Minutes*: pews facing an altar with a giant minute book | *The Mausoleum Boardroom*: a stone table with coffin-backed chairs (three-quarter) | *The Embalming Office*: a vaulted hall of shelved jars and ribbon-tied files leading to a lit door (deep) |
| boss_final | K *the heart reliquary* | *The Great Filing Sarcophagus*: the board's landmark (doc 53): a stone sarcophagus with filing drawers, candles on top, the heart above it | *The Hall of Overdue Notices*: a wall of pinned blank notices and candles, the heart behind a gothic window (three-quarter) | *The Countess's Archive*: a spiral of shelves climbing into the dark, the heart at the top (deep) |

### SC-3 Vault Division (12 new)

| kind | v1 | v2 | v3 | v4 |
|---|---|---|---|---|
| battle | K *the strongroom* | *The Counting House*: desks with coin scales and abacuses, green lamps | *Deposit Box Corridor*: walls of brass deposit boxes, a trolley (three-quarter) | *The Coin Laundry*: a row of copper tubs washing coins, drying racks of bills with no print, leading back (deep) |
| boss_mini | K *the teller's cage* | *The Loan Office*: a heavy desk, a velvet chair, a fan of blank forms | *The Appraisal Desk*: a jeweller's loupe lamp over a crown on a cushion (three-quarter) | *The Petty Cash Window*: a tiny barred window at the end of a marble passage (deep) |
| boss_mid | K *the double doors* | *The Trading Floor*: a blank ticker board over brass desks | *The Mint Press*: a great coin press with a coin chute (three-quarter) | *The Audit Chamber*: a long marble hall lined with ledgers to a raised desk (deep) |
| boss_final | K *the heart vault* | *The Vault Door*: the board's landmark: the round vault door ajar, gold light and the heart in the gap | *The Gold Reserve*: hills of coins and bars, the heart on a plinth (three-quarter) | *The Compound Interest Engine*: a brass machine of gears and coin chutes, the heart turning at its centre (deep) |

### SC-4 Sewer Services (12 new)

| kind | v1 | v2 | v3 | v4 |
|---|---|---|---|---|
| battle | K *the valve junction* | *The Overflow Channel*: a brick wall with a green-water channel behind a railing, notices on the wall | *The Grate Gallery*: barred grates letting in green light, a mop and a cone at the edge (three-quarter) | *Lost Ducks Office*: a tunnel shelf of rescued rubber ducks in in-trays, a lantern at the far end (deep) |
| boss_mini | K *the inspection booth* | *The Pump Kiosk*: a little booth with a pump lever and a clipboard | *The Flood Desk*: a desk on stilts above a puddle, buckets around it (three-quarter) | *The Lock Keeper's Hut*: a hut on a canal lock, seen down the canal (deep) |
| boss_mid | K *the outflow gate* | *The Cistern*: a domed cistern with a stair down to the water | *The Settling Tanks*: round tanks with catwalks and banners (three-quarter) | *The Clog Shrine*: a tunnel to a legendary clog of old paperwork, candles around it (deep) |
| boss_final | K *the heart pumpworks* | *The Cistern Sluice*: the board's landmark: a sluice gate with a wheel and a waterfall, the heart above the gate | *The Sludge Throne*: Lady Sludgemire's throne of pipes over green water (three-quarter) | *The Treatment Plant*: a cathedral of pipes and filters, the heart in a glass tank at the end (deep) |

### SC-5 Foundry Works (12 new)

| kind | v1 | v2 | v3 | v4 |
|---|---|---|---|---|
| battle | K *the forge floor* | *The Casting Line*: moulds on rails, a crane hook, a blank shift board | *The Slag Yard*: slag carts and an ember-lit pit behind a railing (three-quarter) | *The Tool Crib*: a long cage of racked tools with a counter at the end (deep) |
| boss_mini | K *the anvil office* | *The Punch Clock*: a great iron time clock with a queue rail | *The Quality Control Bench*: a workbench of rejected cogs, a stamp rack (three-quarter) | *The Safety Office*: goggles on hooks, blank safety posters, seen through a door (deep) |
| boss_mid | K *the gear gate* | *The Crane Bay*: a gantry crane holding an ingot over the room, banners | *The Bellows Hall*: giant leather bellows breathing on a furnace (three-quarter) | *The Shift Manager's Gantry*: a raised office on stilts at the end of the line (deep) |
| boss_final | K *the heart furnace* | *The Forge Hearth*: the board's landmark: a brick hearth with a roaring paper fire, the heart in the flames | *The Crucible Pour*: a giant crucible pouring molten metal, the heart in the glow (three-quarter) | *The Overtime Engine*: a hall of pistons and chains driving a heart-shaped flywheel (deep) |

### SC-6 Arcane Tower (12 new)

| kind | v1 | v2 | v3 | v4 |
|---|---|---|---|---|
| battle | K *the crystal library* | *The Potion Lab*: shelves of bottles, a bubbling cauldron in a niche | *The Scroll Copy Room*: enchanted quills copying blank scrolls at desks (three-quarter) | *The Spiral Stair Landing*: looking up a spiral stair of floating steps (deep) |
| boss_mini | K *the observatory desk* | *The Grant Office*: a desk drowned in blank grant forms, a star lamp | *The Enchanted Mailroom*: paper birds in pigeonholes (three-quarter) | *The Ethics Committee Nook*: three empty high-backed chairs in a moonlit alcove (deep) |
| boss_mid | K *the arcane door* | *The Summoning Circle*: a chalk circle on the wall's dais, candles and banners | *The Peer Review Lectern*: a raised lectern before tiers of empty benches (three-quarter) | *The Hall of Mirrors*: paper mirrors reflecting a corridor of stars (deep) |
| boss_final | K *the heart orrery* | *The Orrery*: the board's landmark: brass rings and paper planets, the heart as the sun | *The Rooftop Observatory*: an open dome to the night sky, a telescope, the heart in the stars (three-quarter) | *The Paradox Office*: a corridor of doors opening onto the same office, the heart at the vanishing point (deep) |

### SC-7 Purgatory Postal Service (12 new)

| kind | v1 | v2 | v3 | v4 |
|---|---|---|---|---|
| battle | K *the sorting hall* | *The Parcel Belt*: a conveyor of parcels along the back wall, chutes above | *The Dead Letter Office*: bins of returned letters and a shredder (three-quarter) | *The Franking Room*: rows of franking machines down a long hall (deep) |
| boss_mini | K *the counter* | *The Weighing Station*: brass parcel scales on a counter | *The Pneumatic Exchange*: a wall of brass tubes and capsules (three-quarter) | *The Returns Desk*: a desk with a queue rope at the end of a corridor (deep) |
| boss_mid | K *the registered mail gate* | *Pigeonhole Canyon*: two walls of pigeonholes towering over the room | *The Stamp Press*: a press the size of a wardrobe, sheets of blank stamps (three-quarter) | *The Customs Hall*: inspection tables down a hall to a barred gate (deep) |
| boss_final | K *the heart of the sorter* | *The Sorting Engine*: the board's landmark: a belted machine with pigeonholes and tubes, the heart as its regulator | *The Eternal Queue*: a rope maze snaking up to a heart-lit counter window (three-quarter) | *The Undeliverable Vault*: a vault of sealed parcels, the heart wrapped in string at the end (deep) |

### SC-8 Hell's Kitchen (12 new)

| kind | v1 | v2 | v3 | v4 |
|---|---|---|---|---|
| battle | K *the line* | *The Walk-in Cooler*: a frosty door, crates of produce, a thermometer with no numerals | *The Pot Wash*: a sink mountain of pans and bubbles (three-quarter) | *The Pastry Station*: a long marble bench of cakes and piping bags to a lit oven (deep) |
| boss_mini | K *the range* | *The Expo Window*: a heat-lamp window with plates waiting and a ticket rail of blank tickets | *The Spice Pantry*: shelves of jars and hanging chillies (three-quarter) | *The Staff Meal Table*: a long table with mismatched chairs (deep) |
| boss_mid | K *the dining room door* | *The Banquet Hall*: a long set table under chandeliers and banners | *The Butchery*: hanging cleavers and a chopping block (paper, not gory) (three-quarter) | *The Grill Pit*: a hellfire grill trench running down the room (deep) |
| boss_final | K *the heart oven* | *The Pass*: the board's landmark: a steel counter under heat lamps, the heart on a silver cloche | *The Hellfire Rotisserie*: a giant spit over flames, the heart turning on it (three-quarter) | *The Chef's Table*: a single table set before a wall of ovens, the heart as the centrepiece (deep) |

## Copy-paste prompts

**Session prompt (paste once per batch, then the biome block):**

````text
You are a background artist for "Dungeon Architect", a cozy-spooky mobile game about a demon company that runs
dungeons like an office. The look is the "infernal company scrapbook" in papercraft: layered cardstock and paper with
visible cut edges, gentle paper grain, soft light from the upper left; warm, a little spooky, never grim. Palette
anchors: cream #F8F1E3, ink navy #23304B, ember #D8401C, teal #23968B, mustard #EAAA25, plum #7B4799, basalt #3A2F2C,
lava #FF8A2A, kraft #C89B6A, manila #E9CF8F. Never glossy, photographic, pixel art or 3D-rendered. NO text, letters or
numbers anywhere (blank papers, blank signs, clocks without numerals).

TASK: battle BACKDROPS for one biome (the block below). Each is 1536x1024, opaque. Match the attached existing scenes
of this biome exactly in hand, edge weight and saturation (attach art-source/biome-library/<biome>/*.webp and
docs/style/character-audit/10-stages.webp).
EVERY SCENE:
- a backdrop only: NO characters, monsters, heroes or creatures;
- the wall fills the top, the floor the bottom, with a clear horizon line between y=570 and y=690;
- the floor band is OPEN: plain floor with low texture, nothing standing or lying in the middle 80% of its width
  (props only at the far left and right 10%, or against the wall);
- the focal point sits in the middle third of the wall, above the horizon;
- at least two office props worked into the dungeon (filing cabinet, in-tray, desk lamp, notice board with blank
  papers, water cooler, clock without numerals, punch clock, coffee mug, potted plant) and one infernal cue (ember
  glow, horned wax seal, lava crack or candle);
- the camera named for the scene: "straight" (facing a wall), "three-quarter" (the back wall recedes to one side) or
  "deep" (looking down a hall or through an arch, far end lit). The floor stays a horizontal band.
GRANDEUR: battle = a working room, low ceiling, one light; boss_mini = a supervisor's office with one big desk, counter
or kiosk; boss_mid = a management suite with double doors or a dais, banners, two lights, taller; boss_final = the
Dungeon Heart: the tallest space, a glowing paper heart as the clear focal point, the strongest accent and ember light.

DELIVER on branch codex/stages-<biome>: art-source/biome-library/stages/<biome>-<kind>-v<n>.webp for the scenes in the
block, plus the biome's 16 entries in art-source/biome-library/stages/manifest.json (create it, and validate.py, README.md
and NOTES.md, in the first batch exactly as docs/56 says; later batches append). Measure each new scene's horizon row
and record it as floorBand.y. python3 -I art-source/biome-library/stages/validate.py --biome <biome> must print PASS:.
Append a PROJECT_LEDGER.md entry (change ID 20261225-codex-stages-<biome>-001) and its work log
worklogs/codex/20261225-codex-stages-<biome>-001.md; python3 scripts/check_ledger.py --staged must exit 0. Do not touch
src/**. Commit, push, open the PR, and start the next biome straight away.
````

**Biome blocks** (paste one after the session prompt; each line is one file):

````text
BIOME basement (Basement; accent teal #23968B; brick, riveted iron pipes, valve wheels, damp concrete, bunting):
basement-battle-v1 straight: The Boiler Annex: a brick room with pennant bunting, crates against the side walls, a lantern, a dripping pipe into a drain in the back wall.
basement-battle-v2 straight: The Mop Closet Bullpen: four makeshift cubicles of stacked crates under dripping pipes, desk lamps, mop buckets at the edges.
basement-battle-v3 three-quarter: The Fuse Room: a wall of breaker panels with blank labels, cable spools, a warning-striped door.
basement-battle-v4 deep: Lost Property Cage: a wire-cage corridor of lost hard hats, umbrellas and boots, a lit doorway at the end.
basement-boss_mini-v2 straight: The Valve Desk: a foreman's desk under a wall of valve wheels and pressure gauges.
basement-boss_mini-v3 three-quarter: The Timecard Booth: a punch clock wall with rows of blank cards, a stool and a mug.
basement-boss_mini-v4 deep: The Break Room: a vending machine, a kettle, a blank motivational poster, seen through a door.
basement-boss_mid-v2 straight: The Pump Hall: twin iron pumps flanking a raised gantry with banners.
basement-boss_mid-v3 three-quarter: The Facilities Office: blueprints pinned to a brick wall, filing cabinets, a big drafting desk.
basement-boss_mid-v4 deep: The Steam Manifold: a hall where every pipe converges into a brass manifold, steam rising.
basement-boss_final-v2 straight: The Boiler Throne: the great boiler built into a throne, gauges for a crown, the heart glowing in the firebox.
basement-boss_final-v3 three-quarter: Main Boiler Floor: a three-storey boiler with catwalks and ladders, the heart in its pressure dome.
basement-boss_final-v4 deep: The Founding Office: at the end of a pipe tunnel, the company's first desk under a glass cloche, the heart beating above it.
````

````text
BIOME crypt (Crypt Annex; accent plum #7B4799; purple stone, gothic arches, coffins as filing cabinets, green candle flames, cobwebs):
crypt-battle-v2 straight: The Urn Store: floor-to-ceiling shelves of urns with blank tags, a rolling ladder.
crypt-battle-v3 three-quarter: The Filing Catacomb: coffin drawers stacked to the vault, an in-tray on every lid.
crypt-battle-v4 deep: The Overflow Ossuary: a long niche hall where bones are sorted into wire in-trays.
crypt-boss_mini-v2 straight: The Reading Room: lecterns with open ledgers under green-shaded lamps.
crypt-boss_mini-v3 three-quarter: Lost and Found of Souls: shelves of glass jars with soft lights inside, a counter bell.
crypt-boss_mini-v4 deep: The Notary's Niche: a desk in a candlelit alcove with a wax-seal press, seen through an arch.
crypt-boss_mid-v2 straight: The Chapel of Minutes: pews facing an altar with a giant minute book.
crypt-boss_mid-v3 three-quarter: The Mausoleum Boardroom: a stone table with coffin-backed chairs.
crypt-boss_mid-v4 deep: The Embalming Office: a vaulted hall of shelved jars and ribbon-tied files leading to a lit door.
crypt-boss_final-v2 straight: The Great Filing Sarcophagus: a stone sarcophagus with filing drawers down its side, candles on top, the glowing heart above it.
crypt-boss_final-v3 three-quarter: The Hall of Overdue Notices: a wall of pinned blank notices and candles, the heart behind a gothic window.
crypt-boss_final-v4 deep: The Countess's Archive: a spiral of shelves climbing into the dark, the heart at the top.
````

````text
BIOME vault (Vault Division; accent mustard #EAAA25; crimson-and-gold marble, brass, velvet ropes, coin stacks, deposit boxes):
vault-battle-v2 straight: The Counting House: desks with coin scales and abacuses, green lamps.
vault-battle-v3 three-quarter: Deposit Box Corridor: walls of brass deposit boxes, a trolley.
vault-battle-v4 deep: The Coin Laundry: copper tubs washing coins, drying racks of blank bills, leading back.
vault-boss_mini-v2 straight: The Loan Office: a heavy desk, a velvet chair, a fan of blank forms.
vault-boss_mini-v3 three-quarter: The Appraisal Desk: a jeweller's loupe lamp over a crown on a cushion.
vault-boss_mini-v4 deep: The Petty Cash Window: a tiny barred window at the end of a marble passage.
vault-boss_mid-v2 straight: The Trading Floor: a blank ticker board over brass desks.
vault-boss_mid-v3 three-quarter: The Mint Press: a great coin press with a coin chute.
vault-boss_mid-v4 deep: The Audit Chamber: a long marble hall lined with ledgers to a raised desk.
vault-boss_final-v2 straight: The Vault Door: a huge round vault door ajar, gold light and the glowing heart in the gap.
vault-boss_final-v3 three-quarter: The Gold Reserve: hills of coins and bars, the heart on a plinth.
vault-boss_final-v4 deep: The Compound Interest Engine: a brass machine of gears and coin chutes, the heart turning at its centre.
````

````text
BIOME sewer (Sewer Services; accent teal #23968B; wet brick, green water, iron grates, mossy pipes, lanterns):
sewer-battle-v2 straight: The Overflow Channel: a brick wall with a green-water channel behind a railing, blank notices on the wall.
sewer-battle-v3 three-quarter: The Grate Gallery: barred grates letting in green light, a mop and a cone at the edge.
sewer-battle-v4 deep: Lost Ducks Office: a tunnel shelf of rescued rubber ducks in in-trays, a lantern at the far end.
sewer-boss_mini-v2 straight: The Pump Kiosk: a little booth with a pump lever and a clipboard.
sewer-boss_mini-v3 three-quarter: The Flood Desk: a desk on stilts above a puddle, buckets around it.
sewer-boss_mini-v4 deep: The Lock Keeper's Hut: a hut on a canal lock, seen down the canal.
sewer-boss_mid-v2 straight: The Cistern: a domed cistern with a stair down to the water.
sewer-boss_mid-v3 three-quarter: The Settling Tanks: round tanks with catwalks and banners.
sewer-boss_mid-v4 deep: The Clog Shrine: a tunnel to a legendary clog of old paperwork, candles around it.
sewer-boss_final-v2 straight: The Cistern Sluice: a sluice gate with a wheel and a waterfall, the glowing heart above the gate.
sewer-boss_final-v3 three-quarter: The Sludge Throne: a throne of pipes over green water, the heart set in its back.
sewer-boss_final-v4 deep: The Treatment Plant: a cathedral of pipes and filters, the heart in a glass tank at the end.
````

````text
BIOME foundry (Foundry Works; accent lava #FF8A2A; riveted iron plates, chains, gears, furnace glow, soot):
foundry-battle-v2 straight: The Casting Line: moulds on rails, a crane hook, a blank shift board.
foundry-battle-v3 three-quarter: The Slag Yard: slag carts and an ember-lit pit behind a railing.
foundry-battle-v4 deep: The Tool Crib: a long cage of racked tools with a counter at the end.
foundry-boss_mini-v2 straight: The Punch Clock: a great iron time clock with a queue rail.
foundry-boss_mini-v3 three-quarter: The Quality Control Bench: a workbench of rejected cogs and a rubber-stamp rack.
foundry-boss_mini-v4 deep: The Safety Office: goggles on hooks, blank safety posters, seen through a door.
foundry-boss_mid-v2 straight: The Crane Bay: a gantry crane holding an ingot over the room, banners.
foundry-boss_mid-v3 three-quarter: The Bellows Hall: giant leather bellows breathing on a furnace.
foundry-boss_mid-v4 deep: The Shift Manager's Gantry: a raised office on stilts at the end of the line.
foundry-boss_final-v2 straight: The Forge Hearth: a brick hearth with a roaring paper fire and a chimney hood, the glowing heart in the flames.
foundry-boss_final-v3 three-quarter: The Crucible Pour: a giant crucible pouring molten metal, the heart in the glow.
foundry-boss_final-v4 deep: The Overtime Engine: a hall of pistons and chains driving a heart-shaped flywheel.
````

````text
BIOME tower (Arcane Tower; accent plum #7B4799; starry indigo windows, brass instruments, crystals, bookshelves, scrolls):
tower-battle-v2 straight: The Potion Lab: shelves of bottles, a bubbling cauldron in a niche.
tower-battle-v3 three-quarter: The Scroll Copy Room: enchanted quills copying blank scrolls at desks.
tower-battle-v4 deep: The Spiral Stair Landing: looking up a spiral stair of floating steps.
tower-boss_mini-v2 straight: The Grant Office: a desk drowned in blank grant forms, a star lamp.
tower-boss_mini-v3 three-quarter: The Enchanted Mailroom: folded paper birds in pigeonholes.
tower-boss_mini-v4 deep: The Ethics Committee Nook: three empty high-backed chairs in a moonlit alcove.
tower-boss_mid-v2 straight: The Summoning Circle: a chalk circle on a dais, candles and banners.
tower-boss_mid-v3 three-quarter: The Peer Review Lectern: a raised lectern before tiers of empty benches.
tower-boss_mid-v4 deep: The Hall of Mirrors: paper mirrors reflecting a corridor of stars.
tower-boss_final-v2 straight: The Orrery: brass rings and paper planets on a plinth, the glowing heart as the sun.
tower-boss_final-v3 three-quarter: The Rooftop Observatory: an open dome to the night sky, a telescope, the heart among the stars.
tower-boss_final-v4 deep: The Paradox Office: a corridor of doors opening onto the same office, the heart at the vanishing point.
````

````text
BIOME postal (Purgatory Postal Service; accent teal #23968B; teal-grey sorting hall, pigeonholes, parcel belts, pneumatic tubes, brass stamps):
postal-battle-v2 straight: The Parcel Belt: a conveyor of parcels along the back wall, chutes above.
postal-battle-v3 three-quarter: The Dead Letter Office: bins of returned letters and a shredder.
postal-battle-v4 deep: The Franking Room: rows of franking machines down a long hall.
postal-boss_mini-v2 straight: The Weighing Station: brass parcel scales on a counter.
postal-boss_mini-v3 three-quarter: The Pneumatic Exchange: a wall of brass tubes and capsules.
postal-boss_mini-v4 deep: The Returns Desk: a desk with a queue rope at the end of a corridor.
postal-boss_mid-v2 straight: Pigeonhole Canyon: two walls of pigeonholes towering over the room.
postal-boss_mid-v3 three-quarter: The Stamp Press: a press the size of a wardrobe, sheets of blank stamps.
postal-boss_mid-v4 deep: The Customs Hall: inspection tables down a hall to a barred gate.
postal-boss_final-v2 straight: The Sorting Engine: a big belted machine with pigeonholes and a pneumatic tube, the glowing heart as its regulator.
postal-boss_final-v3 three-quarter: The Eternal Queue: a rope maze snaking up to a heart-lit counter window.
postal-boss_final-v4 deep: The Undeliverable Vault: a vault of sealed parcels, the heart wrapped in string at the end.
````

````text
BIOME kitchen (Hell's Kitchen; accent ember #D8401C; red-and-cream tiles, copper hoods, steel counters, hanging pans, hellfire grills):
kitchen-battle-v2 straight: The Walk-in Cooler: a frosty door, crates of produce, a thermometer without numerals.
kitchen-battle-v3 three-quarter: The Pot Wash: a sink mountain of pans and bubbles.
kitchen-battle-v4 deep: The Pastry Station: a long marble bench of cakes and piping bags to a lit oven.
kitchen-boss_mini-v2 straight: The Expo Window: a heat-lamp window with plates waiting and a rail of blank tickets.
kitchen-boss_mini-v3 three-quarter: The Spice Pantry: shelves of jars and hanging chillies.
kitchen-boss_mini-v4 deep: The Staff Meal Table: a long table with mismatched chairs.
kitchen-boss_mid-v2 straight: The Banquet Hall: a long set table under chandeliers and banners.
kitchen-boss_mid-v3 three-quarter: The Butchery: hanging cleavers and a chopping block, paper and clean, never gory.
kitchen-boss_mid-v4 deep: The Grill Pit: a hellfire grill trench running down the room.
kitchen-boss_final-v2 straight: The Pass: a long steel counter under heat lamps, the glowing heart on a silver cloche.
kitchen-boss_final-v3 three-quarter: The Hellfire Rotisserie: a giant spit over flames, the heart turning on it.
kitchen-boss_final-v4 deep: The Chef's Table: a single table set before a wall of ovens, the heart as the centrepiece.
````

## Batches

| Batch | Biome | New files | Branch | Change ID |
|---|---|---:|---|---|
| SC-1 | basement | 13 | `codex/stages-basement` | `20261225-codex-stages-basement-001` |
| SC-2 | crypt | 12 | `codex/stages-crypt` | `20261225-codex-stages-crypt-001` |
| SC-3 | vault | 12 | `codex/stages-vault` | `20261225-codex-stages-vault-001` |
| SC-4 | sewer | 12 | `codex/stages-sewer` | `20261225-codex-stages-sewer-001` |
| SC-5 | foundry | 12 | `codex/stages-foundry` | `20261225-codex-stages-foundry-001` |
| SC-6 | tower | 12 | `codex/stages-tower` | `20261225-codex-stages-tower-001` |
| SC-7 | postal | 12 | `codex/stages-postal` | `20261225-codex-stages-postal-001` |
| SC-8 | kitchen | 12 | `codex/stages-kitchen` | `20261225-codex-stages-kitchen-001` |

SC-1 creates the manifest, the validator, README.md and NOTES.md; later batches append their 16 entries. Batches touch
different files apart from the manifest; if two PRs conflict there, keep both sets of entries. The new dungeons in
[doc 57](57_NEW_DUNGEONS.md) follow the same format with 16 new scenes each.

**Size:** 97 scenes at 960×640 quality 80 add about 7–9 MB to the runtime art. The service worker caches art on use, and
a fight loads one scene, so the first-load cost does not change.
