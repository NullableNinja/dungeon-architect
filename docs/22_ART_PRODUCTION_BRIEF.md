# Art production brief: the long-term artwork library

**Date:** 2026-12-22 · **Requested by:** Tommy (an extensive additional artwork library, produced by ChatGPT while Claude builds v0.5) · **Builds on:** [v0.5 design](superpowers/specs/2026-12-22-v05-raid-board-design.md) (DEC-038), [v0.4 handoff](20_V04_WORK_SPLIT_AND_CHATGPT_PROMPT.md), [v0.5 handoff](21_V05_WORK_SPLIT_AND_CHATGPT_PROMPT.md), [character library](../art-source/v05/character-library/README.md), [monster library](../art-source/v05/monster-library/README.md).

The brief covers all eleven categories Tommy listed. It separates what the game uses today from what can be commissioned now and from what is only an idea. It ends with a prioritised roadmap and **one copy-paste prompt for ChatGPT** (section 8). AGENTS.md warns against large asset libraries before the core is validated. Tommy has explicitly asked for this library, so it is produced in **small batches that are each usable on their own**, and none of it adds mechanics.

## Who does what

| Area | Claude | ChatGPT |
|---|---|---|
| Mechanics, numbers, IDs in `src/v04/engine`, the content validator | ✅ owns | proposes text and names only |
| Source art, manifests, validators and galleries in `art-source/<library>/` | reviews and merges | ✅ produces |
| Item names, descriptions and flavour text (catalogue rows), name lists, quips | integrates into `src/v04/content` | ✅ writes |
| Processing (`tools/process-*.py`), slicing, WebP runtime files, lazy loading, rarity frames, animation timing, UI | ✅ owns | — |
| Ledger and work logs | own entries | own entries (AGENTS.md) |

---

## 0. Tags used throughout

| Tag | Meaning | Can ChatGPT produce it now? |
|---|---|---|
| **[EXISTING]** | A mechanic or ID in code today. The art may or may not exist yet. | Yes, if the art is missing. |
| **[APPROVED-UPCOMING]** | Art or catalogue expansion that plugs into existing mechanics without new rules. It is defined well enough to commission. | Yes, in roadmap order. |
| **[SPECULATIVE]** | Needs a new mechanic or a decision from Tommy first. | No. At most a concept sketch, and only when asked. |

In manifests the `tier` field takes `"approved-upcoming"` or `"speculative"`. New art is never tagged "existing".

---

## 1. Decisions already made (not reopened)

### 1.1 Approved style
The style is dimensional, layered cut-cardstock papercraft. The benchmarks are the **larger character artwork** (the v0.4 1024 px sprites and the v0.5 hero variants), the **fireball and meteor effects** (`art-source/v05/effects/fireball.webp`, `meteor.webp`) and the **environment boards** (`art-source/v05/boards/*.webp`). The STYLE block from v0.4 still applies, with this addendum:

> STYLE: "Layered papercraft diorama style: hand-cut cardstock shapes with slightly irregular angled edges, visible stacked paper layers with small soft offset shadows, restrained cardstock grain, flat warm colors, upper-left key light. Palette: parchment #F5E5C8, deep plum #362833, burgundy #77384A, terracotta #B66B47, goblin green #687343, gold #E3AE50, ink #2C242B. Cute-but-capable chibi proportions (head about 1/3 of height), big expressive faces, clean silhouette readable at 96 px. Absurd corporate details as props (lanyards, name badges, clipboards, coffee mugs, neckties, hard hats). No text, no letters, no numbers, no watermark, no border, no frame. Original design, not resembling any existing game."
>
> DIMENSIONAL ADDENDUM: "Pronounced depth like the approved fireball, meteor and board art: 3–6 clearly stacked cardstock layers per object, each with a thin lighter bevel edge and a soft offset shadow; effects are built from cut-paper flames, shards, ribbons and confetti, never airbrushed glow; translucency is shown as thin, lighter paper layers. Items, effects and environments ignore the chibi-proportion sentence."

**Reference images to attach:** `art-source/v05/effects/fireball.webp`, `art-source/v05/effects/meteor.webp`, `art-source/v05/boards/board_foundry.webp`, `art-source/v04/monsters/goblin_grunt.webp`, `art-source/v04/adventurers/knight.webp`, `art-source/v04/icons/gear-weapons.webp` (for icon scale) and `docs/style/concepts/run-papercraft.webp`.

**Element colour language** for effects and status art (the palette above, extended):

| Element | Colours |
|---|---|
| fire | terracotta, orange, gold |
| ice | pale cyan, white, light plum shadow |
| shock | lemon-gold, white core |
| poison | goblin green, acid lime |
| bleed | burgundy, rose (stylised paper droplets, no gore) |
| magic | plum, violet, gold sparks |
| physical | parchment, steel grey, gold |

### 1.2 Inventory art is a standalone icon, not an equipped overlay
Every weapon, armour piece and trinket is **one standalone item illustration** (an icon). Characters are full illustrations with two poses: 216 hero looks and 192 monster looks, each with idle and action frames. A per-item overlay would multiply the work (looks × poses × items) and break registration. Equipped overlays are therefore **[SPECULATIVE]** only (section 4.9 notes).

### 1.3 Rarity is drawn by code
**Commission ONE illustration per item, never one per rarity.** The UI already frames icons by rarity (`src/v04/ui/v04.css`), and Claude adds particles at the top tiers:

| Rarity | CSS colour | Drop weight | Stat multiplier | Display (code) |
|---|---|---|---|---|
| common | `#9a9187` | 60 | ×1 | frame |
| uncommon | `#4f9a52` | 25 | ×1.5 | frame + tinted well |
| rare | `#3f78c9` | 10 | ×2.2 | frame + tinted well |
| epic | `#8a4fc9` | 4 | ×3.2 | frame + soft glow |
| legendary | `#e3a13a` | 0.9 | ×4.6 | frame + glow (+ particles, planned) |
| mythic | `#d6455d` | 0.1 | ×6.6 | frame + glow (+ particles, planned) |
| absurd | `#22c7c0` | 0 (merge-only, rank 9) | ×9.5 | animated hue-cycling frame |

- Weights for every rarity above common are multiplied by `1 + 0.35 × (dungeon − 1)`, plus 1.5 for champion parties (`heroes.ts`).
- Icons must therefore carry **no baked glow, frame, aura or sparkle**, and must not be dominated by any single rarity hue.
- **[APPROVED-UPCOMING, low priority]** An optional "upgraded look" variant per item at gear **level 50** and **level 100** (same silhouette, more ornate: gold trim, extra layers, a small floating flourish). The ID is `<itemId>_lv50` or `<itemId>_lv100`, with `upgradeOf` and `atLevel` in the manifest. Code picks it from the item's level, so no new mechanic is needed.

### 1.4 Scale comes from item families
- **A family** is a recognisable item type with a shared silhouette idea. For example, *Wooden Sword* is the family `sword_wood`.
- **Variants** are numbered illustrations within a family. Each is a distinct object with its own name and joke.
- **ID convention for new items:** `<slot>_<family>_<variant>`. Accessories use the existing slot id `trinket`.
  - Examples: `weapon_sword_wood_01`, `armor_helm_hardhat_03`, `trinket_mug_07`.
  - Regex: `^(weapon|armor|trinket)_[a-z][a-z0-9_]*[a-z0-9]_\d{2}(_lv(50|100))?$`. The slot is the first token and the variant is the last two-digit token. The family is everything between them and may contain underscores. Variants run 01–99.
- **The 60 existing IDs never change** (for example `discount_wooden_sword`), because saves reference them. They join families retroactively through `families.json` (`legacyItems`), without being renamed.
- **Mechanics stay fixed:**
  - slots: 3 (`weapon`, `armor`, `trinket`);
  - stat profiles: 13 (`ATK, DEF, HP, MAG, RES, SPD, CRIT, CRITDMG, DODGE, ATK_SPD, HP_DEF, MAG_RES, GOLDFIND`);
  - rarities: 7;
  - gear levels: 1–100.
  - New art never requires a new mechanic. ChatGPT's `statProfile` is a suggestion that Claude finalises.
- **How catalogue rows map onto `src/v04/content/gear.json`.** The `GearDef` schema in `content.ts` is `{ id, name ≤28, slot, statProfile, description ≤110, icon { sheet, cell } }`. The validator ignores extra keys, so `family` and `flavor` can be carried along.

