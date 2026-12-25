# 20261225-claude-chatgpt-int-ca1-001 — Competitor Analysis CA-1 art processed; the walk wears Undertow's panels

- Change ID: 20261225-claude-chatgpt-int-ca1-001
- Date: 2026-12-25 UTC. Actor: Claude (integration sub-agent). Branch `chatgpt-int`; not pushed.
- Task: queue item 18 CA-1 (doc 58 §15) wiring after merging #69 (base 6a32b1c; scope: `art-source/competitor-library/**`, ledger, Codex logs; validator PASS 21 files, 71 ids).

## What changed (exactly)
- `tools/process-v05-art.py`: new `competitor` step. Walk panels and secret rooms -> `stages/<biome>-walk_<n>.webp`, `stages/<biome>-secret.webp` (960×640 q80, the stage size the walk already draws); doors -> `competitor/<biome>_door.webp` (half size); CEO strip and bust -> `competitor/ceo_undertow*.webp`; 56 icons -> `competitor/<id>.webp` 128×128; the report kit at full size. Ids by kind in `artLibrary.json` `competitor`.
- `tools/bake-paper-outline.py`: the CEO strip (2 cells of 512) and bust get the 9/256 edge (doc 58 standing rules).
- `src/v04/ui/siteVisit/standIns.ts` (the only Site Visit file touched): `rooms.sewer` and `rooms.postal` now list the four walk panels; `secretRoom` is the sewer washroom; a new `art` map lists every other CA-1 id -> its runtime file for the screens to consume.
- New `tests/ca1-art-wiring.test.ts` (3 tests).

## Not wired yet (no seam in the stand-in table's consumers; for the lead with wave 2)
- Rival logos (the map pins and signs draw a CSS dot), map pin kit, Intel folder / Keycard / Shred / Merger seal, the 24 Intelligence Division nodes, the 8 day-track icons, the report kit (share card, Field Report header), the 8 Merger card icons, the Undertow CEO strip and bust (`ceo.art` is content), the doors. All are in `STAND_INS.art`.

## Evidence
- tsc 0; `tests/ca1-art-wiring.test.ts` 3 passed; bake check 614/614; competitor validator PASS.
- Screenshot at 390 × 844 (DSF 3): an Undertow visit on day 2 walks the Sluice Intake panel; the agent stands on the panel's floor band.

## Notes
- The game's department sign hangs about 20 css px above the panel's blank sign plate (siteVisit.css, not touched here).
- Creative: Delphine's navy and teal read dark on basalt; the baked edge helps. Codex's own piece-count and head-ratio estimates (98/87 pieces vs 110–160) are for creative review.
