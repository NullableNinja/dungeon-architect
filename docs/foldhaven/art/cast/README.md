# Foldhaven • Sprite review

**Draft artwork, 29 December 2026.** Claude owns game development. ChatGPT supplies graphics. Tommy reviews the visual direction. These drawings have no production approval.

[Browse the five poses](https://nullableninja.github.io/dungeon-architect/wireframes/enterprise/cast/index.html#dr01/idle) · [Open the bestiary](https://nullableninja.github.io/dungeon-architect/wireframes/enterprise/cast/bestiary.html) · [Download sprites](#download-the-sprites)

## Download the sprites

[Get all 910 sprites and the offline galleries](https://nullableninja.github.io/dungeon-architect/wireframes/enterprise/cast/bestiary.html#download) (26.1 MB). The gallery assembles the complete ZIP in your browser.

**Pick a smaller ZIP on GitHub** to download only the artwork you need. Each family below has ten designs with five poses each. The named cast and single-pose studies have their own downloads.

| Family · 50 WebPs | Family · 50 WebPs |
|---|---|
| [Bats](downloads/Foldhaven-Bat.zip?raw=true) | [Dragons](downloads/Foldhaven-Dragon.zip?raw=true) |
| [Goblins](downloads/Foldhaven-Goblin.zip?raw=true) | [Harpies](downloads/Foldhaven-Harpy.zip?raw=true) |
| [Humans](downloads/Foldhaven-Human.zip?raw=true) | [Imps](downloads/Foldhaven-Imp.zip?raw=true) |
| [Liches](downloads/Foldhaven-Lich.zip?raw=true) | [Mimics](downloads/Foldhaven-Mimic.zip?raw=true) |
| [Ogres](downloads/Foldhaven-Ogre.zip?raw=true) | [Orcs](downloads/Foldhaven-Orc.zip?raw=true) |
| [Skeletons](downloads/Foldhaven-Skeleton.zip?raw=true) | [Slimes](downloads/Foldhaven-Slime.zip?raw=true) |
| [Werewolves](downloads/Foldhaven-Werewolf.zip?raw=true) | [Zombies](downloads/Foldhaven-Zombie.zip?raw=true) |

- [Named cast · 110 WebPs](downloads/Foldhaven-Named.zip?raw=true) includes the 20 new characters plus Nell and Mox.
- [Bestiary · 100 WebPs](downloads/Foldhaven-Bestiary.zip?raw=true) includes one study per creature.

Extract any selection of these 16 archives into the same empty directory. They preserve the paths in the [manifest](manifest.json) and share no filenames. Each image is a 320 × 320 transparent WebP. [Checksums](SHA256SUMS) cover all 16 ZIPs and the three previews.

## Preview sheets

[Ten designs per family](Foldhaven-Lineup.png) · [Five poses](Foldhaven-Poses.png) · [Twelve creature studies](Foldhaven-Bestiary.png)

[![Dragons, mimics and werewolves in ten designs each](Foldhaven-Lineup.png)](Foldhaven-Lineup.png)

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

The gallery also works from a checkout. Open this directory's index.html or bestiary.html with its neighboring files intact. The complete ZIP includes both gallery pages, roster and field data, scene and font assets, and the same transparent WebPs as the smaller downloads. There is no game state.

## For Claude

[Manifest](manifest.json) lists stable review IDs, individual export names, checksums, source rectangles and placement inside each 320 × 320 frame. Paths under sprites/ and field/ are the same in both download formats. For example, sprites/dr05-victory.webp is Frostwing celebrating and field/f001.webp is the Mimic concept. The poses are idle, stride, skill, hit and victory. Recruits use a shared scale within each five-pose row and bottom alignment. Final contact points, facing and production IDs need review before import.

The 46 files in [sources](sources/) are raw drawing sheets. **Use the WebPs for review.** Several source sheets have background haze that was removed during export. The manifest records the alpha ramps for those sheets. Check ww03 and ww08 at full size for faint pale flecks near the scarf, clothing and glove. Check identity, costume, pose readability and scale in the intended scene before accepting any batch. The earlier sheet with the thick white outlines on Orla and Tarka was redrawn.

The open art queue includes additional monster families, adventurers, backgrounds, maps, board art and pop-up graphics. Use Claude's asset requirements and existing approved IDs to reconcile that queue. The rejected Slime & Steam and Defense tests are historical references only.
