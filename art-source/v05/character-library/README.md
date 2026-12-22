# Adventurer appearance library — 216 characters / 432 frames

Tommy requested 200–250 candidate character appearances in the approved left-facing, layered cardstock style, each with a couple of animation poses. This pack adds 18 transparent sprite atlases and a machine-readable [manifest](manifest.json). It is separate from the required eight full-resolution v0.5 hero variants.

## Integration contract

- Each sheet is 1024×1536 WebP: 4 columns × 6 rows, 256×256 cells. Each left/right adjacent pair is the same adventurer at rest and performing a class-specific action. Row-major cells 0–23, zero-based.
- Use manifest IDs as appearance IDs, never as new classes or personalities. Match classId, choose an appearance deterministically from a stable party/member seed, and persist the ID with the adventurer if appropriate. Existing runtime names and personality systems remain unchanged.
- Each pose faces left and shares scale and a foot baseline near y=225. Idle → action → idle is a two-pose combat loop; runtime tween, anticipation, hit flash, recoil and particle animation remain Claude’s responsibility. This is not a full multi-frame animation cycle.
- Slice on demand or use atlas source rectangles; do not preload every sheet or create 432 duplicate network requests. No new engine, balance, or gameplay content is implied by these appearance choices.
- Some variants share facial archetypes or related costumes across classes; identity is an appearance option, not a separate named fictional character. Small pose/style differences are deliberate.

## Class allocation

| Class | Paired appearances |
|---|---:|
| Knight | 29 |
| Mage | 29 |
| Cleric | 26 |
| Rogue | 26 |
| Ranger | 28 |
| Barbarian | 28 |
| Bard | 26 |
| Paladin | 24 |
| **Total** | **216** |

## Visual gallery

Each sheet is arranged in paired frames. Click to view at full size.

### Knight

| Sheet A | Sheet B |
|---|---|
| ![knight A](knight_a.webp) | ![knight B](knight_b.webp) |

### Mage

| Sheet A | Sheet B |
|---|---|
| ![mage A](mage_a.webp) | ![mage B](mage_b.webp) |

### Cleric

| Sheet A | Sheet B |
|---|---|
| ![cleric A](cleric_a.webp) | ![cleric B](cleric_b.webp) |

### Rogue

| Sheet A | Sheet B |
|---|---|
| ![rogue A](rogue_a.webp) | ![rogue B](rogue_b.webp) |

### Ranger

| Sheet A | Sheet B |
|---|---|
| ![ranger A](ranger_a.webp) | ![ranger B](ranger_b.webp) |

### Barbarian

| Sheet A | Sheet B |
|---|---|
| ![barbarian A](barbarian_a.webp) | ![barbarian B](barbarian_b.webp) |

### Bard

| Sheet A | Sheet B |
|---|---|
| ![bard A](bard_a.webp) | ![bard B](bard_b.webp) |

### Paladin

| Sheet A | Sheet B |
|---|---|
| ![paladin A](paladin_a.webp) | ![paladin B](paladin_b.webp) |

### Mixed-class alternate designs

| Sheet A | Sheet B |
|---|---|
| ![special A](special_a.webp) | ![special B](special_b.webp) |
