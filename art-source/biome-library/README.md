# Modular biome library

Batch 2 of the art roadmap (biome-library batch 1) fills the missing rooms and boss backdrops for Sewer Services, Foundry Works and Arcane Tower. These are reusable stage backgrounds, not baked-in paths or unique one-use dungeons. Existing board backdrops and original stage/fallback files are referenced, not duplicated or edited.

| Theme | Room battle | Mini-boss | Mid-boss | Dungeon Heart |
|---|---|---|---|---|
| Sewer Services | ![Battle](sewer/battle.webp) | ![Checkpoint](sewer/boss_mini.webp) | ![Escalation](sewer/boss_mid.webp) | ![Heart](sewer/boss_final.webp) |
| Foundry Works | ![Battle](foundry/battle.webp) | ![Checkpoint](foundry/boss_mini.webp) | ![Escalation](foundry/boss_mid.webp) | ![Heart](foundry/boss_final.webp) |
| Arcane Tower | ![Battle](tower/battle.webp) | ![Checkpoint](tower/boss_mini.webp) | ![Escalation](tower/boss_mid.webp) | ![Heart](tower/boss_final.webp) |

[Manifest](manifest.json) · [Production notes](NOTES.md) · [Validator](validate.py)

Run `python3 art-source/biome-library/validate.py` from repo root (Pillow required). Claude owns processing to 960×640 runtime assets, theme resolution, stage grounding and integration.

## Themed tile skins (roadmap batch 3)

All six use the same row-major order: start, minion_room, trap, vault, campfire, shrine, build, card_shrine, memo, corridor, mini, mid, final, path, corner, prop. The board layout remains dynamic; code supplies path and tile placement.

### Basement

![basement tiles](basement/tiles.webp)

### Crypt

![crypt tiles](crypt/tiles.webp)

### Vault

![vault tiles](vault/tiles.webp)

### Sewer

![sewer tiles](sewer/tiles.webp)

### Foundry

![foundry tiles](foundry/tiles.webp)

### Tower

![tower tiles](tower/tiles.webp)

## Remaining biome boss stages (roadmap batch 7)

The three original battle stages are retained. Each original theme now has a dedicated supervisor checkpoint, management antechamber, and Dungeon Heart chamber. All six established biome kits resolve to their own boss stages, rather than the three shared neutral fallbacks.

| Theme | Room battle (legacy) | Mini-boss | Mid-boss | Dungeon Heart |
|---|---|---|---|---|
| Basement | ![Battle](../v04/backgrounds/battle_basement.webp) | ![Checkpoint](basement/boss_mini.webp) | ![Antechamber](basement/boss_mid.webp) | ![Heart](basement/boss_final.webp) |
| Crypt Annex | ![Battle](../v04/backgrounds/battle_crypt.webp) | ![Checkpoint](crypt/boss_mini.webp) | ![Antechamber](crypt/boss_mid.webp) | ![Heart](crypt/boss_final.webp) |
| Vault Division | ![Battle](../v04/backgrounds/battle_vault.webp) | ![Checkpoint](vault/boss_mini.webp) | ![Antechamber](vault/boss_mid.webp) | ![Heart](vault/boss_final.webp) |

The new files are opaque 1536×1024 WebP backgrounds with continuous empty lower floors. The estimates in the manifest are guidance for integration and not physical hitboxes.

## Expansion Divisions (v0.7 D7)

The Postal and Kitchen boards use a flat walkway around a recessed scenery panel. Tile placement and route connections come from the live floor plan. Each atlas uses square cardstock slabs with raised emblems that fit the circular tile mask.

| Division | Board | Battle | Supervisor | Management | Dungeon Heart | Tiles |
|---|---|---|---|---|---|---|
| Purgatory Postal Service | ![Postal board](postal/board.webp) | ![Sorting room](postal/battle.webp) | ![Intake gate](postal/boss_mini.webp) | ![Dispatch antechamber](postal/boss_mid.webp) | ![Dead-letter cathedral](postal/boss_final.webp) | ![Postal tiles](postal/tiles.webp) |
| Hell’s Kitchen | ![Kitchen board](kitchen/board.webp) | ![Prep line](kitchen/battle.webp) | ![Tasting hatch](kitchen/boss_mini.webp) | ![Executive tasting room](kitchen/boss_mid.webp) | ![Heart oven](kitchen/boss_final.webp) | ![Kitchen tiles](kitchen/tiles.webp) |

Tiles 0–12 follow the existing common tile and boss gate order. Postal cells 13 and 14 contain `sorting` and `dead_letter`. Kitchen cells 13 and 14 contain `walk_in` and `grill`. Cell 15 is a plain path slab for both divisions. [Division copy](../../src/v04/content/divisions.json)
