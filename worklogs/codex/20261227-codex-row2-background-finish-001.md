# 20261227-codex-row2-background-finish-001

- Change ID: 20261227-codex-row2-background-finish-001
- Date: 2026-12-27 UTC
- Actor: Codex, stage paint and art validation
- Branch: `codex/row2-background-finish`
- Status: ready for Claude’s review

## Scope and base

The follow-up targets [#110](https://github.com/NullableNinja/dungeon-architect/pull/110) at `74f9762b`, which carries the A1 review at `86434d2f`. Verified `claude/v1-build` at `c6a3b4e9`. The topic keeps the reviewed background ancestry so GitHub shows the finishing changes alone. Retarget after the predecessor chain reaches the integration branch.

The requested work follows [Claude’s A1 art review](../claude/20261227-claude-v1-a1-033.md).

## Finish

The five ImageGen cardstock plates use softly layered flagstones. Each of the 25 openings uses its biome’s palette with room-specific lightness. The texture was registered to the existing actor floor rows. Compositing preserves pixels above the floor band before encoding, apart from the localized Basement clock-face edit.

| Biome | Floor palette | Prior hue spread | Revised hue spread | Closest scene pair |
|---|---|---:|---:|---:|
| Basement | Smoked brown | 26.00° | 0.33° | 24.03/255 |
| Crypt | Cool plum | 58.93° | 1.81° | 23.92/255 |
| Vault | Muted wine | 135.10° | 0.34° | 22.05/255 |
| Sewer | Ash violet | 175.46° | 3.71° | 22.01/255 |
| Foundry | Cinder brown | 165.27° | 1.45° | 22.23/255 |

Floor luminance standard deviation increased from 0.96–6.20 to 8.38–9.06 on the 0–255 scale. The maximum strong-edge share is 0.0287% and the furthest strongest band is 14 px from its registered floor row. The Basement Heart’s connected red silhouette grew from 170 × 140 to 253 × 196 source px and gained 82% area. The sculptural folds sit inside the existing payroll-clock clip and above the chute and card slot.

## Receipts

- The exact `art-source/biome-library/stages/validate.py` passed 240 stage slots across 15 biomes in a source view. Its 11 inherited horizon-estimate notes refer to unchanged legacy images. The official art writers checked 160 distinct output slots across the five biomes and compiled the exact 25 changed RGB 960 × 640 WebPs.
- Chromium at 390 × 844 loaded the installed `vault-battle-v2` asset from Dungeon 3’s staffed room 21, seed `row2-finish-vault:0`, and the installed `basement-boss_final-v3` asset from the Dungeon 1 payroll-clerk final gate fixture. The Heart receipt captures an attack animation. Served hashes match the checkout. Both before/after pairs are pixel-identical outside the arena.
- The source stage manifest and `src/v04/engine/artLibrary.json` retain their exact #110 bytes, including runtime IDs and floor registration. The five biome contact sheets and the shared final-gate sheet were regenerated from the revised art.
