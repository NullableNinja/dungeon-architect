# 20261225-codex-dungeon-executive-001

- Change ID: 20261225-codex-dungeon-executive-001
- Date: 2026-12-25 UTC
- Actor / role: Codex, queue item 15
- Task and branch: ND-7, `codex/dungeon-executive`
- Review base: `bb812bd`, Hall of Litigation
- Status: ready for creative review

## Work performed

Delivered the 27-file Doc 57 package for The Executive Floor. The six modular board files include the Corner Office, the three dark doorway façades, the two-axis marble and carpet plane, the slabs, 12 scene props and eight decals. The atlas keeps the 16 legacy tile slots. The 16 scenes follow the place names and camera families in Doc 57, with four original backdrops per fight kind. Lord Tarquin Gilt-Hornsby's source body strip faces right and uses a common y450 baseline. The two busts use a y228 baseline. The draft JSON supplies the exact approved name, title, Synergy and Delegation concepts, and two lines for every event. The two floor materials, muted gold and ember-lit sky unify the kit.

## Evidence

The 27 source files total 6,939,720 bytes. All scenes were checked at 390 px with two dark combatants. The highest foreground edge share is 2.796%, largest distance to the dominant measured horizon band is 21 px, and closest same-kind pair differs by 27.33/255. Measured horizons span y570–690. Reviewed floor repetition, board silhouettes and tiles on cream and basalt. Compared the character cutouts at 40, 75 and 160 px on both substrates and on the arena floor beside the game goblin and archdemon.

The style audit measured 1.45% gold at most and 75.4–75.8% fill height. It estimates 95 and 82 pieces for Tarquin's body poses, below the 110–160 target, and 14.31 fine detail in idle, slightly above the 10–14 target. The head-width heuristic returned 0.47 in idle and 0.61 in action, where the putter grip and extended arms affect its neck estimate. The style measurements are supplied for creative review. Both poses preserve the same character and read at display scale.

```text
python3 -I art-source/biome-library/stages/validate.py --biome executive
PASS: 16 battle-stage slots across 1 biome(s), floor bands, open floors, horizons, and variant differences.
python3 -I art-source/biome-library/stages/validate.py
PASS: 112 battle-stage slots across 7 biome(s), floor bands, open floors, horizons, and variant differences.
python3 -I art-source/board-library/validate.py
PASS: 7 biome board kit(s), 42 source WebPs, 203 IDs, 112 stand-ups, 28 empty cells, 7 repeatable surfaces.
python3 -I art-source/biome-library/validate.py
PASS: 15 theme kits; 46 source sheets; 271 entries; {'battle': 5, 'boss_mini': 8, 'boss_mid': 8, 'boss_final': 8, 'tile': 240, 'board': 2}; 2 division text bundles and 12 memos
python3 -I art-source/director-library/validate.py
PASS: 3 legacy Director atlases; 6 legacy Director IDs and portraits; 7 draft theme kit(s); 46 unique frames; 84 runtime event lines and 98 draft event lines.
```

The staged ledger guard and staged whitespace check exit 0. Claude owns runtime processing, variant selection and game copy integration. Runtime screenshots and device verification are pending integration.
