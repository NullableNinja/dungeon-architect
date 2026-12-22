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
