# Approved battle lineup

Five appearances use the approved 768 × 768 idle and action art in the battle arena. Each strip corresponds to an existing look ID.

| Character | Look | Visible height |
| --- | --- | ---: |
| Slime Intern | `slime_intern_a_01` | 190 px |
| Goblin Grunt | `goblin_grunt_a_01` | 295 px |
| Cleric | `cleric_a_01` | 420 px |
| Paladin | `paladin_a_01` | 420 px |
| Ogre Bouncer | `ogre_bouncer_a_01` | 590 px |

The individual idle masters are in `lineup/`. The approved battle strips are in `draft-strips/`, with idle at x0 and action at x768. Each visible shape is centered horizontally and its lower alpha bound is y720, exclusive. The battle strips include the approved idle mirrors for the paladin and ogre.

Run `python3 -I tools/process-v05-art.py` from the repository root. It validates the strips' identities and geometry and generates lossless RGBA WebPs in `src/v04/art/v05/lineup/`. The artwork carries its own thin dark contour. The existing white-edge bake targets the legacy art groups.

The battle renderer scales these five art surfaces to 150% around their floor anchor. Unmapped looks and sprites outside the arena use their existing assets. Check the generated pixels and both pose anchors with `python3 -I tests/test_character_lineup.py`.
