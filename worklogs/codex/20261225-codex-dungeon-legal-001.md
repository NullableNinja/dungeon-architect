# Hall of Litigation

- Change ID: 20261225-codex-dungeon-legal-001
- Date 2026-12-24 America/Chicago. Codex, queue item 15 ND-6, `codex/dungeon-legal`.
- Local base `91b66e28a74ad0d8cc1101e841d40a968b8df4a7`, ND-5 The Brand Pit. Ready for review.

## Delivered

- Six [board sources](../../art-source/board-library/legal/) with a repeatable navy-and-cream checked floor, the Infernal Contract, three boss façades and modular room details. [Dual backdrop gallery](../../art-source/board-library/gallery/legal.webp) and [composed diorama](../../art-source/board-library/gallery/legal-mock.webp). All 16 stand-ups have exact 24 px transparent foot rows.
- [The Crypt-order tile sheet](../../art-source/biome-library/legal/tiles.webp) has 16 square cards with 20 px clear margins. The 236,378-byte quality 88 WebP preserves the packed alpha after decoding. Reviewed at 28 and 56 px on cream and basalt.
- [Sixteen opaque battle stages](../../art-source/biome-library/stages/contact_legal.webp) cover the four places per kind in Doc 57. All four final rooms show an amber Heart and the 390 px composition leaves room for two silhouette stand-ins.
- [The Lord strip and bust and the supervisor bust](../../art-source/director-library/gallery/legal.webp) are supplied in clean alpha for the shared outline bake. Both Hexwrit poses end at visible y449. Mumsby takes the existing Mummy Records Clerk species. [Draft JSON](../../art-source/director-library/v1/legal.json) contains the approved cast names and draft dialogue. The source validator’s Lord-name limit permits the 33-character canonical name for this theme only.
- The 27 source files total 4,636,825 bytes. Earlier dungeon sources remain byte-identical.

## Verification

| Check | Result |
|---|---|
| `python3 -I art-source/biome-library/stages/validate.py --biome legal` | PASS, 16 slots, clear floors from y576 to y668, maximum horizon offset 22 px, maximum floor edge share 0.00478, minimum same-kind pair difference 20.48/255. |
| `python3 -I art-source/biome-library/stages/validate.py` | PASS, 96 cumulative scenes across six biomes. |
| `python3 -I art-source/board-library/validate.py` | PASS, 36 source WebPs, 174 IDs, 96 stand-ups and 6 repeatable surfaces. |
| `python3 -I art-source/biome-library/validate.py` | PASS, 14 theme kits, 45 sheets and 255 entries. |
| `python3 -I art-source/director-library/validate.py` | PASS, six draft kits, 42 unique frames and 84 draft lines. |
| Doc 51 character audit | Reviewed at 40, 75 and 160 px on cream, basalt and the court floor. Body fill 75.8%. Body fine detail measures 15.86–16.34 against the 10–14 target. Estimated bust piece counts reach 167 and 175 against 110–160. Gold rounds to 0%. The big hair and narrow collar give the automated head estimate 29.9% on the body cells. |
| `git diff --cached --check` and `python3 scripts/check_ledger.py --staged` | Clean. |

Claude owns the runtime processor, title rendering and playtesting. Merge the upstream dungeon topics in order before retargeting this PR. Keep the SC, BR and ND entries and regenerate the gallery when the shared library manifests are reconciled.
