# Gear library — inventory illustrations
First delivery (roadmap batch 4) adds 48 distinct weapons spanning 16 families with independent visual variants. Variant numbers do **not** denote rarity or gear level. Rarity stays in code.

| 01 — Humble | 02 — Refined | 03 — Grand |
|---|---|---|
| ![Weapon variants 01](gear_weapon_01.webp) | ![Weapon variants 02](gear_weapon_02.webp) | ![Weapon variants 03](gear_weapon_03.webp) |

Row-major families: sword_wood, sword_steel, axe, mace, hammer, dagger, spear, stationery, bow, crossbow, staff, wand, scepter, whip, fist, kitchen.

- [Catalogue](catalog.json) — 48 new item definitions, name, description, flavor, suggested stat profile, icon coordinates.
- [Family map](families.json) — all 60 legacy IDs preserved, grouped by slot and family; armor and trinket families are reserved for later art.
- [Manifest](manifest.json) — authoritative source sheet and cell rectangles.
- [Notes](NOTES.md) — decisions, visual QA and integration directions.

Validate from repo root: `python3 art-source/gear-library/validate.py` (Pillow). Claude owns merging item definitions into runtime gear, theme-weighted drop pool balance, rarity treatment, stat tuning and the art processor. This batch contains no runtime or save changes.

## Armor variants (roadmap batch 5)

| 01 — Humble | 02 — Refined | 03 — Grand |
|---|---|---|
| ![01](gear_armor_01.webp) | ![02](gear_armor_02.webp) | ![03](gear_armor_03.webp) |

Row-major families: helm, hat, hood, vest, coat, robe, cardigan, plate, cloak, boots, gauntlets, shield, apron, crown, goggles, suit.

## Trinket variants (roadmap batch 6)

| 01 — Humble | 02 — Refined | 03 — Grand |
|---|---|---|
| ![01](gear_trinket_01.webp) | ![02](gear_trinket_02.webp) | ![03](gear_trinket_03.webp) |

Row-major families: coin, mug, hourglass, lanyard, ring, amulet, stamp, abacus, clipboard, fan, inkwell, cufflinks, plant, jar, whistle, piggy_bank.
