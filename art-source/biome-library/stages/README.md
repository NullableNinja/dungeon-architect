# Battle stage library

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
