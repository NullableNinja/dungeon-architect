# v0.4 Monster Crew — source art handoff (partial)

DEC-037. Claude owns runtime art slicing, compression, UI and animation. These are source illustrations, not an animation atlas. Use the stable file stems as IDs. The handoff permits WebP q90; all delivered images use `.webp` instead of `.png`, with genuine alpha for cutouts. No old v0.3 assets were substituted.

## Currently delivered (14 of 30)
- Eight original monster crew sprites, `monsters/<id>.webp`, 1024×1024, facing right. Visible alpha bounds were normalized to about 70% height and 88% bottom using mechanical canvas sizing; subtle contact shadows/low-alpha edge pixels may remain. All checked visually as a group.
- Three battle scenes, `backgrounds/battle_{basement,crypt,vault}.webp`, 1536×1024, opaque. Lower floor band is empty for fighters.
- Three building scenes, `backgrounds/bg_{tavern,blacksmith,company}.webp`, 1024×1536, opaque and calmer upper area for title. Tavern includes barkeep only.

## Pending
11 adventurer/champion sprites and five icon sheets. First drafts exist but were rejected for stylistic drift and/or alpha/grid issues; revising before shipping. No final runtime scale/animation/mobile UI check here.
