# Foldhaven • Sprite review

**Draft artwork, 29 December 2026.** Claude owns game development. ChatGPT supplies graphics. Tommy reviews the visual direction. These drawings have no production approval.

[Browse the five poses](https://nullableninja.github.io/dungeon-architect/wireframes/enterprise/cast/index.html#dr01/idle) · [Open the bestiary](https://nullableninja.github.io/dungeon-architect/wireframes/enterprise/cast/bestiary.html) · [Get the offline ZIP](https://nullableninja.github.io/dungeon-architect/wireframes/enterprise/cast/bestiary.html#download)

## What is here

| Collection | Designs | Exports |
|---|---:|---:|
| Regular adventurers and monsters, 14 families | 140 | 700 |
| Additional named characters | 20 | 100 |
| Returning characters, Nell and Mox | 2 | 10 |
| Separate creature studies with a single pose | 100 | 100 |
| **Transparent WebPs** | | **910** |

The five-pose roster has 162 characters. Each regular family has five female and five male designs. The separate bestiary explores body types. Its 100 studies overlap some of those families and do not imply that every species has a complete roster. The two collections use different IDs. [Cast notes](CAST.md) cover the proposed named cast and [monster briefs](BESTIARY.md) explain what remains to explore.

## Inspect the artwork

Open the cast page, choose a species and tap a pose. Pin one design with Compare, then move to another. Try the size and background controls. Check edges on dark ink, bright paper and scene art. The hand poses deliberately leave equipped weapons off the puppets. Each pose is a still image. Timing, transitions, gameplay placement and final scale are open.

The gallery also works from a checkout. Open this directory's index.html or bestiary.html with its neighboring files intact. Use the bestiary download button for the offline gallery and individual images. The browser reconstructs the speed-optimized review packs locally. The ZIP contains the two gallery pages, roster and field data, scene and font assets, and original transparent WebP exports. There is no game state.

## For Claude

[Manifest](manifest.json) lists stable review IDs, individual export names, checksums, source rectangles and placement inside each 320 × 320 frame. Paths under sprites/ and field/ refer to the extracted ZIP. For example, sprites/dr05-victory.webp is Frostwing celebrating and field/f001.webp is the Mimic concept. The poses are idle, stride, skill, hit and victory. Recruits use a shared scale within each five-pose row and bottom alignment. Final contact points, facing and production IDs need review before import.

The 46 files in [sources](sources/) are raw drawing sheets. **Use the WebPs for review.** Several source sheets have background haze that was removed during export. The manifest records the alpha ramps for those sheets. Check ww03 and ww08 at full size for faint pale flecks near the scarf, clothing and glove. Check identity, costume, pose readability and scale in the intended scene before accepting any batch. The earlier sheet with the thick white outlines on Orla and Tarka was redrawn.

The open art queue includes additional monster families, adventurers, backgrounds, maps, board art and pop-up graphics. Use Claude's asset requirements and existing approved IDs to reconcile that queue. The rejected Slime & Steam and Defense tests are historical references only.
