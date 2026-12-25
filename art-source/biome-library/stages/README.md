# Battle stage library

Each delivered biome has four places for each fight kind. The manifest records the stage path, place, camera and measured floor band. Variant 1 points to the existing source where Doc 56 keeps it. New scenes are opaque 1536 × 1024 WebPs encoded at quality 90.

| Batch | Biome | Contact sheet |
|---|---|---|
| SC-1 | Basement | [16 scenes](contact_basement.webp) |
| SC-2 | Crypt Annex | [16 scenes](contact_crypt.webp) |
| SC-3 | Vault Division | [16 scenes](contact_vault.webp) |
| SC-4 | Sewer Services | [16 scenes](contact_sewer.webp) |
| SC-5 | Foundry Works | [16 scenes](contact_foundry.webp) |
| SC-6 | Arcane Tower | [16 scenes](contact_tower.webp) |
| SC-7 | Purgatory Postal Service | [16 scenes](contact_postal.webp) |
| SC-8 | Hell’s Kitchen | [16 scenes](contact_kitchen.webp) |

[Final-boss scene comparison](contact_all.webp)

The columns show `battle`, `boss_mini`, `boss_mid` and `boss_final`. Rows follow variant order. New scenes face a different wall, turn to a three-quarter view, and look through an opening or down a hall.

Run `python3 -I art-source/biome-library/stages/validate.py` with Pillow and NumPy installed to check the delivered library and rebuild its contact sheets. Use `--biome basement` to check a single delivered biome. The command verifies the scene matrix, source files, clear floor, measured horizons and thumbnail differences.

The files are source art for Claude’s stage processor. The engine’s choice of a persistent scene variant belongs to runtime integration.

The manifest records each original source path, place, camera and measured floor band. New scenes are opaque 1536 × 1024 WebPs encoded at quality 90.

| Batch | Biome | Contact sheet |
|---|---|---|
| ND-1 | Level B13 | [All 16 scenes](contact_parking.webp) |
| ND-2 | The Hold Line | [All 16 scenes](contact_callcentre.webp) |
| ND-3 | The Server Pits | [All 16 scenes](contact_servers.webp) |
| ND-4 | Inhuman Resources | [All 16 scenes](contact_hr.webp) |
| ND-5 | The Brand Pit | [All 16 scenes](contact_marketing.webp) |
| ND-6 | Hall of Litigation | [All 16 scenes](contact_legal.webp) |
| ND-7 | The Executive Floor | [All 16 scenes](contact_executive.webp) |

[Final-boss scene comparison](contact_all.webp). Its four columns follow variant order.

Run `python3 -I art-source/biome-library/stages/validate.py` with Pillow and NumPy to check the scene matrix, source files, clear floors, horizons and thumbnail differences. Add `--biome parking` to check a single biome. The command refreshes the contact sheets.

Doc 56 defines the source format. Doc 57 supplies the new dungeons and their camera briefs. Claude owns runtime variant selection.