| ChatGPT catalogue row (`art-source/gear-library/catalog.json`) | gear.json field |
|---|---|
| `id` | `id` (unchanged) |
| `name` (≤ 28) | `name` |
| `slot` | `slot` |
| `statProfile` (suggestion) | `statProfile` (Claude may change it) |
| `description` (≤ 110) | `description` |
| `flavor` (≤ 90) | `flavor` (new optional key, shown on the item detail) |
| `family` | `family` (new optional key) |
| `icon.sheet` / `icon.cell` | `icon.sheet` = the gear-library sheet id (e.g. `gear_weapon_01`), `icon.cell` = 0–15 |

ChatGPT never edits `gear.json`. Claude imports validated rows.

### 1.5 Environments are modular (recommended and adopted)
Each biome (dungeon theme) gets one **kit**, which code combines:

| Kit piece | Size | Count per biome |
|---|---|---|
| Board backdrop | 1024×1536 portrait, opaque | 1 |
| Battle stage (room fights) | 1536×1024 landscape, opaque | 1 |
| Boss stages (mini, mid, final) | 1536×1024 each, opaque | 3 |
| Tile-skin atlas: 10 tile kinds + 3 gate markers + 3 filler | 1024×1024, 4×4 of 256, transparent | 1 |

That is **6 images per biome**. Do **not** commission a unique background per dungeon or per stage. The reasons:

1. **Dungeons are endless and cycle themes.** `themeFor(n)` is `THEME_IDS[(n−1) % 6]`, and dungeon 7 is "Basement II". Unique art per dungeon can never be finished. A kit covers every dungeon of that theme forever.
2. **The board is generated and changes during play.** It has 24 tiles in dungeon 1, grows by 2 per dungeon to a cap of 40, and its seeded layout shuffles per dungeon. Build tiles turn corridors into traps and upgrade rooms, and those changes persist. Tile positions come from `boardLayout.ts`, so a painted-in path would never match. Tiles must be separate sprites over a backdrop.
3. **Reuse.** One battle stage serves every room fight in that biome, and three boss stages serve every boss fight. Today's boss stages (`boss_mini`, `boss_mid`, `boss_final`) are theme-neutral and shared by all six themes.
4. **Download and memory.** A runtime stage is about 960×640 WebP. Twelve kits is about 72 images in total, which can be lazy-loaded per biome. Per-stage art would grow without bound.
5. **Consistency and cheap variety.** Claude can vary a kit by code (colour grading for "II/III" cycles, time-of-day tint, prop placement) without new paintings.

**Static unique art is kept only for one-off screens:** company map, buildings and ceremonies.

### 1.6 Atlases, formats, manifests, repository and branches
- **Atlases:** 1024×1024 (4×4, 256 px cells) for icons, tile skins and portraits. 1024×1536 (4×6, 256 px cells) for paired character frames, animated effect rows and trap progressions. Row-major cell numbering starts at 0.
- **Format:** transparent WebP (lossy q90 or lossless). Stages and backdrops are opaque WebP. PNG is acceptable if WebP is impossible, but the stem names must match.
- **Padding:** about 12% inside every cell (content within about 194 px of 256). Unused cells must be exactly alpha 0, and cell borders transparent.
- **Manifest:** every library has a machine-readable `manifest.json` modelled on `art-source/v05/character-library/manifest.json` (section 3.2). The existing two libraries call their list `characters[]`. New libraries call it `entries[]`. Claude's processor reads both.
- **Repository:** `art-source/<library>/…`, at the top level and without a version folder, because libraries are long-lived and cumulative. The existing `art-source/v04/**` and `art-source/v05/**` are never moved or edited.
- **Branches:** ChatGPT works on `codex/art-<library>-batch-N` (for example `codex/art-fx-library-batch-1`), **one batch at a time**. Each batch is merged before the next starts, and each batch must be usable on its own: valid manifest, no gaps that break the runtime.
- **Ownership:** Claude owns `tools/process-*.py`, `src/v04/art/**` and everything in `src/v04/engine` and `src/v04/ui`.

### 1.7 Facing and perspective

