# Bestiary art, batch B1 (doc 75 section 8, P1: 19 files)

**Status:** intake ready (stream A1, 2026-12-26). Revised the same day to fit E4's Bestiary room (`claude/v1-e4`) and E4b's dossier (`claude/v1-e4b`, which draws the frames, the poster and the accessories). The ids are the runtime file names the room loads, and each file replaces its placeholder on its own. The exact list is `spec.json`; this page is the brief. Style: doc 51 A1–A10, papercraft scrapbook. **No text or numerals in any image**, except the one allowed stamp word CONFIDENTIAL on the folder.

| Files | Size (px, 2×) | What |
|---|---|---|
| `frame_common` … `frame_mythic` (6) | 240 × 260, transparent | ART-B2: a polaroid frame for each grade. Common is kraft card, uncommon teal washi tape, rare a sky-blue map pin, epic a plum wax seal, legendary brass corners, mythic gold foil with an ember seal. The dossier draws the portrait in the window and lays the frame **over** it, so tape, pins and seals show on top. **The window `x 12, y 12, w 216, h 216` stays fully transparent**: decorate the 12 px sides and the 32 px bottom strip only. |
| `accessory_uncommon` … `accessory_mythic` (5) | 160 × 160, transparent | ART-B3: lanyard, enamel pin, wax seal, brass badge, ember crown, pinned on the polaroid's top-right corner, overlapping the frame edge by about 20%. They are stickers: paint them **without** the white die-cut edge and leave at least 6 px clear all round, because the pipeline bakes the edge. |
| `wing_crew`, `wing_grades`, `wing_visitors`, `wing_board`, `wing_sites` (5) | 256 × 256, transparent (runtime 128) | ART-B6: one picture per wing for its home card, shown at 64 px. Crew Files is a manila personnel folder, Grades a ledger with grade ribbons, Visitors a wanted poster on a cork board, The Board a boardroom chair and gavel, Sites a rolled blueprint. Same sticker rule, with 9 px clear. |
| `poster_paper` | 720 × 1040, opaque | ART-B7: wanted poster paper, drawn as a `cover` background behind the poster header. A quiet, aged surface with no words. |
| `folder_classified` | 256 × 256, transparent (runtime 216) | ART-B8: a closed folder for an entry not yet met, stamped CONFIDENTIAL. It is shown at 64 and 108 px. |
| `bio_frame` | 240 × 260, transparent | ART-B10: a gilt oil-portrait frame for a Lord's biography, laid over the portrait like the grade frames. **The window `x 12, y 12, w 216, h 216` stays fully clear.** |

**Delivery:**
- Masters go in `art-source/bestiary-library/<id>.png`, RGBA, at exactly the size above.
- `manifest.json` has `{"schemaVersion": 1, "library": "bestiary-library", "entries": [...]}`, with one entry per master in `spec.json` order: `{"file", "id", "frame": null, "w", "h", "batch": "B1", "edge", "window", "slice"}`, the values copied from the spec.
- Do not write runtime files; the art processor makes them in `src/v04/art/v05/bestiary/<id>.webp`.
- `python3 -I art-source/intake/validate_intake.py --library bestiary-library --batch B1` must print `PASS: 19 files`.

**Acceptance:** add a contact sheet `gallery/b1.webp` with each frame around a real monster portrait at 120 × 130, the wing pictures at 64 px, the poster paper behind a poster header at 390 px wide, and the folder at 64 and 108 px. Then open a PR from `codex/bestiary-b1` with a ledger entry and a work log.

> Copy-paste prompt: "Make Dungeon Architect's Bestiary art batch B1 exactly as `art-source/bestiary-library/README.md` and
> `spec.json` say (read doc 51 A1–A10 and doc 75 section 8 first). 19 RGBA PNG masters, the manifest, the validator PASS,
> the contact sheet, a PR from `codex/bestiary-b1`."
