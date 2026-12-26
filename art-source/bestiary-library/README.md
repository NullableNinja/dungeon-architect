# Bestiary art, batch B1 (doc 75 section 8, P1: 19 files)

**Status:** intake ready (stream A1, 2026-12-26). The exact list is `spec.json`; this page is the brief. Style: doc 51 A1–A10, papercraft scrapbook. **No text or numerals in any image**, except the one allowed stamp word CONFIDENTIAL on the folder.

| Files | Size (px, 2×) | What |
|---|---|---|
| `grade-frame-common` … `grade-frame-mythic` (6) | 320 × 320, transparent | ART-B2: a portrait frame for each grade. Common is kraft card, uncommon teal washi tape, rare a sky-blue map pin, epic a plum wax seal, legendary brass corners, mythic gold foil with an ember seal. **The window `x 40, y 40, w 240, h 240` stays fully clear** (the monster shows through). The ring is paper, at least 40 px wide. |
| `grade-accessory-uncommon` … `-mythic` (5) | 160 × 160, transparent | ART-B3: lanyard, enamel pin, wax seal, brass badge, ember crown. The game pins each on the frame's top-right corner. They are stickers: paint them **without** the white die-cut edge and leave at least 7 px clear all round, because the pipeline bakes the edge. |
| `page-frame-crew`, `-grades`, `-visitors`, `-board`, `-sites` (5) | 720 × 1280, opaque | ART-B6: one page backdrop per wing. Crew Files is a manila folder, Grades a ledger, Visitors a cork board, The Board boardroom panelling, Sites a blueprint. **9-slice, with a 96 px border**: the decorated edge stays inside 96 px of each side, and the middle is a quiet surface that stretches. |
| `wanted-poster` | 720 × 1040, transparent | ART-B7: wanted poster paper with torn edges. It has no words (the game writes them) and is 9-slice with a 96 px border. |
| `classified-folder` | 320 × 320, transparent | ART-B8: a closed folder for an entry not yet met, stamped CONFIDENTIAL. |
| `board-bio-frame` | 320 × 400, transparent | ART-B10: a gilt oil-portrait frame for a Lord's biography. **The window `x 40, y 40, w 240, h 320` stays fully clear.** |

**Delivery:**
- Masters go in `art-source/bestiary-library/<id>.png`, RGBA, at exactly the size above.
- `manifest.json` has `{"schemaVersion": 1, "library": "bestiary-library", "entries": [...]}`, with one entry per master in `spec.json` order: `{"file", "id", "frame": null, "w", "h", "batch": "B1", "edge", "window", "slice"}`, the values copied from the spec.
- Do not write runtime files; the art processor makes them.
- `python3 -I art-source/intake/validate_intake.py --library bestiary-library --batch B1` must print `PASS: 19 files`.

**Acceptance:** add a contact sheet `gallery/b1.webp`, with each frame around a real monster portrait and each page frame stretched to 390 × 844 and to 390 × 600. Then open a PR from `codex/bestiary-b1` with a ledger entry and a work log.

> Copy-paste prompt: "Make Dungeon Architect's Bestiary art batch B1 exactly as `art-source/bestiary-library/README.md` and
> `spec.json` say (read doc 51 A1–A10 and doc 75 section 8 first). 19 RGBA PNG masters, the manifest, the validator PASS,
> the contact sheet, a PR from `codex/bestiary-b1`."
