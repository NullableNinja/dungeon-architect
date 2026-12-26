# Live events art, batch E1 (doc 72 section 11, the MVP slice: 31 files)

**Status:** intake ready (stream A1, 2026-12-26). The exact list is `spec.json`; this page is the brief. E1 covers what the doc 72 MVP needs: Shred Week with the Shredder, Today's Job, Fire Drill and Rain Check, and the finale. Later batches (E2 and up) will add the Party Floor, the Auditor, the scratch card, the Budget Wheel, season albums, die skins and the Vending Machine. Style: doc 51 A1–A10. **No text or numerals in any image.**

| Files | Size (px, 2×) | Runtime | What |
|---|---|---|---|
| `icon-brownie_point`, `-raffle_ticket`, `-ticket_stub`, `-swag_bag` (4) | 256 × 256, transparent | 128 | Row 1, the event currencies. These are stickers: paint them **without** the die-cut edge and leave at least 9 px clear all round, because the pipeline bakes the edge. |
| `sticker-confidential_bin`, `-party_invite`, `-receipt`, `-budget_line`, `-agenda_item` (5) | 256 × 256, transparent | 128 | Row 2, the board tile stickers. They must read at 22 px. Same edge rule as the icons. |
| `jackpot-big_bin`, `-punch_bowl`, `-filing_cabinet`, `-discretionary_fund`, `-podium` (5) | 256 × 256, transparent | 128 | Row 3, jackpot corner overlays on a 256 px tile cell, with the art in the top-right quarter. Same edge rule. |
| `shredder-machine` | 680 × 940, transparent | same | Row 4, the Shredder's front. Keep the peg board area (y 100–760) a plain plate, because the game draws the staples. |
| `shredder-mouth` | 176 × 48 | same | The feed slot. |
| `shredder-peg` | 32 × 16 | same | One staple peg. |
| `shredder-memo` | 48 × 48 | same | The crumpled memo ball (a sticker: same edge rule, 2 px clear). |
| `shredder-bin-1` … `-9` | 72 × 128 each | same | The nine bin cups, left to right (doc 72 §4.1, **jackpot at both edges**): Jackpot, Large, Medium, Small, Small, Small, Medium, Large, Jackpot. Frames 1 and 9 are the gold Jackpot cups. Mirrored cups must still differ a little (a dent, a label tab), because every frame must be distinct. |
| `banner-shred_week`, `-fire_drill`, `-rain_check` (3) | 1280 × 480, opaque | 640 × 240 | Row 10, key art banners. No words: the game writes the headline. |
| `finale-shred_week` | 1536 × 1024, opaque | 960 × 640 | Row 12, the Shred Week finale backdrop. |

**Delivery:**
- Masters go in `art-source/events-library/<stem>.png`, RGBA, at exactly the size above.
- `manifest.json` has `{"schemaVersion": 1, "library": "events-library", "entries": [...]}`, with one entry per master in `spec.json` order: `{"file", "id", "frame", "w", "h", "batch": "E1", "edge", "window", "slice"}`. `frame` is 1–9 for the bins and null elsewhere.
- Do not write runtime files.
- `python3 -I art-source/intake/validate_intake.py --library events-library --batch E1` must print `PASS: 31 files`.

**Acceptance:** add a contact sheet `gallery/e1.webp` with the icons at 128 and at 22 px, the stickers on a board tile, the Shredder assembled at 340 × 470 with its pegs and bins, and the banners and finale at runtime size. Then open a PR from `codex/events-e1` with a ledger entry and a work log.

> Copy-paste prompt: "Make Dungeon Architect's live events art batch E1 exactly as `art-source/events-library/README.md`
> and `spec.json` say (read doc 51 A1–A10 and doc 72 section 11 first). 31 RGBA PNG masters, the manifest, the
> validator PASS, the contact sheet, a PR from `codex/events-e1`."
