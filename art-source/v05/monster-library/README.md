# Dungeon employee appearance library — 216 appearances / 432 frames

Tommy requested 200–250 more candidate characters in the approved layered cardstock look, this time as dungeon monsters and employees. These 18 transparent WebP atlases provide 192 appearances mapped to the eight existing combat monster types and 24 optional office/support employee designs. See [manifest.json](manifest.json).

## Integration contract

- 4 columns × 6 rows per 1024×1536 atlas; 256×256 cells. Each adjacent pair is the same identity in its idle and action poses. All face right, toward the left-facing adventurers. Match the supplied source rectangles; stable foot/base position near y=225, scale paired across poses.
- The monsterId field maps 192 appearances to the existing src/v04/content/monsters.json IDs. Keep type/mechanics, identity and appearance separate; select deterministically from the relevant type by stable seed, retain a chosen appearance ID in saved recruits, and fall back to original v0.4 art if a sheet is missing. Never rebalance or invent a combat type from an appearance ID.
- Office staff entries have monsterId: null and visual roleHint. They are optional office, manager, recruitment, marketplace, or flavor art; not a new role or mechanically recruitable unit. Claude and Tommy decide runtime placement and whether to map them to a canonical manager.
- Two authored poses only (idle and action). Switch poses plus runtime tweens, hit flash, recoil, squash/stretch, impact particles, and class-specific FX at each combat speed. Staff work poses can animate portraits independently of combat. No full frame-by-frame sequences have been authored.
- Art has pronounced layered cut-cardstock facets and edge shadows, original designs and corporate fantasy props. Some variants share related forms/costumes, and tiny props or spell particles can vary between poses.
- Combined compressed atlas payload: 5,321,854 bytes (5.08 MiB). Lazy load/slice by sheet/type as with the adventurer library; do not eagerly load all 18 atlases.

## Allocation

| Existing monster type / optional art | Paired appearances |
|---|---:|
| Goblin Grunt | 24 |
| Slime Intern | 24 |
| Goblin Shaman | 24 |
| Skeleton Clerk | 24 |
| Mimic Accountant | 24 |
| Imp Marketing Rep | 24 |
| Ogre Bouncer | 24 |
| Spider HR | 24 |
| Optional office / support | 24 |
| **Total** | **216** |

## Visual gallery

### Goblin Grunt

| Sheet A | Sheet B |
|---|---|
| ![Goblin Grunt A](goblin_grunt_a.webp) | ![Goblin Grunt B](goblin_grunt_b.webp) |

### Slime Intern

| Sheet A | Sheet B |
|---|---|
| ![Slime Intern A](slime_intern_a.webp) | ![Slime Intern B](slime_intern_b.webp) |

### Goblin Shaman

| Sheet A | Sheet B |
|---|---|
| ![Goblin Shaman A](goblin_shaman_a.webp) | ![Goblin Shaman B](goblin_shaman_b.webp) |

### Skeleton Clerk

| Sheet A | Sheet B |
|---|---|
| ![Skeleton Clerk A](skeleton_clerk_a.webp) | ![Skeleton Clerk B](skeleton_clerk_b.webp) |

### Mimic Accountant

| Sheet A | Sheet B |
|---|---|
| ![Mimic Accountant A](mimic_accountant_a.webp) | ![Mimic Accountant B](mimic_accountant_b.webp) |

### Imp Marketing Rep

| Sheet A | Sheet B |
|---|---|
| ![Imp Marketing Rep A](imp_marketing_a.webp) | ![Imp Marketing Rep B](imp_marketing_b.webp) |

### Ogre Bouncer

| Sheet A | Sheet B |
|---|---|
| ![Ogre Bouncer A](ogre_bouncer_a.webp) | ![Ogre Bouncer B](ogre_bouncer_b.webp) |

### Spider HR

| Sheet A | Sheet B |
|---|---|
| ![Spider HR A](spider_hr_a.webp) | ![Spider HR B](spider_hr_b.webp) |

### Mixed dungeon office / support employees

| Sheet A | Sheet B |
|---|---|
| ![Office staff A](office_staff_a.webp) | ![Office staff B](office_staff_b.webp) |

## Verification

Run python art-source/v05/monster-library/validate.py from the repository root with Pillow installed. This checks source files and the existing monster catalog, not runtime behavior.
