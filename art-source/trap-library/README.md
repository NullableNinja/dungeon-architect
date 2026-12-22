# Trap art library

Roadmap Batch 8 adds a shared board atlas for the six existing trap types. Each row has three static upgrade looks and one separate discharge overlay, all viewed from above at the same three-quarter angle.

## Gallery

![Trap progression atlas with six rows and four columns](traps_levels_01.webp)

| Row | Trap | Level 1 | Level 10 | Level 25 | Trigger overlay |
|---:|---|---:|---:|---:|---:|
| 0 | `spikes` | 0 | 1 | 2 | 3 |
| 1 | `fire_jet` | 4 | 5 | 6 | 7 |
| 2 | `ice_floor` | 8 | 9 | 10 | 11 |
| 3 | `lightning_rod` | 12 | 13 | 14 | 15 |
| 4 | `poison_gas` | 16 | 17 | 18 | 19 |
| 5 | `net` | 20 | 21 | 22 | 23 |

## Integration

Use the [manifest](manifest.json) for 256 px cell rectangles. The intended runtime size is 128 px per cell. For the resting sprite, choose the highest eligible level look from `lv1`, `lv10`, and `lv25`. When the trap fires, composite its `triggered` sprite over the resting look and play the appropriate existing combat effect. Its `minLevel` is `1` because every upgrade tier can trigger. The 24 cells are separate sprites for a centered board anchor.

Run `python3 art-source/trap-library/validate.py` from the repository root with Pillow installed.