| Asset | Facing | Perspective | Background |
|---|---|---|---|
| Adventurers / champions | LEFT | side three-quarter | transparent |
| Monsters, staff, dungeon lords | RIGHT | side three-quarter | transparent |
| Item icons (gear, treasure, consumables) | pointing right or upward-right (weapons diagonal: grip lower-left, tip upper-right) | 3/4 view, ~12% padding | transparent |
| Projectiles | travelling exactly RIGHT (0°); code rotates | side | transparent |
| Impacts, loops, status overlays | centred, radially balanced | side | transparent |
| Tile skins, trap sprites, props | top-down-ish (the board's ~60° camera) | 3/4 from above | transparent |
| Board backdrops | top-down-ish | slightly above | opaque |
| Battle and boss stages | side-on | eye level, clear floor band in the lower ~40% | opaque |

Code mirrors any of these as needed.

### 1.8 Effects and animation conventions
- **Impact and status effects** are 4-frame sequences, one effect per **horizontal row** of 256 px cells. A 1024×1536 atlas holds **6 effects × 4 frames**.
  - Impact frames: 0 contact flash, 1 peak burst (largest, still inside the padding), 2 break-up, 3 fading wisps and debris.
  - Loops: 4 frames where frame 3 flows back into frame 0.
  - A 6-frame effect would use two consecutive rows, with cells 6–7 empty, and is flagged in the manifest. Avoid it unless needed.
- **Projectiles** are one body frame plus one trail frame in the same row: cell 0 is the body and cell 1 the trail; cells 2–3 are empty.
  - The trail's brightest end is on the right and fades to the left. Code overlaps it behind the body.
  - Code handles spin, travel and squash.
- **Existing skill art:** the 8 skills each have a single 1024² image that flies as the projectile (`BattleView.tsx`). Their **level-5 evolved forms have no art**. This is HIGH priority.
- **Timing hints:** impacts about 12 fps, loops about 8 fps. Claude owns the final timing at each battle speed.

---

## 2. What exists today

| Library / file | Content | Count | Status |
|---|---|---|---|
| `art-source/v04/monsters/` | full-body monster sprites, 1024², facing right | 8 | **[EXISTING]** in use |
| `art-source/v04/adventurers/` | 8 classes + 3 champions, 1024², facing left | 11 | **[EXISTING]** |
| `art-source/v04/backgrounds/` | `battle_basement`, `battle_crypt`, `battle_vault` (1536×1024) + tavern, blacksmith, company (1024×1536) | 6 | **[EXISTING]**; **no battle stage for sewer, foundry or tower**, so room fights there fall back to a CSS gradient |
| `art-source/v04/icons/gear-{weapons,armor,trinkets}.webp` | 4×6 atlases, 20 icons each | 60 icons | **[EXISTING]** |
| `art-source/v04/icons/ui.webp`, `ranks.webp` | 16 UI icons; 12 rank badges | 28 | **[EXISTING]** |
| `art-source/v05/icons/board.webp` | 10 tiles, 3 gates, die, alarm bell, loot sack | 16 | **[EXISTING]** |
| `art-source/v05/icons/traps.webp` | 6 trap icons + 5 status icons (cells 11–15 empty) | 11 | **[EXISTING]** |
| `art-source/v05/effects/` | one image per skill, 1024² | 8 | **[EXISTING]**, no evolved forms |
| `art-source/v05/boards/` | board backdrops, all 6 themes | 6 | **[EXISTING]** |
| `art-source/v05/backgrounds/` | `boss_mini`, `boss_mid`, `boss_final` (theme-neutral), `company_map` | 4 | **[EXISTING]** |
| `art-source/v05/adventurers/*_2` | second look per class | 8 | **[EXISTING]** |
| `art-source/v05/character-library/` | 216 hero looks, 432 frames, 18 atlases | 216 | **[EXISTING]** |
| `art-source/v05/monster-library/` | 192 monster looks (24 per type) + 24 office staff, 18 atlases | 216 | **[EXISTING]** |

---

## 3. Shared specifications

### 3.1 Canvas by asset type

| Asset type | Canvas | Grid | Alpha | Runtime (Claude) |
|---|---|---|---|---|
| Item icons (gear, treasure, consumables, relics) | 1024×1024 | 4×4 × 256 | transparent | 128 px cells |
| Animated effect rows | 1024×1536 | 4×6 × 256, one effect per row | transparent | per-row strips, 128–256 px frames |
| Trap progression | 1024×1536 | 4×6 × 256, one trap per row | transparent | 128 px cells |
| Tile skins | 1024×1024 | 4×4 × 256 | transparent | 128 px cells |
| Portraits (busts) | 1024×1024 | 4×4 × 256 | transparent | 128–192 px |
| Board backdrop | 1024×1536 | — | opaque | 640×960 |
| Battle / boss stage | 1536×1024 | — | opaque | 960×640 |

### 3.2 Manifest schema (all new libraries)
This is modelled on `character-library/manifest.json` (`schemaVersion`, sheet records, per-entry cell rects). It is **cumulative**: each batch appends `sheets` and `entries`, and never renumbers or deletes earlier ones.

```json
{
  "schemaVersion": 1,
  "library": "<library folder name, e.g. fx-library>",
  "purpose": "<one line; state that it adds art only and no mechanics>",
  "frameWidth": 256, "frameHeight": 256,
  "facing": "right | left | n/a",
  "sheets": [
    { "id": "<sheet id = file stem>", "file": "<file>.webp", "batch": 1, "width": 1024, "height": 1536,
      "columns": 4, "rows": 6, "frameWidth": 256, "frameHeight": 256, "entryCount": 6 }
  ],
  "entries": [
    { "id": "<unique snake_case id>", "name": "<display name ≤ 28, optional>", "sheetId": "<sheet id>",
      "tier": "approved-upcoming | speculative",
      "frames": [ { "frame": 0, "cell": 0, "x": 0, "y": 0, "width": 256, "height": 256 } ],
      "...": "category-specific fields below" }
  ]
}
```

| Library | Category-specific entry fields |
|---|---|
| `fx-library` | `kind` (`projectile`, `impact`, `loop`, `states`), `row`, `skillId` or null, `evolved` (bool), `statusId` or null, `combo` or null, `element`, `fps`, `loop` (bool), `anchor` (`center`, `torso`, `ground`); projectile frames add `part` (`body`, `trail`) |
| `gear-library` | `slot`, `family`, `variant` (int), `statProfile` (suggested), `legacyId` (for re-drawn legacy items, else null), `upgradeOf` and `atLevel` (upgraded looks only); a single frame per entry |
| `biome-library` | `themeId`; whole images: `asset` (`board`, `battle`, `boss_mini`, `boss_mid`, `boss_final`) + `file`; tile cells: `tileId`, `gate` (`mini`, `mid`, `final`) or `filler` (`path`, `corner`, `prop`) |
| `trap-library` | `trapId`, `look` (`lv1`, `lv10`, `lv25`, `triggered`), `minLevel` |
| `portrait-library` | `subject` (`champion`, `lord`), `refId` (champion id or theme id), `facing` |

### 3.3 Naming
- **Sheet files** are `<group>_<NN>.webp`, and the sheet id is the file stem: `fx_skills_01`, `gear_weapon_01`, `traps_levels_01`, `portraits_01`. Biomes use `art-source/biome-library/<themeId>/{board,battle,boss_mini,boss_mid,boss_final,tiles}.webp`.
- **Entry ids are globally unique and snake_case.**
  - Gear follows section 1.4.
  - FX use `<skillId>_evo_proj`, `<skillId>_evo_impact`, `combo_<name>`, `status_<statusId>` and bare generic names (`hit_spark`).
  - Tiles use `tiles_<themeId>_<tileId|gate|filler>`, traps use `trap_<trapId>_<look>`, and portraits use `portrait_<refId>`.
- **Every library folder contains** `manifest.json`, `validate.py`, `README.md` (a gallery with each sheet inline) and `NOTES.md` (anything that deviates from spec).

### 3.4 Validator (`validate.py` per library, modelled on `monster-library/validate.py`)
Run with `python3 art-source/<library>/validate.py` from the repo root. It needs only Pillow, and prints one `PASS:` line or fails an assertion. It must check:

1. Every sheet file exists and matches its manifest width, height and mode (RGBA for transparent assets, RGB for opaque ones).
2. Every manifest file is on disk, and every `.webp` on disk is in the manifest.
3. Entry ids are unique, match the library's naming regex and use only known engine IDs (skills, statuses, traps, tiles, themes, slots, profiles, classes, champions; copy the lists from `src/v04/engine/types.ts` into the script).
4. Each frame's `x, y, width, height` equals its cell rect, and no cell is used twice.
5. Every used cell has a visible bounding box (alpha > 40) strictly inside 5…251 px, and transparent 1 px borders.
6. Every unused cell has an alpha maximum of 0. This includes cells 2–3 of projectile rows.
7. There are no exact duplicate frames. The four frames of an impact must differ.
8. Library-specific counts (for example, batch 1 of fx-library is 5 sheets and 30 entries) and text limits for any catalogue file.

### 3.5 Delivery rules (every batch)
- Branch `codex/art-<library>-batch-N`, based on the latest default branch. Touch **only** `art-source/<library>/**`, any text file the batch names explicitly, one appended `PROJECT_LEDGER.md` entry and your own `worklogs/codex/<change-id>.md`, all in the **same commit** (AGENTS.md).
- The change id is `YYYYMMDD-codex-art-<library>-batchN-001`.
- The ledger entry states what was delivered, the validator's PASS output, the payload size and known deviations. It claims no milestone.
- Never edit code, the existing `art-source/v04` or `art-source/v05` files, `gear.json` or other existing content files.
- If you cannot push, deliver a zip with the same folder structure.

---

## 4. Categories

Each category answers Tommy's ten points:

1. existing content;
2. missing art and top priority;
3. planned expansions defined enough to commission;
4. quantities and variations;
5. dimensions, transparency, perspective and orientation;
6. animation;
7. atlas and naming;
8. rarity, families and progression;
9. standalone icon, overlay or environment sprite;
10. manifest and repository location.

### 4.1 Weapons

| # | Answer |
|---|---|
| 1 | **[EXISTING]** 20 items in `gear.json` (`slot: weapon`), icons in `art-source/v04/icons/gear-weapons.webp`, cells 0–19. Examples: `discount_wooden_sword` "Discount Wooden Sword" (ATK, "Made from reclaimed meeting tables. Splinters included."), `reply_all_wand` (MAG), `spork_of_destiny` (CRITDMG), `staple_gun_crossbow` (ATK_SPD), `bonus_blade` (GOLDFIND). Profile mix: ATK 6, MAG 4, CRITDMG 2, ATK_SPD 2, CRIT 2, SPD 1, MAG_RES 1, DODGE 1, GOLDFIND 1. Stats: `PROFILE_BASE` × rarity multiplier × (1 + 0.1 × (level − 1)); point stats grow 0.02 per level. Monsters equip one weapon. Heroes carry gear (80% chance of one item, plus one for champions), and it all drops to you when you win. |
| 2 | No art is missing for the 60 existing items. The gap is **breadth**: 20 weapons means repetitive loot. Highest priority is family expansion that keeps the existing art. |
| 3 | **[APPROVED-UPCOMING]** New families and variants in the existing slot (section 1.4). The suggested first 16 families are below; ChatGPT may rename them or add more. |
| 4 | **Batch 4:** 48 weapon icons = 3 atlases (16 families × 3 variants, 01 humble → 03 grand). Long-term: about 30–40 families × up to 10 variants (300–400 weapons, about 20–25 atlases). |
| 5 | 256 px cell, transparent, 3/4 view, weapon diagonal with the grip lower-left and the tip upper-right, about 12% padding, consistent scale across the sheet (a dagger smaller than a greatsword, but each fills its cell's visual weight). |
| 6 | None. Static icon; code adds a rarity shimmer. |
| 7 | `art-source/gear-library/gear_weapon_NN.webp`, 1024×1024, 4×4; entry id `weapon_<family>_<NN>`. |
| 8 | Seven rarities by code (section 1.3). Gear levels 1–100 at the Blacksmith (rank 3). 3 identical items (same id, same rarity, unequipped, unlocked) merge into one item of the next rarity; Absurd merges unlock at rank 9. The variant number is visual grandeur, not rarity. Optional upgraded looks at levels 50 and 100 **[APPROVED-UPCOMING, low]**. |
| 9 | Standalone inventory icon, also shown on the hero or monster card and in the loot ceremony. **Not** an overlay. |
| 10 | `art-source/gear-library/{manifest.json, families.json, catalog.json, validate.py, README.md, NOTES.md}`. |

**Suggested weapon families for Batch 4** (with the default profile suggestion):

| Family | Default profile | Family | Default profile |
|---|---|---|---|
| `sword_wood` | ATK | `bow` | ATK_SPD |
| `sword_steel` | ATK | `crossbow` | ATK_SPD |
| `axe` | ATK | `staff` | MAG |
| `mace` | ATK | `wand` | MAG |
| `hammer` | CRITDMG | `scepter` | MAG_RES |
| `dagger` | SPD | `whip` | DODGE |
| `spear` | CRIT | `fist` (gloves, knuckles) | ATK |
| `stationery` (pens, staplers, rulers) | CRIT | `kitchen` (sporks, ladles, pie servers) | CRITDMG |

`families.json` maps the 20 legacy weapons into these, for example `discount_wooden_sword` → `sword_wood` and `reply_all_wand` → `wand`.

### 4.2 Armour

| # | Answer |
|---|---|
| 1 | **[EXISTING]** 20 items (`slot: armor`), `gear-armor.webp`, cells 0–19. Examples: `helm_of_mild_concern` (DEF), `probationary_vest` (HP), `cardigan_of_compliance` (RES), `suit_of_armor` "Executive Power Suit" (HP_DEF), `cloak_of_executive_escape` (DODGE). Profile mix: DEF 6, HP 4, RES 3, HP_DEF 3, DODGE 2, SPD 1, MAG_RES 1. |
| 2 | None missing. Breadth is the gap, as for weapons. |
| 3 | **[APPROVED-UPCOMING]** Families: `helm`, `hat`, `hood`, `vest`, `coat`, `robe`, `cardigan`, `plate`, `cloak`, `boots`, `gauntlets`, `shield`, `apron`, `crown`, `goggles`, `suit`. All are in the single `armor` slot; there are no sub-slots, so no new mechanic. |
| 4 | **Batch 5:** 48 armour icons = 3 atlases (16 × 3). Long-term: 300–400. |
| 5 | Same as weapons. Garments laid flat or as if on an invisible mannequin, 3/4 view, upright. Shields are drawn upright with the face turned slightly right. |
| 6 | None. |
| 7 | `gear_armor_NN.webp`; id `armor_<family>_<NN>`. |
| 8 | As weapons. |
| 9 | Standalone icon. |
| 10 | `art-source/gear-library/` (shared with weapons and trinkets). |

### 4.3 Accessories (trinkets)

| # | Answer |
|---|---|
| 1 | **[EXISTING]** 20 items (`slot: trinket`), `gear-trinkets.webp`, cells 0–19. Examples: `lucky_copper` (GOLDFIND), `mug_of_morale` (HP), `cracked_hourglass` (SPD), `abacus_of_fate` (CRIT), `pension_piggy` (GOLDFIND), `orb_of_excess` (MAG). This is the broadest profile mix: GOLDFIND 3; HP, SPD, DEF, RES, CRIT, DODGE and MAG 2 each; ATK, CRITDMG and MAG_RES 1 each. |
| 2 | None missing. Breadth is the gap. |
| 3 | **[APPROVED-UPCOMING]** Families: `coin`, `mug`, `hourglass`, `lanyard`, `ring`, `amulet`, `stamp`, `abacus`, `clipboard`, `fan`, `inkwell`, `cufflinks`, `plant`, `jar` (bottled wisps and things), `whistle`, `piggy_bank`. |
| 4 | **Batch 6:** 48 trinket icons = 3 atlases. Long-term: 300–400. |
| 5 | As weapons. Small objects are drawn large enough to fill the cell's visual weight. |
| 6 | None. |
| 7 | `gear_trinket_NN.webp`; id `trinket_<family>_<NN>`. |
| 8 | As weapons. GOLDFIND trinkets are the natural home for coin and piggy families. |
| 9 | Standalone icon. |
| 10 | `art-source/gear-library/`. |

### 4.4 Treasure and artifacts

| # | Answer |
|---|---|
| 1 | **[EXISTING]** Mechanics: **Treasure vault** tile (heroes move 15% of the raid pot into their **loot sack**; you win it back with 50% interest). **Theft**: if heroes win, they take 15% of banked gold, capped at one pot, plus **one treasure**, which is the highest-value gear item that is neither equipped nor locked. "Treasure" is therefore gear: there is no separate treasure item type. Art: vault (`board.webp` cell 3), loot sack (cell 15), chest (`ui.webp` cell 12), gold (cell 0), soul wisp (cell 1). The design calls for a win/lose **loot ceremony** (gear pours into your vault, or a hero runs off with your treasure); it currently has no dedicated art. |
| 2 | Missing: loot-ceremony effects and loot-sack fill states. Medium priority (after effects, stages and tiles). |
| 3 | **[APPROVED-UPCOMING]** `fx_loot_01` (1024×1536, 6 rows): `coin_shower` (loop), `gear_pour` (impact), `soul_gain` (impact), `thief_dash` (impact, dust and a dropped coin), `loot_sack_states` (`states`: empty, half, full, bursting), `vault_door_states` (`states`: closed, ajar, open, open and glowing). **[SPECULATIVE]** **Artifacts/relics**, a new collectible system (set bonuses, museum, relic slot), needs mechanics and Tommy's approval. If approved, it would reuse the gear-icon spec with `relic_<family>_<NN>` ids in `art-source/relic-library/`. |
| 4 | Batch 9: 1 loot atlas (6 rows). Relics: none now. |
| 5 | Effects follow section 1.8. State cells are 3/4 icons with 12% padding. |
| 6 | Ceremony rows: 4 frames each. States rows: 4 static states (not an animation). |
| 7 | `art-source/fx-library/fx_loot_01.webp`; ids as listed. |
| 8 | Not applicable. Treasure value is the item's rarity and level. |
| 9 | Ceremony effects are screen and environment effects. Sack and vault states are UI and board sprites. |
| 10 | `art-source/fx-library/manifest.json` (`kind: states` for state rows). |

### 4.5 Consumables

| # | Answer |
|---|---|
| 1 | **[EXISTING]** None. There is no consumable item or use action. The nearest existing things are the **36 run cards** (`cards.json`: 24 common, 9 rare, 3 epic; for example `mandatory_fun_day`, +10% atk), which last for one raid and have **no illustrations** (CSS cards only). |
| 2 | Nothing is missing that the current game would show. |
| 3 | **[SPECULATIVE]** Consumables (potions, snacks, scrolls, coffee) need an inventory-use mechanic. If Tommy approves, they reuse the icon spec with ids `consumable_<family>_<NN>` in `art-source/consumable-library/`. **[SPECULATIVE, cheap]** Card illustrations: 36 cards = 3 icon atlases keyed by card id in `art-source/card-library/`. Wiring needs only an optional `art` field, so Tommy can promote this to APPROVED-UPCOMING at any time. |
| 4 | None now. If approved: cards 36 (3 atlases); consumables 16–48 per batch. |
| 5 | Icon spec. |
| 6 | None. |
| 7 | As above. |
| 8 | Cards have their own rarity (common, rare, epic), shown by the existing CSS card frame. |
| 9 | Standalone icons. |
| 10 | As above. |

### 4.6 Dungeon rooms (board tiles and boss rooms)

| # | Answer |
|---|---|
| 1 | **[EXISTING]** There are 10 tile kinds (`board.json`): `start` "Ticket Booth", `minion_room` "Monster Room", `trap`, `vault` "Treasure Vault", `campfire`, `shrine` "Hero Shrine", `build` "Build Permit", `card_shrine`, `memo` "Corporate Memo", `corridor` "Empty Corridor". There are 3 boss gates: `mini` "Supervisor on Duty", `mid` "Management Escalation", `final` "The Dungeon Heart". **Board:** 24 tiles in dungeon 1, +2 per dungeon, capped at 40. The dungeon 1 template has 5 rooms, 3 traps, 2 vaults, 2 campfires, 2 shrines, 3 build tiles, 3 card shrines, 2 memos and corridors. **Rooms** level 1–∞ and gain guard slots at levels 5 and 15. **Boss rooms** have 2, 3 and 3 slots, +1 at ranks 2, 5 and 8, to a maximum of 5. Art: one generic icon per tile and gate (`board.webp`). |
| 2 | Missing: **per-biome tile skins**, since every biome currently shows the same icons. HIGH (Batch 3). |
| 3 | **[APPROVED-UPCOMING]** One tile-skin atlas per biome (section 4.7). **[SPECULATIVE]** Room-level looks: code shows level pips, and no art is planned. |
| 4 | 6 atlases for the existing themes (Batch 3), plus 1 per new biome. |
| 5 | 1024×1024, 4×4, transparent, top-down-ish. Each cell is a themed square stone, wood or metal **slab** filling about 76% of the cell, with the tile's meaning as a raised paper emblem in the centre that matches the `board.webp` icon's idea, so players recognise tiles across biomes. |
| 6 | None. Code pulses the active tile. |
| 7 | `art-source/biome-library/<themeId>/tiles.webp`. **Cells:** 0 `start` · 1 `minion_room` · 2 `trap` (generic hazard plate; trap sprites from 4.8 sit on top) · 3 `vault` · 4 `campfire` · 5 `shrine` · 6 `build` · 7 `card_shrine` · 8 `memo` · 9 `corridor` · 10 `mini` gate · 11 `mid` gate · 12 `final` gate · 13 plain path slab (no emblem) · 14 corner path slab · 15 a themed decorative prop. Ids are `tiles_<themeId>_<name>`. |
| 8 | Not applicable. |
| 9 | Environment sprites. |
| 10 | `art-source/biome-library/manifest.json`. |

### 4.7 Dungeon environments and biomes

| # | Answer |
|---|---|
| 1 | **[EXISTING]** There are 6 themes (`THEME_IDS`), cycled endlessly. Each has text in `dungeons.json` (name, description, `lordName`, manager): `basement` "Basement" (lord Baron Grundel of the Boiler), `crypt` "Crypt Annex" (Countess Morta Ledgerbone), `vault` "Vault Division" (Grand Treasurer Brassmaw), `sewer` "Sewer Services" (Lady Sludgemire), `foundry` "Foundry Works" (Forge Lord Clangrift), `tower` "Arcane Tower" (Archdirector Vellumspark). Board backdrops exist for all 6. Battle stages exist only for basement, crypt and vault. Boss stages are 3 theme-neutral images shared by all themes. |
| 2 | **Highest:** battle stages for `sewer`, `foundry` and `tower` (room fights there show a flat gradient), then per-biome boss stages. |
| 3 | **[APPROVED-UPCOMING]** (a) Complete the 6 existing kits: 3 battle stages + 18 boss stages + 6 tile skins. (b) **Grow the cycle from 6 to 12 themes** so repeats ("Basement II") arrive at dungeon 13 instead of 7. Adding a theme is an ID plus text plus a kit; it adds no mechanic. Claude adds the IDs to `THEME_IDS` once Tommy confirms. Proposed IDs (ChatGPT may suggest better ones in NOTES.md before painting): `cold_storage` (frozen walk-in archives, ice), `fungus` (mushroom cafeteria, poison), `mines` (deep mining department, crystals), `clockwork` (logistics gears and conveyor belts, shock), `sunken` (flooded archive, water), `penthouse` (executive penthouse above the clouds, magic). |
| 4 | Existing themes: 27 images (Batches 2, 3 and 7). New themes: 6 images each, 2 biomes per batch (12 images). Total for 12 biomes: 72 kit images, 66 of them still to make. |
| 5 | **Board backdrop:** 1024×1536 portrait, opaque, seen from slightly above, a wide clear walkway ring hugging the edges (code places tiles on it), theme scenery in the middle, calm enough under tiles. **Battle stage:** 1536×1024, opaque, side-on, darker edges, focal light at centre, the lower ~40% a clear floor band. Keep the lower-left (crew) and lower-right (heroes) empty; no characters. **Boss stages:** as battle stages but grander, with a themed centrepiece at back-centre above the floor band. `boss_mini` is a supervisor's checkpoint or office, `boss_mid` a management antechamber (velvet ropes, an important door) and `boss_final` the Dungeon Heart chamber with a glowing crystal heart in the theme's material. |
| 6 | None. **[SPECULATIVE]** Optional transparent foreground layers (`battle_fg`) for parallax. |
| 7 | `art-source/biome-library/<themeId>/{battle,boss_mini,boss_mid,boss_final,tiles}.webp`, plus `board.webp` for **new** themes only (existing boards stay in `art-source/v05/boards/`). |
| 8 | Not applicable. Cycles ("II", "III") are colour-graded by code. |
| 9 | Environment art. |
| 10 | `art-source/biome-library/manifest.json`. `themes[]` lists, per theme: `themeId`, `status` (`existing` or `proposed`), `name` and `description` suggestions for proposed themes (≤ 24 and ≤ 110 characters), and the file paths of each kit piece (existing pieces point to their `art-source/v05` or `v04` paths). |

### 4.8 Traps and hazards

| # | Answer |
|---|---|
| 1 | **[EXISTING]** 6 traps (`board.json` and `data05.ts`). Each deals a percentage of every hero's max HP on landing, +0.8 points per level, capped at 30%. Levels 1–∞ (upgrade cost `24 × 1.16^(L−1) × 1.45^(n−1)`). `spikes` "Surprise Floor Spikes" 9%; `fire_jet` "Emergency Fire Jet" 5% + burn; `ice_floor` "Unmarked Ice Floor" 3% + freeze; `lightning_rod` "Unpaid Lightning Rod" 4% + shock; `poison_gas` "Questionable Air Vent" 3% + poison; `net` "Networking Trap" 2% + may skip a hero turn. Art: one icon each (`traps.webp` cells 0–5). |
| 2 | Missing: board-scale trap sprites with **upgrade looks**, and trigger effects. Medium priority. |
| 3 | **[APPROVED-UPCOMING]** Upgrade looks at **levels 1, 10 and 25** (humble → reinforced → absurd deluxe), plus a transparent "triggered" discharge overlay per trap. |
| 4 | 1 atlas: 6 traps × 4 cells = 24 cells (Batch 8). |
| 5 | 1024×1536, 4×6, transparent, top-down-ish to sit on a tile slab, centred, 12% padding. |
| 6 | The `triggered` cell is one frame; code combines it with the fx-library impacts (`hit_spark`, the status loops). |
| 7 | `art-source/trap-library/traps_levels_01.webp`. Row = trap in `TRAP_IDS` order (spikes, fire_jet, ice_floor, lightning_rod, poison_gas, net). Columns: 0 `lv1`, 1 `lv10`, 2 `lv25`, 3 `triggered`. Id `trap_<trapId>_<look>`. |
| 8 | Look progression by level (`minLevel` 1, 10, 25). No rarity. |
| 9 | Environment sprites on the board, plus icons reused in the Build screen. |
| 10 | `art-source/trap-library/manifest.json`. |

### 4.9 Furniture and decorations

| # | Answer |
|---|---|
| 1 | **[EXISTING]** None as separate sprites. Decoration is baked into the board backdrops, stages and building scenes. Tile-skin cell 15 (one prop per biome) is the only approved prop. |
| 2 | Nothing missing for the current game. |
| 3 | **[SPECULATIVE]** (a) Decor sticker sheets per biome that code scatters on the board backdrop for variety (no mechanic, but needs a placement system). (b) Player-placed HQ or dungeon furniture (a cosmetic or stat-bonus mechanic). (c) **Equipped overlays** for characters, which Claude advises against (section 1.2). If ever done, they would be per-family generic overlays anchored to a hand point added to the character manifests, not per item. |
| 4 | None now. If (a) is approved: 1 atlas of 16 props per biome. |
| 5 | Icon spec, top-down-ish, transparent. |
| 6 | None. |
| 7 | `art-source/decor-library/decor_<themeId>_NN.webp`; id `decor_<themeId>_<name>`. |
| 8 | Not applicable. |
| 9 | Environment sprites. |
| 10 | `art-source/decor-library/manifest.json` (if approved). |

### 4.10 Spell and combat effects

| # | Answer |
|---|---|
| 1 | **[EXISTING]** 8 skills (`skills.ts` and `skills.json`). They are levelled by picking the same card again (1–5) and **evolve at level 5**. See the skills table below. **5 statuses:** `burn` (3 ticks × 4% max HP), `poison` (4 × 3%), `bleed` (3 × 3%; a crit doubles it), `shock` (2 ticks, +25% damage taken), `freeze` (skip 1 action). **Combos:** burn + ice → **shatter** (bonus damage); shock on a poisoned or frozen hero chains one extra hop; bleed + crit → double bleed. **Weaken** (attack down) comes from Mandatory Reading and the imp's special. Class resistances by element (for example, mage fire 30%, paladin shock 30%). Art: one image per base skill, and 5 status icons. |
| 2 | **HIGH: Batch 1.** Missing are the evolved forms of all 8 skills; generic hit spark, crit burst, heal sparkle, shield bubble, knockout dust puff and dodge whoosh; looping status overlays for the 5 statuses plus weaken; and the combo flashes (shatter, chain hop). |
| 3 | **[APPROVED-UPCOMING]** All of the above, then the loot-ceremony row set (4.4). Monster and class specials reuse the generic set, so they need no extra art: `shield_self` → shield bubble; `heal_ally` and `self_heal` → heal sparkle; `opening_crit` → crit burst; `weaken` → weaken loop; `poison` → poison loop; `double_strike` → two hit sparks. |
| 4 | **Batch 1:** 5 atlases, 30 rows, 120 cells (layout in section 8, Part B). |
| 5 | 1024×1536, 4×6 × 256, transparent; projectiles point right; impacts and loops centred; status overlays sit over a character's torso (about 70% of the cell), drawn with no character. |
| 6 | Impacts 4 frames, loops 4 frames, projectiles body + trail (section 1.8). |
| 7 | `art-source/fx-library/fx_skills_01..03.webp`, `fx_combat_01.webp`, `fx_status_01.webp`; ids per section 3.3. |
| 8 | Evolution (level 5) is the only progression. Levels 1–4 reuse the base image, scaled by code. |
| 9 | Effect sprites (battle overlay). |
| 10 | `art-source/fx-library/manifest.json`. |

**The 8 skills and their evolved forms:**

| Skill | Element / cadence | Base effect | Evolved form (level 5) |
|---|---|---|---|
| `throwing_stars` | physical, every 2 | 2 hits (+1 per level) | **Hazard Pay Stars**: hits also bleed |
| `fireball` | fire, every 3 | hit + burn | **Inferno**: 40% splash on every other hero |
| `chain_lightning` | shock, every 3 | 2 jumps (+1 per level) + shock | **Storm Front**: ignores defence |
| `ice_shard` | ice, every 3 | hit + freeze chance; shatters burning heroes | **Glacier**: freezes the whole party once per fight |
| `poison_cloud` | poison, every 4, all heroes | poison | **Toxic Workplace**: poison stacks |
| `meteor` | fire, every 6, all heroes | heavy hit | **Extinction Event**: also stuns (implemented as freeze) |
| `paper_cut` | physical, every 2 | 4 tiny hits + bleed | **Thousand Cuts**: 7 hits |
| `arcane_memo` | magic, every 3 | ignores resistance and 30% defence | **Mandatory Reading**: attack down for 3 turns |

### 4.11 Bosses and unique encounters

| # | Answer |
|---|---|
| 1 | **[EXISTING]** Boss gates fire from a **boss alarm** (code: turns 8 / 16 / 24 in dungeon 1, rising to 12 / 24 / 36). Your own stationed monsters fight in the boss rooms (there is no separate boss creature). **3 champions** lead each dungeon's final "champion party", cycling `champions[(n−1) % 3]`: `champion_paladin` "Dame Terribly Professional", `champion_archmage` "Dean Incanterclock", `champion_bard` "The Unreasonable Encore". They have full-body art in `art-source/v04/adventurers/` and intro and defeat lines. There are 12 authored story parties. `lordName` exists for each theme as **text only**, and the UI does not show it yet. |
| 2 | Missing: per-biome boss stages (4.7), champion portraits for the party intro card, and lord portraits. |
| 3 | **[APPROVED-UPCOMING]** **Champion leader portraits** (3) and **dungeon lord portraits** (6 now, +6 with new biomes). Claude places lords on the dungeon card and clear ceremony. **[SPECULATIVE]** Unique boss encounters beyond champions (rival dungeon lords raiding you, an audit committee, a hostile-takeover event), new champions with new mechanics, and multi-phase bosses. |
| 4 | 1 portrait atlas: cells 0–2 champions, 3–8 the 6 current lords, 9–14 reserved for the proposed biomes' lords, cell 15 empty (Batch 10). More champions would be speculative, because the champion list is a fixed ID set (`CHAMPION_IDS`). |
| 5 | 1024×1024, 4×4 × 256, transparent, head-and-shoulders bust, slightly larger than the full-body scale, no background or frame (code frames them). Champions face LEFT and have a subtle gold rim. Lords face RIGHT (dungeon side) and wear their theme's colours and props. |
| 6 | None. **[SPECULATIVE]** A second "defeated" expression per portrait. |
| 7 | `art-source/portrait-library/portraits_01.webp`; ids `portrait_<championId>` and `portrait_lord_<themeId>`. |
| 8 | Not applicable. |
| 9 | UI portraits. |
| 10 | `art-source/portrait-library/manifest.json` (`subject`, `refId`, `facing`). |

---

## 5. Production roadmap

Each batch is one library, one branch and one merge. The game uses Batches 1–3 immediately.

| Batch | Library / branch | Contents | Images | Why now |
|---|---|---|---|---|
| **1** | `fx-library` · `codex/art-fx-library-batch-1` | 8 evolved skills (projectile + impact = 16 rows), 2 combo rows, 6 generic combat rows, 6 status/weaken loops = **5 atlases, 30 rows, 120 cells**. Text requests (section 7) ride along. | 5 | Every fight shows these; evolved skills currently reuse base art |
| 2 | `biome-library` · `…-batch-1` | `sewer`, `foundry`, `tower`: battle stage + mini/mid/final boss stages | 12 | Room fights in dungeons 4–6 have no stage at all |
| 3 | `biome-library` · `…-batch-2` | Tile-skin atlases for all 6 existing themes | 6 | Every board looks the same today |
| 4 | `gear-library` · `…-batch-1` | `families.json` (all 3 slots, legacy mapping for the 60), 48 weapon icons (3 atlases) + `catalog.json` rows | 3 | Loot variety |
| 5 | `gear-library` · `…-batch-2` | 48 armour icons + rows | 3 | Loot variety |
| 6 | `gear-library` · `…-batch-3` | 48 trinket icons + rows | 3 | Loot variety |
| 7 | `biome-library` · `…-batch-3` | Boss stages for `basement`, `crypt`, `vault` | 9 | Completes the 6 kits |
| 8 | `trap-library` · `…-batch-1` | Trap looks at lv1/10/25 + triggered (1 atlas) | 1 | Visible board progression |
| 9 | `fx-library` · `…-batch-2` | Loot-ceremony and state rows (`fx_loot_01`) | 1 | Win/lose ceremonies |
| 10 | `portrait-library` · `…-batch-1` | 3 champions + 6 lords (1 atlas) | 1 | Party intro and dungeon cards |
| 11–13 | `biome-library` · `…-batch-4..6` | 2 new biome kits per batch (6 images each), after Tommy confirms the IDs | 12 each | Theme cycle 6 → 12 |
| 14+ | `gear-library` · `…-batch-4+` | 48 icons per batch, rotating slots; upgraded `_lv50` / `_lv100` looks last | 3 each | Long-term collection |

Speculative items (consumables, relics, decor, overlays, card art, unique encounters) enter the roadmap only after Tommy approves them.

## 6. Engineering notes for Claude and Tommy (not ChatGPT's work)

1. **Merge dilution.** Hero gear is picked uniformly from the whole catalogue (`heroes.ts`), and a merge needs 3 copies of the same id and rarity (`actions.ts`). At 60 items duplicates are common. At 600 or more, 3-of-a-kind becomes rare and the Blacksmith's merge loop stalls. Before importing large gear batches, **Tommy should choose** between two options. (a) A bounded drop pool, for example about 60 items weighted by the dungeon's theme or band, rotating as you progress. This changes the drop rule but adds no item mechanic. (b) Allowing merges within a family. Claude recommends (a).
2. **Processing.** Claude extends the pipeline for `art-source/<library>/`: fx rows become per-effect strips, tile skins and gear are sliced to 128 px, and stages go to 960×640. Libraries are lazy-loaded per biome or batch, as with the character libraries.
3. New theme IDs, `flavor` or `family` fields on gear, upgraded looks and ceremonies each need small, separate code changes. They are tracked in the ledger when started.

---

## 7. Text requests bundled with this brief

Small narrative needs Claude has right now. ChatGPT delivers them on the Batch 1 branch.

1. **Monster employee first names.** Claude currently uses 60 placeholders (`MONSTER_NAMES` in `src/v04/engine/names.ts`).
   - Deliver `src/v04/content/names.json` as `{ "monsterFirstNames": [ 200 × "<≤ 12 chars>" ] }`.
   - Names are PG and goofy, unique, and not duplicates of `firstNames` in `adventurers.json`.
   - Mix grand-old-fashioned (Bartholomew), squelchy (Gloop) and aggressively ordinary (Brenda).
2. **Office staff quips.** One-line quips (≤ 70 chars), **3 per role**, for the 24 `office_staff` entries in `art-source/v05/monster-library/manifest.json`.
   - Deliver `src/v04/content/staff.json` as `{ "<staff id>": { "role": "<roleHint as given>", "lines": ["…","…","…"] } }`.
   - The ids and roles are listed in the prompt below.

---

## 8. Consolidated prompt for ChatGPT (copy everything inside the box)

Attach the reference images listed in section 1.1.

````text
You are the production artist and content writer for "Dungeon Architect" (repo NullableNinja/dungeon-architect), a
portrait mobile roguelite: you run a dungeon corporation whose monster employees defend a Monopoly-style raid board
against parties of adventurers. Tommy is creative director; Claude is lead developer and owns all code, mechanics,
numbers, processing and integration. Your earlier deliveries (v0.4 art and text, v0.5 art and text, the 216-look
character library and the 216-look monster library) are merged and live. Thank you; this is the next phase: a
long-term artwork library delivered in small batches. The full brief is docs/22_ART_PRODUCTION_BRIEF.md; everything
you need for BATCH 1 is below.

=====================================================================
STYLE (put the STYLE text in every image prompt)
=====================================================================
STYLE: "Layered papercraft diorama style: hand-cut cardstock shapes with slightly irregular angled edges, visible
stacked paper layers with small soft offset shadows, restrained cardstock grain, flat warm colors, upper-left key
light. Palette: parchment #F5E5C8, deep plum #362833, burgundy #77384A, terracotta #B66B47, goblin green #687343,
gold #E3AE50, ink #2C242B. No text, no letters, no numbers, no watermark, no border, no frame. Original design, not
resembling any existing game."
DIMENSIONAL: "Pronounced depth like the approved fireball and meteor effects: 3-6 clearly stacked cardstock layers,
each with a thin lighter bevel edge and a soft offset shadow; effects are built from cut-paper flames, shards,
ribbons and confetti, never airbrushed glow; translucency is thin lighter paper layers."
Match the attached references: art-source/v05/effects/fireball.webp and meteor.webp (effects), the v0.5 boards
(environments), the v0.4 sprites (characters), art-source/v04/icons/gear-weapons.webp (icon scale).
Element colours: fire = terracotta/orange/gold; ice = pale cyan/white with light plum shadow; shock = lemon-gold with
a white core; poison = goblin green/acid lime; bleed = burgundy/rose stylised paper droplets (no gore);
magic = plum/violet with gold sparks; physical = parchment/steel grey/gold.

=====================================================================
TIER RULES (apply to everything you make)
=====================================================================
- EXISTING = mechanics and IDs already in code. Never rename or invent IDs for them; use the exact IDs given.
- APPROVED-UPCOMING = art or catalogue expansion that plugs into existing mechanics with NO new rules. This is what
  you produce, in batch order. Manifest "tier": "approved-upcoming".
- SPECULATIVE = needs a new mechanic (consumables, relics, furniture, equipped overlays on characters, marketplace,
  new boss types). Do NOT produce unless Tommy asks; you may list ideas in NOTES.md.
- Rarity is drawn by code: make ONE illustration per item, never per rarity; no baked glows, frames or auras.
- Items are standalone icons, never overlays on characters.
- New art never requires new mechanics; you may suggest, Claude decides.

=====================================================================
BATCH 1: fx-library (5 atlases) + two small text files
=====================================================================
Branch: codex/art-fx-library-batch-1. Folder: art-source/fx-library/.

ATLAS RULES: each file is 1024x1536 TRANSPARENT WebP (RGBA), 4 columns x 6 rows of 256x256 cells, row-major cells
0-23 (cell = row*4 + column). ONE EFFECT PER ROW. No grid lines, nothing crossing a cell edge, ~12% padding (visible
content inside about 31..225 px of each cell; at minimum strictly inside 5..251), cell borders fully transparent,
unused cells exactly alpha 0. No characters drawn anywhere.
ROW KINDS:
- "projectile": cell 0 = projectile BODY pointing exactly RIGHT (0 degrees; code rotates it), centred; cell 1 = its
  TRAIL, brightest at the right and fading to the left (code overlaps it behind the body); cells 2-3 EMPTY.
- "impact": 4 frames: 0 contact flash (small), 1 peak burst (largest), 2 break-up, 3 fading wisps/debris. Centred,
  same centre point every frame. All 4 frames must differ.
- "loop": 4 frames that loop seamlessly (frame 3 flows into frame 0), same centre and scale. Status loops are
  OVERLAYS drawn to sit over a character's torso: about 70% of the cell, readable on top of any character, with no
  character drawn; light translucency (lighter paper layers) is welcome.

fx_skills_01.webp (evolved skill forms; the base forms already exist as single images)
  row 0 throwing_stars_evo_proj   projectile  Hazard Pay Stars: three spinning shuriken folded from hazard-striped
                                              gold-edged paper, small burgundy ribbon tails (they cause bleed)
  row 1 throwing_stars_evo_impact impact      stars thunk in; a burst of burgundy paper ribbons
  row 2 fireball_evo_proj         projectile  Inferno: bigger multi-layer fireball with orbiting embers
  row 3 fireball_evo_impact       impact      flame burst that splashes WIDE to both sides (it splashes onto other heroes)
  row 4 chain_lightning_evo_proj  projectile  Storm Front: thick zigzag bolt; the trail is a small paper storm cloud
  row 5 chain_lightning_evo_impact impact     bolt smashing through a cracking paper shield shape (it ignores defence)
fx_skills_02.webp
  row 0 ice_shard_evo_proj        projectile  Glacier: huge faceted glacier spike
  row 1 ice_shard_evo_impact      impact      wide frost burst freezing into an ice crust (it freezes the whole party)
  row 2 poison_cloud_evo_proj     projectile  Toxic Workplace: dense drifting toxic cloud with layered bubbles
  row 3 poison_cloud_evo_impact   impact      cloud billowing into ever more stacked layers (poison stacks)
  row 4 meteor_evo_proj           projectile  Extinction Event: enormous cracked meteor with molten seams, pointing right
  row 5 meteor_evo_impact         impact      crater blast with shockwave ring, then a ring of dizzy paper stars (stun)
fx_skills_03.webp
  row 0 paper_cut_evo_proj        projectile  Thousand Cuts: a dense flurry of many sharp paper slivers
  row 1 paper_cut_evo_impact      impact      sliver storm slicing past with small burgundy ribbon nicks
  row 2 arcane_memo_evo_proj      projectile  Mandatory Reading: thick enchanted memo binder with a glowing plum wax
                                              seal (no writing)
  row 3 arcane_memo_evo_impact    impact      binder bursts open; glowing pages wrap and press downward (attack down)
  row 4 combo_shatter             impact      an ice shell cracking apart with embers escaping (fire + ice combo)
  row 5 combo_chain_jump          impact      a short spark arc hopping left to right between two points (extra hop)
fx_combat_01.webp (generic, used by every fight)
  row 0 hit_spark                 impact      physical hit: parchment/gold starburst of paper slivers
  row 1 crit_burst                impact      larger gold/terracotta star burst with layered rays
  row 2 heal_sparkle              impact      rising green-gold four-point paper sparkles and leaf motes
  row 3 shield_bubble             loop        translucent layered paper hex dome, gentle shimmer
  row 4 ko_puff                   impact      knockout dust puff of grey cardstock clouds
  row 5 dodge_whoosh              impact      curved paper motion swoosh (a miss/dodge)
fx_status_01.webp (all loops, overlays on a character)
  row 0 status_burn               loop        small cut-paper flames licking upward from the bottom
  row 1 status_freeze             loop        frost crust and ice shards ringing the body, glinting
  row 2 status_shock              loop        crackling lemon-gold arcs flickering around
  row 3 status_poison             loop        green bubbles rising and popping
  row 4 status_bleed              loop        stylised burgundy paper droplets falling (PG, no gore)
  row 5 status_weaken             loop        a drooping plum paper ribbon spiralling downward (attack down)

MANIFEST: art-source/fx-library/manifest.json (valid JSON):
{ "schemaVersion": 1, "library": "fx-library",
  "purpose": "Animated papercraft combat effects; additive art, no new mechanics.",
  "frameWidth": 256, "frameHeight": 256, "facing": "right",
  "sheets": [ 5 x { "id": "fx_skills_01", "file": "fx_skills_01.webp", "batch": 1, "width": 1024, "height": 1536,
                    "columns": 4, "rows": 6, "frameWidth": 256, "frameHeight": 256, "entryCount": 6 } ],
  "entries": [ 30 x {
      "id": "<exact id above>", "name": "<display name <=28>", "sheetId": "<sheet id>", "row": <0-5>,
      "kind": "projectile|impact|loop", "tier": "approved-upcoming",
      "skillId": "<throwing_stars|fireball|chain_lightning|ice_shard|poison_cloud|meteor|paper_cut|arcane_memo or null>",
      "evolved": <true for *_evo_* else false>,
      "statusId": "<burn|freeze|shock|poison|bleed or null>",
      "combo": "<shatter|chain_jump or null>",
      "element": "<physical|magic|fire|ice|shock|poison>", "fps": <12 impacts, 8 loops, null projectiles>,
      "loop": <true for loops>, "anchor": "<center | torso for status_* and shield_bubble>",
      "frames": [ { "frame": 0, "cell": <n>, "x": <n%4*256>, "y": <floor(n/4)*256>, "width": 256, "height": 256,
                    "part": "<body|trail, projectiles only>" }, ... ] } ] }
Projectile entries list 2 frames (body, trail); impact and loop entries list 4. Use element "magic" for
status_weaken, "physical" for bleed, and the obvious element elsewhere.

VALIDATOR: art-source/fx-library/validate.py, modelled on art-source/v05/monster-library/validate.py (Pillow only,
run from the repo root, prints one "PASS: ..." line). It must assert: the 5 files exist, are 1024x1536 RGBA and
match the manifest, with no extra .webp; 30 unique ids exactly as listed; ids, skillIds and statusIds come from the
fixed lists above; every frame rect equals its cell; every used cell has visible content (alpha>40) strictly inside
5..251 px and transparent 1-px borders; projectile cells 2-3 and every other unused cell have max alpha 0; the frames
within each entry are not byte-identical.
ALSO: art-source/fx-library/README.md (gallery: each sheet inline, plus a table of rows) and NOTES.md (any
deviations; payload size).

=====================================================================
BATCH 1 TEXT (same branch): two NEW files
=====================================================================
T1. src/v04/content/names.json = { "monsterFirstNames": [ 200 unique strings, each <=12 chars ] }
    Monster employee first names: PG, goofy, original; a mix of grand-old-fashioned (Bartholomew), squelchy (Gloop)
    and aggressively ordinary (Brenda). Do not repeat the firstNames in src/v04/content/adventurers.json.
T2. src/v04/content/staff.json = { "<staff id>": { "role": "<role exactly as below>", "lines": [3 strings <=70 chars] }, ... }
    24 entries: one-line quips an office employee says (company map, manager cards, tavern). Office humour, PG.
    office_staff_a_01 Maintenance technician · a_02 Payroll clerk · a_03 Mailroom courier · a_04 Marketing caller ·
    a_05 Facilities security · a_06 HR recruiter · a_07 Forge worker · a_08 Janitor · a_09 Stockroom assistant ·
    a_10 Cafeteria chef · a_11 Medic · a_12 Parcel courier · office_staff_b_01 Records archivist · b_02 IT shaman ·
    b_03 Hospitality attendant · b_04 Finance manager · b_05 Benefits specialist · b_06 PR executive ·
    b_07 Cafeteria cook · b_08 Building inspector · b_09 Treasure appraiser · b_10 Alchemist ·
    b_11 Armor mail carrier · b_12 Executive assistant
    (keys are the full ids, e.g. "office_staff_b_02").

=====================================================================
DELIVERY RULES
=====================================================================
- Work only on branch codex/art-fx-library-batch-1, based on the latest default branch. Touch ONLY:
  art-source/fx-library/**, src/v04/content/names.json, src/v04/content/staff.json, ONE appended entry in
  PROJECT_LEDGER.md, and your own worklogs/codex/<change-id>.md. Commit the ledger entry and work log in the SAME
  commit as the files (AGENTS.md). Change id: YYYYMMDD-codex-art-fx-library-batch1-001.
- The ledger entry lists what was delivered, the validator's PASS line, the payload size and the deviations. Claim
  no milestone or approval; Tommy approves the art and Claude integrates it.
- Never edit code, tools, art-source/v04/**, art-source/v05/**, or any existing content JSON.
- Validate before committing: run validate.py, and check that both JSON files parse, that the counts are exact and
  that the string limits hold.
- If you cannot push, give Tommy one zip with the same folder structure.

=====================================================================
WRITING RULES (all text, now and in later batches)
=====================================================================
You may invent original names, descriptions and flavour text. Tone: absurd fantasy corporate satire played straight;
witty, warm, a little mischievous; PG-13 at most (no slurs, sexual content or gore). No third-party IP: do not
reference or parody other games, brands, franchises or real people. Respect every length limit (phone screen).

=====================================================================
AFTER BATCH 1 IS MERGED (do not start these yet; full specs in docs/22 sections 4-5)
=====================================================================
Batch 2 biome-library: battle + boss_mini/mid/final stages (1536x1024 opaque, side-on, clear lower 40% floor band,
  no characters) for sewer, foundry and tower -> art-source/biome-library/<themeId>/{battle,boss_mini,boss_mid,boss_final}.webp
Batch 3 biome-library: one tile-skin atlas per theme (1024x1024 4x4 transparent, top-down-ish themed slabs with the
  tile's emblem: cells 0 start, 1 minion_room, 2 trap, 3 vault, 4 campfire, 5 shrine, 6 build, 7 card_shrine,
  8 memo, 9 corridor, 10 mini gate, 11 mid gate, 12 final gate, 13 plain path, 14 corner path, 15 themed prop).
Batches 4-6 gear-library: 48 icons per batch (3 atlases of 1024x1024 4x4, transparent, 3/4 view, weapons diagonal
  with the grip lower-left), one slot per batch. IDs are <slot>_<family>_<NN> with slot weapon|armor|trinket (e.g.
  weapon_sword_wood_01). The 60 existing gear ids never change; families.json maps them into families. Alongside the
  icons, deliver art-source/gear-library/catalog.json: an array of rows
  { "id", "name" (<=28), "slot", "family", "statProfile" (a SUGGESTION from ATK, DEF, HP, MAG, RES, SPD, CRIT,
    CRITDMG, DODGE, ATK_SPD, HP_DEF, MAG_RES, GOLDFIND), "description" (<=110, deadpan absurd), "flavor" (<=90),
    "icon": { "sheet": "gear_weapon_01", "cell": 0-15 } }.
  Claude imports the rows into gear.json; you never edit gear.json.
Later: boss stages for basement/crypt/vault; trap upgrade looks (lv1/10/25 + triggered); loot-ceremony effects;
champion and dungeon-lord portraits; then new biome kits once Tommy confirms the new theme IDs.
````

---

## Claude's work in parallel
Claude carries on with v0.5 integration and playtesting. When each batch lands, Claude merges it, runs the library validator, extends processing (fx strips, tile and gear slicing, stage downscaling, lazy loading), wires the art by ID with fallbacks to the current art, and records the merge in the ledger. Tommy reviews each batch visually before the next one starts.
