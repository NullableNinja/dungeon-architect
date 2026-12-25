# Character pilot production notes

## Source and scale

- Used the seven references in [Doc 52 §1](../../docs/52_CHATGPT_V1_PACKAGE.md#1-character-pilot-queue-item-11-ready). The left-facing knight keeps the ponytail, sword and fleur-de-lis shield. The cleric keeps his curled moustache, leaf-crested hood and star mace. The ranger keeps her curls, leaf cloak, quiver and bow. Both paladin busts keep the swept blonde bun and laurel pauldron.
- Both atlases use lossless RGBA WebP and 256 px cells. All 12 full poses have their last opaque row at y225 and stand 190–191 px high. The two busts are 196 px high and cropped at y236. The full thrust blades fit inside the cell. The narrowest transparent margin is 13 px. The widest near-white share in a 3 px silhouette rim is 4.5%.
- The edited Mascot knight pair brings the main hair crown-to-chin proportion to about 46–47%. Its high ponytail extends the silhouette. The pale ash-blonde champion hair keeps the original bun and leaves the warm gold accents on the laurel, earring and clasp. The P-A bust uses ivory, navy and sky blue. The P-B bust keeps that palette with a rounder face and broader shoulder shapes.

## Display-size review

- Reviewed every pose at 40, 75 and 160 px on cream and basalt, with a simulated 9 px edge. The poses share a baseline and the class colors still distinguish the heroes at 40 px. The cleric's blessing diamond is clearest at 75 px and above.
- Compared both treatments with the shipped goblin and archdemon at 75 px on the existing Crypt stage in a static 390 px-wide composition. The 1600 px [comparison sheet](compare.webp) includes the current heroes, three shipped monsters and the champion busts. Claude will integrate them in a scratch build for the playable comparison.

## Measurements

Height and baseline are in source pixels. Gold-range coverage uses Doc 52's hue, saturation and value thresholds. Cool share measures green, teal and blue among saturated pixels. Fine detail and paper pieces use the Doc 51 audit methods.

| Cell | Height | Baseline | Gold-range pixels | Cool share | Fine detail | Paper pieces |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `pa_knight_a_01_idle` | 190 | 225 | 1.6% | 53.1% | 14.4 | 83 |
| `pa_knight_a_01_action` | 190 | 225 | 1.2% | 57.5% | 13.0 | 67 |
| `pb_knight_a_01_idle` | 190 | 225 | 1.5% | — | 9.6 | 89 |
| `pb_knight_a_01_action` | 190 | 225 | 1.5% | — | 9.4 | 87 |
| `pa_cleric_b_06_idle` | 190 | 225 | 2.3% | 36.2% | 17.9 | 107 |
| `pa_cleric_b_06_action` | 191 | 225 | 2.2% | 36.7% | 16.5 | 125 |
| `pb_cleric_b_06_idle` | 191 | 225 | 9.9% | — | 15.3 | 113 |
| `pb_cleric_b_06_action` | 191 | 225 | 10.5% | — | 13.8 | 100 |
| `pa_ranger_a_07_idle` | 191 | 225 | 1.6% | 36.0% | 14.5 | 50 |
| `pa_ranger_a_07_action` | 191 | 225 | 1.6% | 36.0% | 13.6 | 44 |
| `pb_ranger_a_07_idle` | 191 | 225 | 1.4% | — | 11.1 | 81 |
| `pb_ranger_a_07_action` | 191 | 225 | 1.2% | — | 12.2 | 92 |
| `pa_champion_paladin` | 196 | 236 | 2.0% | 30.8% | 12.3 | 135 |
| `pb_champion_paladin` | 196 | 236 | 2.0% | — | 9.6 | 130 |

The cleric's P-B mustard garment contributes to the 9.9–10.5% gold-range reading. The hue measurement counts cloth as well as trim. The cleric has higher fine detail than the 10–13 target. Several knight and ranger cells have fewer connected paper pieces than the style target. The audit's narrowest-row head estimate also varies with the raised bow, hood and shield. These measurements accompany the visual pilot for Tommy's choice.
