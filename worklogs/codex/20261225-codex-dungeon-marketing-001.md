# 20261225-codex-dungeon-marketing-001

- Change ID: 20261225-codex-dungeon-marketing-001
- Date: 2026-12-25 America/Chicago.
- Actor and role: Codex, source asset production and QA.
- Task and branch: queue item 15 ND-5, `codex/dungeon-marketing`.
- Base: local ND-4 Inhuman Resources `6740b6a6bcbe260d8170edc01eebbd63f46f5897`. The stack includes Claude’s `90ffa21` approval.
- Status: source ready for review.

## Work performed

- Produced 27 [Doc 57](../../docs/57_NEW_DUNGEONS.md) sources, 4,662,667 B. Six modular board WebPs include ember-black tiles, the Hype Engine, three dark entrances, four slabs, twelve paper props and eight decals. The sixteen tile illustrations use the Crypt’s cell order.
- Authored sixteen original q90 RGB backgrounds. Four source sheets supplied the rooms, with unique paper sets across the battle, supervisor, management and Heart tiers. See [all scenes](../../art-source/biome-library/stages/contact_marketing.webp) and [briefs](../../art-source/biome-library/stages/MARKETING.md).
- Produced the right-facing idle/action strip and bust of Vicereine Spinwell Glossmaw, the Kip Hashtagg `imp_marketing` bust and their [draft dialogue](../../art-source/director-library/v1/marketing.json). The revised Director design gives Spinwell a coral face, short paper bob and tailored suit that distinguish her from the Crypt Director.
- Added records to all four source registries and proofs for board and character review.

## Evidence

- `python3 -I art-source/board-library/validate.py` passed for 5 board kits, 30 WebPs, 145 IDs, 80 stand-ups, 20 empty cells and 5 repeating surfaces. The new 16 stand-ups have 3 px warm-white cut edges, 24 lower transparent rows and alcoves that read at 64 and 160 px. [Board mock](../../art-source/board-library/gallery/marketing-mock.webp).
- `python3 -I art-source/biome-library/validate.py` passed for 13 theme kits, 44 source sheets and 239 entries. Reviewed all new tiles at 28 and 56 px on cream and basalt.
- `python3 -I art-source/biome-library/stages/validate.py` passed 80 stages over 5 biomes. The new floor bands start at y576–640. Maximum floor-edge share 0.0005; maximum horizon offset 16 px; nearest pair at 22.56/255. At 390 px two stand-in silhouettes fit every floor. Checked all four Hearts and the increase in scale from the supervisor and management rooms.
- `python3 -I art-source/director-library/validate.py` passed for 38 unique frames, 5 draft kits and 70 draft event lines. The two Director poses share scale and an exclusive bottom at y450. Reviewed the [character gallery](../../art-source/director-library/gallery/marketing.webp) and display proofs at 40, 75 and 160 px.
- `npm test -- --run tests/v05-art.test.ts tests/v07-directors.test.ts` passed 45/45; `python3 -m unittest discover -s tests -p test_art_processor.py` passed 4/4. `git diff --check` passed.

## Handoff

Integrate after ND-4. Claude owns D11/D24/D37+ board layouts, wiring of variants and Director balance. Runtime and physical-device checks are pending integration.

Ledger marker: `<!-- change: 20261225-codex-dungeon-marketing-001 -->`.
