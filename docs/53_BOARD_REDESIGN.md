# 53 — Board redesign: from a kids' ring to a diorama world (proposal)

**Status:** decided (§7.1); P1 and P2 built (§7.2, change 20261225-claude-board-build-001). Proposal built on v0.11.0 (local `v1-int`, 882a6cb).
**Prototypes:** [`docs/proposals/board/`](proposals/board/): four clickable pages, each self-contained at 390×844.
Open any `index.html` in a browser. Each page auto-rolls on a loop: roll, hop, land and a landing effect. Tap **Roll**
to roll yourself. **Auto** opens the autopilot pop-over; **1×** cycles the speed.
**Owner:** board designer and art director (Claude sub-agent). Package A owns the raid HUD around the board. This doc
owns the board itself and assumes A's HUD: a thin party strip, an autopilot pop-over, and the board on about 64–66% of
the screen.

> Tommy: "I want you to explore the boards in Capybara Go and Rogue Legends [...] there are several VERY distinct and
> sophisticated game boards and I'd like to get closer to that than these mickey mouse kids boards."
> "Not all of the boards are precisely a square, some of them are straight lines from one end to the other with diverging
> paths, some of them are other shapes."
> On roguelegend.io: "the screenshots on the home screen do it tremendous justice."

## 1. The answer in one screen

- **Why ours reads as a kids' board (§3).** It is one flat rectangle of 64 px circular stickers with thick primary-colour
  rings. It fills 35% of the screen, and **all eight biomes look identical**: theme09 greys the painted floors to 17%
  under a blue grid. Every dungeon from 1 to 40 tiles has the same shape. Nothing stands on the board and nothing is
  between the tiles.
- **What the reference boards do (§2).** The board is a *place*: a tilted, illustrated world. A narrow raised path of
  square slabs runs through it, with enemies, chests and shops standing **on** the tiles. Set dressing fills every pixel
  off the path. Path shapes differ from board to board, and the camera rides with the hero.
- **Four directions, prototyped (§5).** A **Diorama World** (Foundry, a loop round the forge). B **Long Run** (Crypt
  Annex, a straight run with branches and a lift). C **Blueprint Reveal** (Vault, switchbacks with ladders, under peeling
  fog). D **Bespoke Biome** (Postal sorting floor, two belt loops in a figure eight, true isometric). Each prototype also
  shows a different **board shape**.
- **Pick (§6):** **A as the platform, plus a library of board shapes (§4).** B's, C's and D's shapes become topologies
  inside A. D's bespoke set dressing is A's art pipeline. C's fog reveal is an optional layer for event and endless
  boards. Ship it behind a "Classic board" toggle, with a measured performance gate (§5.5).
- **Engine cost (§4.3).** The route is already a general graph (`links`, `walk`, `reachableTiles`, the Remodel
  adjacency and the fire code). Only the *generator* is ring-shaped. New shapes are a layout-generator change plus a
  `shape` field. They are not a rules rewrite.
- **Art (§8).** It is a ChatGPT-ready request in the doc 39/48 format. The pilot batch is the Foundry plus a shared kit;
  then the other HQ biomes; then the divisions.

![Today vs the four directions](proposals/board/screens/now-raid.webp)
![A](proposals/board/screens/a-diorama.webp) ![B](proposals/board/screens/b-long-run.webp) ![C](proposals/board/screens/c-blueprint.webp) ![D](proposals/board/screens/d-sorting-floor.webp)

## 2. Research: what I could verify

I can't watch videos or see store screenshots unless a page gives them as text. I did look at the seven roguelegend.io
home-page screenshots the lead downloaded
(`/tmp/claude-0/s/497567161513/scratchpad/redesign/roguelegend-site/`, shot-4 and montage-1 viewed). Anything marked
*inferred* or *general knowledge* was not checked in this session.

| Game | Verified (source) | Not verified / inferred |
|---|---|---|
| **Rogue Legend** (PocketHaven) | **Seen in the site screenshots:** a tilted 3/4 world per biome (forest, desert, castle). The path is a single-tile-wide strip of **raised square flagstones**, with visible thickness. It loops round a **central landmark** (a statue; on the desert board a giant boss stands in the middle). The desert path is **angular, not a square**. Enemies (skull blobs), chests, a shop stall, dice and a cage stand **on** tiles. Tiles carry engraved glyphs (arrows, "?") and soft tints. Set dressing (trees, bones, graves, hands from the ground, a castle) fills everything off the path. The HUD is one slim line. **App Store:** "As your hero moves across the board, different events unfold depending on where you land". Enemy, buff, negative, minigame, shop and special tiles. "Rogue Island" worlds ("Heliora", four maps), sagas ("Demonic Rift"), "Crimson Tower". "Stat tile % now shows correctly" (tiles show numbers). Review: "1 of 4 tilesets with the same mobs" (variety is the complaint). **FriendlyGameDev** (via search; the page itself was blocked): "roll-based closed maps or tile-based open maps featuring elite enemies and a final boss"; a westernised Heroll. | Camera behaviour, landing feedback and whether the camera follows. Only stills were seen. |
| **Heroll** (111%) | **SnappAttack:** "Every trip around takes you to a new floor", final floor 30, randomly generated board with traps and power-ups. **Store reviews (via search):** "slow animations" is the top complaint. | Board shape. |
| **Capybara Go!** (Habby) | **Event dice boards** (CapyCalc, Roonby, mturbogamer): a **30-tile loop**, lap bonus and milestone chests. A ×1/×3/×5 dice multiplier multiplies board rewards for that many dice. Tiles: extra dice, "card tiles award rewards for an entire row", minigame, jail, and a **goal tile that resets the board**. **Capy Grand Voyage** (CapyCalc): a **fog map** of four sea areas, each a linear chain of districts (81 in all). **Dungeon Dive** (Theria): floors, with 3 skill picks twice per floor. **Seal Battle**: damage milestones on a boss. **Underwater Adventure**: tile clearing that "reveals new paths downward". | The main chapters are day-by-day auto events, not a board (review summaries); I could not verify how they look. Board perspective and art. |
| **Monopoly Go** | **Narrative designer's portfolio:** the square grid is "constantly adapted to reflect the mobile game's seasonal themes". **Five landmarks upgraded five times** finish a board and move you to the next. NPCs "bring the theme to life". **Game Economist Consulting:** the piece "will sometimes enter bullet time before landing". | Camera and perspective. From general knowledge it is a tilted 3D board with the landmarks built in the middle; not verified here. |
| **Board Kings** | **LevelWinner (via search):** blank lots take a landmark, owned lots show buildings, plus chance, heist, minigame and travel tiles; "every board has its own theme". | Perspective. |
| **Dice Dreams** | **BlueStacks (via search):** dice-face icons (coins, jackpot, attack) feed building a kingdom; it is closer to a slot reel than a board. | Any board layout. |
| **Card Guardians** (Tapps) | **App Store:** kingdoms (dungeons, castles, forests, deserts) with "powerful bosses" at the end of each. A reviewer says "after every battle you either pick which enemy you fight". | Its map is inferred to be a branching node map (Slay-the-Spire-like); not seen. |

**Patterns worth taking (mechanics and structure only; never their names, art or look):**

1. **The board is a world, the path is a road through it.** The path is narrow and the world is wide. Tiles are a small
   share of the picture, and the landmark, boss and set dressing carry the biome.
2. **Things stand on tiles.** You read an enemy, chest or shop tile by its stand-up silhouette before any glyph or
   colour. That is why they read at a glance without a legend.
3. **Shape varies by board**: loops, angular runs and branches, all within one world. Variety is the players' complaint
   when it is missing ("1 of 4 tilesets").
4. **A tilted 3/4 camera** gives depth cheaply, and a near/far scale gives the board a horizon.
5. **Progress beyond the lap:** floors per lap (Heroll), board completion that moves you to the next board (Monopoly Go
   landmarks), a goal tile that resets the board, and fog maps that reveal as you go (Capybara Grand Voyage).
6. **Landing feel:** a slow-down just before landing (bullet time), big floating numbers, and a minimal HUD.
7. **Event boards are separate, themed boards** with their own currency and milestone chests. This connects to Tommy's
   uber bosses and endless mode.

## 3. Diagnosis: why ours reads as a "mickey mouse kids' board"

I measured the v0.11.0 production build at 390×844 with the golden saves. The raid screens are raid-roll, -fork, -memo,
-build and -pick; the biome boards are raid-roll with its dungeon's theme set to each biome, plus state-division for
Postal and Kitchen. The homes are 3h, 8h and 20h. Screens are in `/tmp/claude-0/s/497567161513/scratchpad/redesign/BOARD/`
(`cur-*.png`, `cur-biomes-sheet.png`).

| # | Finding | Evidence |
|---|---|---|
| 1 | **The board is a 300 px band, 35.5% of the screen** (y 316–616). It shows about 14 of 26 tiles; the camera only pans vertically. | `.v5-board-viewport` box on every raid save |
| 2 | **All eight biomes look the same.** theme09 turns the painted biome floor into a greyscale print at 17% opacity under a blue grid. Only the tiny icon inside each chit changes. | `theme09.css` §9 `.v5-plan-bg { filter: grayscale(1) …; opacity: .17 }`; `cur-biomes-sheet.png` |
| 3 | **One shape for every dungeon:** a rectangle perimeter plus two straight chords. It is derived only from the tile count, so dungeon 1 (24 tiles) and dungeon 13 (40) are the same picture. | `engine/board.ts` `perimeter()`, `boardLayout()` |
| 4 | **Uniform 64 px circular stickers** with thick saturated rings (red, teal, yellow-black hazard stripe). This is the "board game for kids" signal: primary colours, all the same size, all circles. | `v8b-chit`, `--chit-ring`, every chit 64 px |
| 5 | **Badge noise:** up to four overlapping badges per tile (category tag, step number with flag, desks "1/1", level). On a 64 px chit they crowd the art. | `cur-raid-roll-board.png` |
| 6 | **Good art is shrunk and boxed.** We own eight painted boards (640×960, already diorama-like) and 16 tiles per biome (HQ: top-down slabs; Postal and Kitchen: 3/4 iso blocks). They are squeezed into 40 px circles or faded out. | `src/v04/art/v05/boards`, `tiles` |
| 7 | **Nothing stands up.** Monsters are hidden inside room badges; the party token is the only upright thing. There is no depth, contact shadow or horizon. | |
| 8 | **No storytelling between tiles.** The corridors are dashed white SVG lines on a grid. | `.v5-plan-paths line` |
| 9 | **Boss rooms are sticky notes** in the middle of the ring. They cover the board's centre with small photos instead of being landmarks. | `.v5-plan-room` |
| 10 | **The fork** opens a modal (the Big Call) that hides the board at the one moment the route matters. Package A owns that card; on the board, the fork should show as two lit paths. | `cur-raid-fork.png` |

## 4. Board shapes (a topology library)

Board shape is a core requirement, not just art.

### 4.1 The shapes

| Shape | Picture | What it does to play | Prototype |
|---|---|---|---|
| **Loop round a landmark** | an organic ring (never a rectangle) round the biome's centrepiece, with 1–2 bridges across | Today's rules in a better picture. Each lap pays ticket gold and the party gets stronger per lap. The bridges are the forks. | **A** (Foundry) |
| **Long run + branches** | a straight-ish road from the lobby to the Heart's door, braided by 2–3 side branches that split and rejoin; a lift back to the lobby is the lap | Feels like a journey, with forks every few rolls. Branches can be longer and safer or shorter and deadlier. | **B** (Crypt Annex) |
| **Switchbacks + ladders** | the road zig-zags up the floor; ladders cut across a switchback | Classic "shortcut or the long way"; easy to read on a tall phone | **C** (Vault) |
| **Twin loops (figure eight)** | two loops meeting at a hub; the hub forks every lap | A new decision: keep them circling the deadly loop (no lap gold for you, no lap power for them) or let them through | **D** (Postal) |
| **Lanes** | 2–3 parallel lanes with crossover switches | Many small choices. Best with Auto-path. | — |
| **Spokes / maze** | a hub with looping spokes (no dead ends) | Exploration. Event boards only. | — |

### 4.2 Which dungeon gets which shape

Themes cycle every six HQ dungeons (`themeFor`). The shape should vary by **depth** as well as biome, so the second
Basement is not the first Basement again:

| Depth | Basement | Crypt | Vault | Sewer | Foundry | Tower |
|---|---|---|---|---|---|---|
| 1st visit (D1–D6) | loop round the boiler | long run (the annex corridor) | loop round the vault door | switchbacks (the canals) | loop round the forge | long run *upwards* (a climb) |
| 2nd visit (D7–D12) | switchbacks | long run + 3 braids | twin loops (two strongrooms) | lanes (three canals) | twin loops (two furnaces) | switchbacks up the stair |
| 3rd+ (D13+) | lanes | twin loops | long run | twin loops | lanes | long run + braids |

Divisions: **Postal** gets twin loops (inbound and outbound belts meeting at the sorter). **Kitchen** gets lanes (the
line stations, with the pass as the crossover). Event boards: **Deep Dive** (endless) is a long run that goes *down*
forever. **Hostile Takeover** (Tommy's uber boss) is a loop round a giant boss stand-up, paying a chest per damage
milestone. Both are proposals for the features team, listed here only so the shape library covers them.

### 4.3 What the engine supports today, and what each shape needs

**Today** (`engine/board.ts`, `franchise.ts`, `raid.ts`, `forkChoice.ts`, `redTape.ts`):
- `boardLayout(count, chordLength)` builds a ring of `count − 2×chordLength` tiles on a rectangle perimeter, plus two
  chords. Positions are derived; nothing about layout is saved except `d.chords`.
- `walk()`, `reachableTiles()`, Auto-path (`forkLandings`, `bestFork`), Red Tape (`nudgeLandings`), the Remodel
  adjacency (`graphOf`), synergies (one neighbour fires) and the **fire code** (`trapRows`) all work on **any directed
  graph** through `layout.links`.
- **Lap** = the move's path passes node 0 (`move()` in raid.ts). **Boss gates are alarm-timed by turn** (`gateAt`,
  `gatesFor`), not by position, so a shape never moves a boss fight.
- **Ring assumptions to remove:**
  - The "shortcut / outer" labels come from `layout.chords` in six places: RaidView, BigCall, RedTape, FloorPlan
    (twice: the boss-room bands and the dashed shortcut lines) and `newPlayer.ts`'s first-raid script.
  - Remodel's shareable layout codes (`franchise.ts`) carry `size` and `chords`, so they need `shape` too.
  - `plotTiles` in `boardLegibility.tsx` uses perimeter maths.
  - `reachable()` in raid.ts is a ring-only helper with no callers.

**Common change (P2, M, low risk):**
- Add `DungeonState.shape?: ShapeId`. Absent means `'ring'`, so every existing save is unchanged.
- `boardLayout(count, chordLength, shape)` dispatches to one generator per shape. A generator returns `pos` (world
  units), `links`, and `branches: { fork, join, nodes, label }`, with `chords` kept as an alias.
- Invariants, enforced by a new `checkLayout` test over every shape × tile count 24–40:
  - exactly `count` nodes;
  - node 0 is the lobby;
  - every node has out-degree ≥ 1;
  - every node is reachable from 0 and can reach 0;
  - fork out-degree ≤ 3.
- `branchLabel(layout, option)` replaces the six `chords` lookups. `saveGuard` and the layout code validate `shape`.
- A new shape changes slot adjacency, which changes synergies, the fire code and Remodel layouts. So **existing
  dungeons keep their ring.** New dungeons, and a free one-time "Renovate the floor plan" in Remodel, get the depth
  table's shape. This is Tommy's call (§7).

| Shape | Engine change on top of the common one | Effort | Risk |
|---|---|---|---|
| Loop round a landmark | positions only: a per-biome path template instead of the rectangle; same links | S | low |
| Long run + branches | spine + braids; the last node links to 0 (the lift is the lap, so lap counting is unchanged); the renderer animates the long jump | S–M | low. *Option:* a positional final boss at the end of the run is a **rules change** (alarm vs position), needs a simulator pass and Tommy's call |
| Switchbacks + ladders | generator only (ladders are branches) | S | low |
| Twin loops | the hub has two out-links every visit; laps only through the lobby loop | M | **medium**: lap gold and lap power shift when a player keeps parties in the far loop. Simulator pass per depth (Codex, `tools/sim/balance.ts`, REAL_PLAYER); Big Call frequency check |
| Lanes | crossovers every 3–4 tiles (not every tile) | M | **medium**: fork pacing by hand; default to Auto-path on lane boards or limit forks per lap |
| Spokes / maze | loops only (`walk` cannot leave a dead end) | L | medium–high; event boards only |

## 5. The four directions

The prototypes share one small board renderer: a world plane under a camera (tilt = `rotateX`, spin = `rotateZ`), flat
slabs on the plane, and paper stand-ups that always face the player. They also share one stand-in HUD of Package A's
weight: a 52 px top bar, a 50 px party strip, and a 112 px dock with Roll, an Auto pop-over, speed and ⋯. That leaves
the board about 75% of the screen under the overlays.

All of them use our art: the painted boards, biome tiles, trap art, monster and hero sprites, fx sheets, fonts and
palette. No art is invented.

Markers: a stop's category marker appears **only on the six tiles the roll can reach**, with the step number. The
marker shape is the cue: danger = a red square on its point, hero aid = a teal circle, loot = a gold rhombus, your
perk = a plum rounded square. The rest of the board stays a picture.

### 5.1 A — Diorama World (`proposals/board/a-diorama/`, Foundry, loop round the forge)

The painted Foundry floor becomes a **tilted papercraft model** (50°). A raised walkway of stone slabs loops round the
forge, and a three-stop **bridge crosses the glowing slag channel** (the fork). Monsters, traps and chests stand on their
tiles. The three boss rooms are stand-up buildings inside the loop, each with its boss beside the door; the Heart is at
the far end. Anvils, a slag cart and crates are set dressing. The camera follows the party, punches in on landing and
pans to the boss room on the alarm.

- **Play:** identical rules. The fork reads as two physical roads, and the reach markers show where 1–6 land.
- **HUD fit:** full-bleed. The board shows through Package A's overlays, and the camera keeps the party in the lower
  middle third, clear of the dock.
- **Accessibility:**
  - Tile types are told apart by silhouette (stand-up), marker shape and the long-press tooltip, in that order. Colour
    is only a fourth cue.
  - Stops measure about 50–65 px on screen at zoom 0.7 (the far rows shrink with perspective), above the 44 px target. The camera zooms in on the reachable tiles if a far row would fall under 48 px. A slab is a button with the same accessible
    names FloorPlan has today.
  - With reduced motion, the camera cuts instead of gliding.
- **Engineering:** M. CSS 3D on one plane, DOM stand-ups, and FloorPlan's props unchanged (token, reach, fork options,
  onTile, edit mode).
- **Risk:** performance (§5.5) and the Remodel editor (keep the flat plan for edit mode in P1).
- **Art:** the existing floors and tiles work today. Per-biome landmarks, boss-room façades, set dressing and floor
  decals make it sing (§8).

### 5.2 B — Long Run (`proposals/board/b-commute/`, Crypt Annex, entrance to the Heart)

Three stitched rooms run up a tall world: Reception, Records of the Dead, the Heart Annex. One corridor climbs from the
lobby to the Heart's door, and **three branches split off and rejoin**: one longer, one shorter, one wide detour. The
mini- and mid-boss rooms sit beside the route. A **lift** on the right carries the party back to the lobby; that ride
is the lap. A progress rail on the right shows the party against the three boss rooms. The camera looks ahead up the
corridor.

- **Play:** forks every few rolls; the lap is a visible event (the lift). Optionally the final boss is positional
  (needs Tommy's call).
- **HUD fit:** the board scrolls behind the overlays; the rail is 34 px.
- **Engineering:** S–M on top of A (same renderer, new generator).
- **Art:** the room floor needs a vertical-strip variant per biome. Today the same painted board repeats.

### 5.3 C — Blueprint Reveal (`proposals/board/c-blueprint/`, Vault, switchbacks with ladders)

The Vault's painted model lies **under the architect's blueprint**. Sheets peel back round the party and its next six
steps. Unseen stops are pencil outlines, and their monsters and boss rooms are hidden until the party is close. The road
zig-zags up five rows, and two **ladders** cut across a switchback (the forks). This is the most "Dungeon Architect" of
the four: the plan becomes real as the heroes trespass.

- **Play:** adds suspense: you see the route but not what is on it until it is near. Fits a Deep Dive or exploration
  event better than every raid, because in your own dungeon you already know what you built.
- **Engineering:** S on top of A (a fog grid of 40 cells and a reveal set).
- **Art:** a blueprint fog sheet and a peel edge (§8, kit).

### 5.4 D — Bespoke Biome (`proposals/board/d-sorting-floor/`, Postal sorting floor, figure eight)

**True isometric with pre-rendered iso sprites: no 3D transforms at all.** The board's shape *is* the biome. Two
conveyor loops (inbound and outbound) meet at the sorting hub, and the dungeon picks the belt every lap. The division's
existing iso tile blocks sit on the belt as stations. Boss rooms are the big machines inside each loop, and animated
belts run under the stops.

- **Play:** the figure eight adds the "keep them circling" decision (§4.3, medium risk).
- **Engineering:** S for the renderer (flat mode), M for the topology.
- **Risk:**
  - Every biome needs bespoke iso art to look this good.
  - In flat mode, painter's order is by z-index on each element.
  - The prototype's per-stop drop-shadow filters made it the slowest of the four (§5.5); bake the glow into the art
    instead.
- **Art:** the most per biome (iso floor kits); Postal and Kitchen already have iso tiles.

### 5.5 Performance (measured, but not on a phone)

The figures below are frames per second in this sandbox: headless Chromium with a software GPU on a shared, loaded CPU,
390×844 at DPR 2, over 6 s of auto-roll. **They are only good for comparing options with each other, not for predicting
a phone.**

| Build | fps | p50 / p95 frame (ms) |
|---|---|---|
| Current game raid (raid-roll, Auto-roll) | 36 | 16.7 / 83 |
| A as built (preserve-3d, about 270 elements, CSS drop-shadow outlines) | 12–30 (runs vary with machine load) | 33–67 / 67–200 |
| A, same run, **one 3D layer** (stand-ups flattened) | 48 | 16.7 / 33 |
| D as built (flat, per-stop drop-shadow filters) | 17 | 50 / 100 |

Conclusions for the build:
1. **Bake the white die-cut outline and glows into the art.** Per-element CSS `filter` is the biggest cost.
2. **Use one 3D layer.** Render the floor, walkway and slabs into one tilted plane (or one canvas texture per board).
   Project stand-ups in JS onto a 2D overlay instead of nesting 270 elements in `preserve-3d`.
3. **Write transforms only while moving.** The prototype already skips idle frames.
4. Cap DPR at 2.
5. **Gate:** ≥ 50 fps during a hop on a real mid-range Android (for example a Pixel 6a or Galaxy A54) and on a 4×
   CPU-throttled desktop with GPU. Below that, fall back to the flat mode (D's renderer, same art, tilt 0).

## 6. Recommendation: A, the Diorama World, with the shape library

- **Why A.**
  - It is the only direction that changes *every* board at once.
  - Most of the art is already top-down: six biome tile sets are top-down slabs and all eight floors are top-down
    paintings. Tilting the camera gives them depth without redrawing.
  - Division iso blocks work as stand-ups on plain slabs.
  - B's, C's and D's shapes run on A's renderer (proven: all four prototypes share it).
  - It matches the structure Tommy pointed at on roguelegend.io (a world, a path through it, things standing on tiles,
    a central landmark), in our papercraft infernal-office look.
- **Take from the others:** B's lift and progress rail; C's fog reveal for Deep Dive and event boards; D's flat
  renderer as the low-end fallback, and its bespoke shapes for divisions.
- **Keep:**
  - FloorPlan's accessible names and roles, and the raid's "Choose a corridor" group, so the e2e selectors in `tests/e2e/raid-actions.mjs` keep working.
  - The legend sheet, the long-press tooltip and the hope pips (now the reach markers).
  - A Settings toggle "Board: Diorama / Classic".

### 6.1 Implementation plan (phased; each phase ships on its own)

| Phase | Scope | Owner | Gate |
|---|---|---|---|
| **P0 decision** | Tommy picks the direction, the shape table and the existing-dungeon rule (§7) | Tommy | — |
| **P1 Board Stage** (≈1 burst) | New `ui/board/BoardStage.tsx` (one tilted plane, a 2D stand-up overlay, the camera), behind `prefs.board = 'diorama'` (default on for new players after the gate passes). Same props as FloorPlan; ring topology only, with a per-biome **path template** (organic loop) mapped from today's layout. Painted floors un-greyed on the raid board. Stand-ups from existing monster, trap and chest art. Boss rooms as stand-up buildings from the existing `<biome>-mini/mid/final` art. Reach markers on reachable tiles only. Landing punch and a slow-down just before landing. The Remodel editor keeps the flat plan. | Claude | vitest (projection maths; FloorPlan contract tests re-pointed); phone smoke 54/54; axe 0 serious; perf gate §5.5 on a device; 390×844 screenshots of every biome |
| **P2 Shapes** | `shape` field, generators, `checkLayout`, `branchLabel`, saveGuard; shapes by depth for new dungeons; "Renovate the floor plan" in Remodel | Claude (engine); Codex (simulator pass per shape, exploit probe on twin loops and lanes) | doc 44 guards green; LONG_GUARDS; golden saves round-trip unchanged |
| **P3 Biome kits** | the art batches in §8 wired in: floors, landmarks, boss façades, dressing, decals; per-biome camera presets (tilt, zoom, lead) | ChatGPT (art), Claude (wire) | `art-source/board-library/validate.py` PASS; screenshots looked at |
| **P4 Event boards** | Deep Dive (long run down, fog reveal), Hostile Takeover (loop round an uber boss, damage-milestone chests) | features team | own docs |

## 7. Decisions for Tommy

1. **Direction:** A as the platform (recommended), or another.
2. **Shapes by depth:** approve §4.2, or reassign.
3. **Existing dungeons:** do they keep their ring (recommended; their Remodel layouts and synergies depend on it), or
   are they reshaped on update?
4. **Long-run boards:** is the final boss **alarm-timed as today** (recommended for P2) or **at the end of the road**
   (a rules change: needs a simulator pass)?
5. **Classic toggle:** keep the flat board as an option (recommended: accessibility and low-end phones).

### 7.1 Tommy's answers (2026-12-25)

1. **Direction: a mix of A and B, by shape.** Loop-family shapes (loop round a landmark, twin loops, spokes) render in
   A's tilted diorama; run-family shapes (long run, long run + braids, switchbacks, lanes) render in B's following-camera
   road. C's fog stays for event and endless boards; D's flat isometric is the low-end fallback.
2. **Shapes by depth: lead's call (Tommy: "I just know that I want users to be able to do this and do it fairly
   easily").** §4.2 as written. Players can change a dungeon's shape themselves: Remodel gets "Renovate the floor plan"
   (pick any shape unlocked so far), then drag-and-drop editing (Package A).
3. **Existing dungeons are reshaped on update.** D1 (the Basement, the company's original office) keeps its ring; every
   other dungeon takes its §4.2 shape. A dungeon whose Remodel layout is replaced gets its Remodel spend (permits and
   gold) refunded, with an update note.
4. **Final boss by shape:** run-family boards put the final boss at the END of the road (a rule change: simulator pass
   and doc 44 guards); loop-family boards keep the alarm timer (turn-based, as today).
5. **Classic toggle: yes**, as a setting.

Art style: the board unifies heroes and monsters by standing **both** on the same cardboard stand base with the same
die-cut outline (§8 kit K1). That helps the mismatch Tommy raised, but the creative director owns the fix.

### 7.2 Build record: P2 engine and P1 Board Stage (20261225-claude-board-build-001)

**Engine (P2).** `DungeonState.shape` (optional; absent = the original ring). `board.ts` has one generator per shape
(`ring`, `loop`, `run`, `braids`, `switchbacks`, `lanes`, `twin`, `spokes`), `checkLayout` (exact slot count, no dead
ends, forks of at most 3 with a label each, every slot reachable from START and back, branches well formed, START and
slot 1 straight on, and on a run the Heart's door leads to START and no lap skips it), `branchLabel` (the six `chords`
lookups are gone), `trapRunsOn` and `roomSpots`. Every generator keeps slot i → i + 1 along the main road, so the lobby
rule and "slots in a row" still mean what they did.
- **Tiles.** `newDungeon(seed, n, now, shape = shapeFor(n))`: the same seeded bag as v0.5–v0.11 (same mix and counts).
  The ring and the loop share one route, so their boards are slot for slot the old ones; other shapes move only the
  traps that would break the fire code, deterministically from the seed. Every generated board passes `validateLayout`.
- **Shapes by depth:** §4.2 exactly (`DEPTH_SHAPES`); Dungeon 1 is the ring; Postal twin loops, Kitchen lanes.
- **Final boss by family (decision 4).** Loops keep the alarm. On a run the final gate is off the alarm: the Heart's
  door opens (mid-boss done) **3 turns before** the final alarm turn would ring (`RUN_DOOR.leadTurns`), and the next
  time the party reaches the end of the road it stops there and fights the Heart (`ev.step 'door'`). Until then the end
  of the road is the lift (the lap). At lead 0 runs played 1–2 turns longer and the dungeon won 5–9 points more at D4
  and D8; lead 3 puts the average Heart fight where the ring's alarm does.
- **Lap pacing.** A lap with coin-flip forks is about 0.58 × the slot count on the ring. Branch sizes scale with the
  board so every shape laps within about +5–20% of that (spokes excepted, event-only): first drafts lapped 30–80%
  slower, and the dungeon won 14–29 points more at D4 because heroes got less lap power.
- **Reshape on update (decision 3).** On load (`migrateBoardShapes`, idempotent): every dungeon without a shape takes
  its shape; HQ Dungeon 1 keeps the ring; a loop keeps its tiles and layout (same route). Others get the shape's
  standard plan: rooms and traps keep their levels, staff and temps and stances follow their rooms, extra traps take
  free corridors within the fire code. A replaced Remodel layout is refunded in full (component permits and gold,
  fit-out permits); staff of sold rooms go to the break room. A dungeon being raided waits for the next load. The
  update note ("Floor plans renovated") lists each dungeon and its refund until dismissed. Golden saves round-trip byte
  for byte; layout codes carry the route shape (a loop code still fits the ring).
- **Renovate the floor plan (decision 2).** `renovateFloorPlan(c, n, shape)`: any shape unlocked so far (the ring, the
  loop and the shapes of every depth opened, plus the division shapes); free; locked during a raid there; bought
  components are sold back at the Remodel rate (all permits, half the gold) and fit-outs stay, so it never undercuts a
  removal. A minimal Remodel panel (pick, read what comes back, confirm) for Package A to turn into drag and drop.

**Simulator pass** (REAL_PLAYER, `tools/sim/boardShapes.ts`; 4 seeds × 24 paired frontier raids = 96 raids per cell,
about ±5 points of noise; dungeon win %, Δ against the ring, and the raid's gold to the company):

| shape | D4 win (Δ) | D4 gold Δ | D8 win (Δ) | D8 gold Δ | D13 win (Δ) | D13 gold Δ | tickets vs ring (D4 / D8 / D13) |
|---|---|---|---|---|---|---|---|
| ring = loop | 39.6 | — | 70.8 | — | 82.3 | — | — |
| twin loops | 44.8 (+5.2) | +6.5% | 65.6 (−5.2) | −10.2% | 85.4 (+3.1) | +3.3% | +3% / −5% / +1% |
| spokes (event only) | 49.0 (+9.4) | +6.6% | 75.0 (+4.2) | +0.6% | 88.6 (+6.3) | +1.7% | −48% / −44% / −59% |
| long run | 53.1 (+13.5) | +19.1% | 71.9 (+1.1) | −0.8% | 85.4 (+3.1) | +1.1% | −17% / −21% / −27% |
| long run + braids | 54.2 (+14.6) | +24.0% | 71.9 (+1.1) | −3.4% | 88.6 (+6.3) | +4.1% | −15% / −18% / −25% |
| switchbacks | 45.8 (+6.2) | +5.6% | 74.0 (+3.2) | +2.4% | 85.4 (+3.1) | +1.9% | −21% / −17% / −19% |
| lanes | 40.6 (+1.0) | −2.7% | 71.9 (+1.1) | −3.1% | 83.3 (+1.0) | −0.5% | −15% / −13% / −14% |

- Twin loops and lanes, the two Tommy flagged: lanes are neutral on wins and −0.5 to −3% on gold (ticket gold −13 to
  −15%, made up by pots). Twin loops are within noise on wins (−5 to +5) and −10 to +6% on gold; tickets unchanged
  (the bridge keeps the lap short; coin-flip forks send the party round the far loop half the time).
- Run-family boards lap less (fewer ticket booths, less hero lap power), so they are a little easier: +13.5 and +14.6
  points at the D4 wall for the long runs (D4 itself is switchbacks, +6.2), within noise from D8. Watch item for Codex's
  economy pass.
- **The whole run** (20 h, 4 seeds, every board a ring vs the depth shapes): frontier 15, 15, 14, 16 vs 16, 15, 13, 15
  (mean 15.0 vs 14.75); win rate 65.2% vs 66.2%. **Every doc 44 guard holds: `LONG_GUARDS=1` 53/53**, no guard re-ruled.

**Renderer (P1).** `ui/board/BoardStage.tsx` takes FloorPlan's props. Settings › Board: Diorama (default for everyone)
or Classic (FloorPlan); every edit mode (the Remodel editor) keeps the flat plan. Loops render as A's tilted model
(46°), runs as B's road (42°) with a camera leading up it, a progress rail and the lift drawn as a dashed shaft.
- One 3D plane (the painted floor un-greyed, the walkway as an SVG with the biome's path art, the slabs with the tile
  art), memoised; a flat overlay of stand-ups (monsters on staffed rooms, trap art, vault chests, props, boss buildings
  with their boss) projected in JS through the same camera; nothing nests in preserve-3d and nothing has a CSS filter.
- A dead-zone camera: while the party stays near the middle the camera holds still, so a hop moves one element. No
  landing zoom punch (rescaling the plane re-rasterises it); a landing ring instead. Reduced motion cuts the camera,
  drops the hop arc and the ring.
- Every slot is a button (or named group) in the flat overlay, named exactly as FloorPlan names it (fork options add
  the corridor's name, which also shows on the board), at least 48 px; boss-room plates are the boss buttons, never
  scaled (12 px text, 44 px tall); markers (glyph shape + step number) only on reachable slots in a raid.
- **Frames per second** (`tests/e2e/board-fps-probe.mjs`, 20 h golden save and its frontier raid rebuilt as each shape,
  Auto-continue at 1×, 4× CPU, 390×844 DPR 2, headless Chromium with **no GPU**, a shared loaded CPU; median of 3 runs,
  whole board time / hop frames only):

| board | Diorama fps | Classic fps | Diorama hop fps | Classic hop fps |
|---|---|---|---|---|
| 20 h save, frontier D13 (lanes, the road) | 38 | 36 | 25 | 40 |
| 20 h, D13 as a loop (the diorama) | 25 | 52 | 33 | 54 |
| 20 h, D13 as a long run (the road) | 24 | 31 | 22 | 31 |

  Runs varied ±15 fps with machine load. In this sandbox the Diorama is at best level with Classic and up to half its
  frame rate during hops: with software compositing every frame redraws the perspective plane. **The §5.5 gate (≥ 50
  fps during a hop) is not met here and must be measured on a real mid-range Android (Pixel 6a / Galaxy A54 class) with
  a GPU** before anyone calls the Diorama ready; Classic stays one tap away in Settings.

**Open:** the device fps check; far rows of dense boards (40-slot loops, twin loops' far loop) still overlap their
48 px tap boxes; boss name plates can sit over a slab's marker; landmarks, bossroom façades and biome dressing wait for
the §8 art (today's tile art stands in); the fork is chosen on the board and in the fork bar, the Big Call stays Package
A's card; Package A's HUD will give the board more of the screen (it is still today's 300 px band).

## 8. Art request: board library (for ChatGPT / Codex)

**For ChatGPT / Codex.** Deliver this as three batches on branch `codex/board-art`, following AGENTS.md (ledger entry,
work log, validator PASS). Stay inside `art-source/board-library/**` plus `PROJECT_LEDGER.md` and your work log.
**Why:** doc 53 replaces the flat ring of stickers with a tilted papercraft diorama: a path of slabs through an
illustrated floor, with monsters, traps and landmarks standing up as paper cut-outs. The runtime tilts top-down art
with its camera, so **floors, slabs and decals are drawn straight top-down**, and **stand-ups are drawn in 3/4 front
view standing on a flat base line**. Before drawing anything, look at:
- `src/v04/art/v05/boards/*.webp` (the painted floors);
- `src/v04/art/v05/tiles/*.webp` (the biome tiles);
- `docs/proposals/board/screens/*.webp` and the four prototypes in `docs/proposals/board/`;
- `art-source/theme-library/`.

This batch has to sit next to them without looking like a different hand.

**Batches:**
- **BR-1, pilot:** the shared kit plus the Foundry.
- **BR-2:** Basement, Crypt, Vault, Sewer and Tower.
- **BR-3:** Postal and Kitchen.

Deliver BR-1 first and wait for review before starting BR-2.

### Standing rules
- **No text, letters or numerals in any image.** The game renders every word and number itself.
- Papercraft finish: cut cardstock and paper with visible layered edges, soft contact shadows baked only where stated,
  and restrained grain. Warm, cozy, a little spooky; never grim. Not glossy, not pixel art, not photographic, not
  low-poly 3D.
- **Stand-ups:**
  - Drawn 3/4 front view, lit from the upper left.
  - The object's base sits on the bottom of the canvas, with exactly 24 px of transparent margin below the lowest
    point and at least 12 px on the other sides.
  - Include a **3 px white die-cut outline** baked into the art; the runtime adds no CSS outline.
  - No cast shadow; the runtime draws a contact shadow.
- **Top-down pieces** (floors, slabs, decals): straight overhead, no perspective, no vanishing point. Light from the
  upper left.
- Palette (exact anchors; tints and shades allowed): page cream `#F8F1E3`, ink navy `#23304B`, ember/tomato `#D8401C`,
  teal `#23968B`, mustard `#EAAA25`, plum `#7B4799`, basalt `#3A2F2C`, lava glow `#FF8A2A`, kraft `#C89B6A`, manila
  `#E9CF8F`. Each biome adds its accent from the table below.
- Formats: WebP. **Lossless with alpha** for anything with transparency; **quality 82, no alpha** for opaque surfaces.
- **Tileable** files must tile seamlessly in the stated axes (check a 2×2 tiling before you commit).
- Sheets: every used cell keeps at least 12 px of fully transparent margin; unused cells are fully transparent.
- Review every file on cream `#F8F1E3` and on basalt `#3A2F2C`. Review stand-ups at 64 px and 160 px tall, and slabs at
  56 px: each must still read at the small size.

### A. Shared kit (BR-1): `art-source/board-library/kit/`

| # | id | file | size (px) | alpha | tile | what it is | where Claude wires it |
|---|---|---|---|---|---|---|---|
| K1 | `stand_base` | `kit/stand_base.webp` | 256×96 | yes | no | The cardboard foot every stand-up slots into: a folded kraft tab with a slit, seen 3/4 front, as wide as the canvas. Heroes and monsters both stand on it | `BoardStage` under every token and monster stand-up |
| K2 | `board_kit` | `kit/board_kit.webp` | 1024×512, 4×2 cells of 256 | yes | no | Stand-ups, row-major: 0 the **lift car** (a brass-and-kraft cage elevator); 1 a **signpost** with two blank arrow boards; 2 a **fork pennant** on a pin, blank; 3 a **rope stanchion pair** with a plum rope; 4 a blank **wet-floor cone**; 5 a **crossing switch lever** (a railway-style lever on a plate); 6 a **paper lantern on a post**; 7 a **mail chute mouth** (a brass funnel) | the lift (long run), forks and branch labels, lanes, decoration |
| K3 | `step_coin` | `kit/step_coin.webp` | 128×128 | yes | no | A blank brass disc with a raised rim, top-down. The runtime prints the step number on it | reach markers (1–6) |
| K4 | `fog_sheet` | `kit/fog_sheet.webp` | 512×512 | no | xy | Blueprint paper `#22548E`-ish with a faint white 32 px chalk grid and fibres; calmer than the theme blueprint | the reveal layer (direction C, Deep Dive) |
| K5 | `fog_peel` | `kit/fog_peel.webp` | 512×512 | yes | no | One top-left corner of a blueprint sheet curling up and tearing away (reverse side pale), top-down | the edge of each fog cell as it peels |

### B. Per biome (BR-1: foundry; BR-2: basement, crypt, vault, sewer, tower; BR-3: postal, kitchen): `art-source/board-library/<biome>/`

| # | id | file | size (px) | alpha | tile | what it is | where Claude wires it |
|---|---|---|---|---|---|---|---|
| B1 | `<biome>_floor` | `<biome>/floor.webp` | 1024×1024 | no | xy | Top-down floor material of the biome (see table) with sparse low-relief detail and nothing tall. **No path and no walls drawn**: the runtime lays the path | the diorama plane under the path |
| B2 | `<biome>_landmark` | `<biome>/landmark.webp` | 768×768 | yes | no | The biome's centrepiece as one big stand-up (see table) | the loop's centre, the run's end, the hub |
| B3 | `<biome>_bossrooms` | `<biome>/bossrooms.webp` | 1536×512, 3 cells of 512 | yes | no | Three boss-room **façades** as stand-ups, each with a dark open doorway in the middle, escalating in grandeur: cell 0 mini (a supervisor's office door), cell 1 mid (a management suite with banners), cell 2 final (the Heart's gate, a glowing heart above the door). The biome's materials | the three boss rooms on the board |
| B4 | `<biome>_slabs` | `<biome>/slabs.webp` | 1024×256, 4 cells of 256 | yes | no | Path slabs, top-down, square with a bevelled edge and a 10 px darker front lip: 0 plain, 1 worn and cracked, 2 **bridge** (planks or a grate over a gap), 3 **junction** (a slab with a brass inlay where the path splits) | the walkway between stops; forks |
| B5 | `<biome>_dressing` | `<biome>/dressing.webp` | 1024×1024, 4×4 cells of 256 | yes | no | 12 stand-up props of the biome (see table) in cells 0–11; cells 12–15 empty | scattered off the path (never on it) |
| B6 | `<biome>_decals` | `<biome>/decals.webp` | 1024×512, 4×2 cells of 256 | yes | no | Flat top-down floor decals: 0 a rug or mat, 1 a spill or puddle, 2 a scorch mark, 3 a painted floor arrow (no letters), 4 a drain grate, 5 a chalk circle, 6 a crack, 7 scattered paper sheets | breaking up the floor near the path |
| B7 *(BR-3 only)* | `<biome>_stops` | `<biome>/stops.webp` | 1024×1024, 4×4 cells of 256 | yes | no | Postal and Kitchen only: their 16 tile kinds as **top-down slabs**, matching the HQ biome tiles (`src/v04/art/v05/tiles/crypt-*.webp` style), in this order: build, campfire, card_shrine, corridor, final, memo, mid, mini, minion_room, path, shrine, start, trap, vault, plus postal `sorting`, `dead_letter` / kitchen `grill`, `walk_in` | the stops on division boards |

**Biome fill-ins:**

| biome | accent | floor (B1) | landmark (B2) | dressing (B5, 12 props) |
|---|---|---|---|---|
| basement | teal `#23968B` | riveted concrete slabs, pipe channels, damp patches | the **boiler**: a squat iron boiler with blank gauges, valves, a warm firebox glow | boiler valve wheel, mop bucket, stacked crates, pennant bunting on a pole, dripping pipe stand, lost hard hat on a stool, fuse box (blank), tool trolley, coiled hose, oil drum, rat-trap, notice board (blank papers) |
| crypt | plum `#7B4799` | purple flagstones, worn grave slabs set in the floor, moss in the joints | the **Great Filing Sarcophagus**: a stone sarcophagus with filing-cabinet drawers down its side, candles on top | coffin standing upright, candle stand, blank gravestone, urn shelf, cobwebbed in-tray, green lantern post, skull paperweight on a desk, bone pile, funeral wreath, card-index cabinet, raven on a perch, stone bench |
| vault | mustard `#EAAA25` | crimson-and-gold marble tiles, brass inlay lines | the **vault door**: a huge round door with a wheel handle, slightly ajar, gold glow | gold bar stack, coin sacks, velvet rope stanchions, ledger desk with lamp, wall of deposit boxes, balance scales, abacus, crown on a cushion, gem crate, money cart, piggy-bank safe, brass counting machine |
| sewer | teal `#23968B` | wet brick, a channel of green water, iron grates | the **cistern sluice**: a big sluice gate with a wheel and a waterfall | valve junction, grate, mossy barrel, plank bridge, ladder, lantern hook, rubber duck in a bucket, crate on a raft, pipe outlet with drip, warning cone, eel in a pail, mushroom cluster |
| foundry | lava `#FF8A2A` | riveted iron plates, a slag channel, soot | the **forge hearth**: a brick hearth with a roaring paper-flame fire and a chimney hood | anvil and bellows, slag cart on rails, crane hook on a chain, ingot stack, tool rack, crucible on a stand, coal pile, quench barrel, gear wheel, ladle, mould bench, safety-goggles hook |
| tower | plum `#7B4799` | starry indigo tiles, a brass compass rose inlay | the **orrery**: brass rings and paper planets on a plinth | telescope on a tripod, crystal cluster, bookshelf, blank star-chart easel, candelabra, rune stone (no letters), potion shelf, globe, hourglass, cauldron, owl on a perch, scroll rack |
| postal | teal `#23968B` | teal-grey sorting-hall boards, painted lane lines | the **sorting engine**: a big belted machine with pigeonholes and a pneumatic tube | pigeonhole rack, mail sacks, parcel stack, rubber-stamp rack, pneumatic tube end, letterbox, trolley, parcel scales, dead-letter bin, string spool, postbag hook, franking machine |
| kitchen | ember `#D8401C` | checkerboard red-and-cream tiles, grease spots | **the pass**: a long steel counter with heat lamps and plates | stockpot, walk-in door, spice rack, cleaver block, flour sacks, grill, tray trolley, veg crate, hanging pans, dish pile, mop and bucket, order-ticket rail (blank tickets) |

### Manifest: `art-source/board-library/manifest.json`
```json
{ "schemaVersion": 1,
  "entries": [
    { "id": "stand_base", "file": "kit/stand_base.webp", "kind": "kit", "width": 256, "height": 96, "alpha": true, "tile": "none" },
    { "id": "kit_lift_car", "file": "kit/board_kit.webp", "kind": "standup", "cell": 0, "x": 0, "y": 0, "width": 256, "height": 256, "alpha": true, "tile": "none" },
    { "id": "foundry_floor", "file": "foundry/floor.webp", "kind": "surface", "width": 1024, "height": 1024, "alpha": false, "tile": "xy" },
    { "id": "foundry_bossroom_final", "file": "foundry/bossrooms.webp", "kind": "standup", "cell": 2, "x": 1024, "y": 0, "width": 512, "height": 512, "alpha": true, "tile": "none" }
  ] }
```
- One entry per id. Sheet cells get one entry each:
  - `board_kit`: `kit_lift_car`, `kit_signpost`, `kit_pennant`, `kit_stanchions`, `kit_cone`, `kit_switch`,
    `kit_lantern`, `kit_chute`;
  - bossrooms: `<biome>_bossroom_mini|mid|final`;
  - slabs: `<biome>_slab_plain|worn|bridge|junction`;
  - dressing: `<biome>_prop_00`…`_11`, in the table's order;
  - decals: `<biome>_decal_rug|spill|scorch|arrow|grate|chalk|crack|papers`;
  - stops: `<biome>_stop_<tilekind>`.
- `kind` is one of `surface`, `standup`, `slab`, `decal`, `kit`; `tile` is one of `xy`, `none`.

### Validator: `art-source/board-library/validate.py`
- Model it on `art-source/theme-library/validate.py`.
- Run it with `python3 -I art-source/board-library/validate.py`. On success it prints one line starting `PASS:`.
- It checks:
  - every manifest id exists, files exist and sizes match;
  - alpha mode matches;
  - sheet cells keep the 12 px margin and used cells are not empty;
  - `tile: xy` files tile seamlessly (opposite edges: mean absolute difference under 6/255);
  - every `standup` has its lowest opaque row exactly 24 px above the cell bottom (±2);
  - no `standup` is wider than 92% of its cell.

### Also
- `README.md`: a gallery of every file on cream and on basalt, plus one **mock board per biome**: the floor tiled, a ring
  of slabs, the landmark, boss façades and props placed by hand, tilted by eye. This is your own check that the pieces
  belong together.
- `NOTES.md`: your QA notes (2×2 tiling checked, 64 px stand-up read, palette sampled, base lines measured).
- Do not touch `src/**`. Claude processes the library into the runtime.

### Copy-paste prompts

**Master style (paste first, once per session):**
> You are producing game art for "Dungeon Architect", a cozy-spooky mobile game about a demon company that runs
> dungeons like an office. The look is an **infernal company scrapbook in papercraft**: everything is cut cardstock and
> paper with visible layered edges, gentle paper grain, soft colour, and warm light from the upper left. Palette anchors:
> cream #F8F1E3, ink navy #23304B, ember #D8401C, teal #23968B, mustard #EAAA25, plum #7B4799, basalt #3A2F2C, lava
> #FF8A2A, kraft #C89B6A, manila #E9CF8F. Never glossy, photographic, pixel art or low-poly 3D. **No text, letters or
> numbers anywhere.** Match the attached reference tiles and boards exactly in hand, edge weight and saturation.
> (Attach: `src/v04/art/v05/boards/foundry.webp`, `src/v04/art/v05/tiles/foundry-trap.webp`, `foundry-final.webp`,
> `monsters/goblin_grunt_a_01.webp`.)

**B1 floor:**
> A seamless, tileable top-down floor texture for the **{biome}** of a papercraft dungeon office: {floor}. Seen straight
> from above with no perspective, no walls, no path and nothing taller than a coin. Low-relief paper layers only; a few
> small details, evenly spread so it tiles. 1024×1024, opaque. It must tile seamlessly left-right and top-bottom.

**B2 landmark:**
> One large papercraft stand-up of **{landmark}** for the {biome}, drawn in 3/4 front view as if cut from cardstock and
> standing on a table. Its flat base runs along the bottom; leave exactly 24 px transparent below it and at least 12 px
> on the other sides. A 3 px white die-cut outline around the whole silhouette. No cast shadow, transparent background,
> 768×768. Accent colour {accent}.

**B3 boss façades:**
> A sheet of three papercraft stand-up façades for the {biome}, each in a 512×512 cell on a transparent 1536×512 canvas.
> All are 3/4 front view with a dark open doorway in the centre and a 3 px white die-cut outline, base on the cell
> bottom with 24 px margin. Left: a supervisor's office door (modest). Middle: a management suite with two banners
> (grander). Right: the Heart's gate with a glowing paper heart above the door (grandest). {biome} materials, accent
> {accent}.

**B4 slabs:**
> A sheet of four top-down papercraft path slabs for the {biome}, each a square with a bevelled edge and a 10 px darker
> front lip, in a 256×256 cell on a transparent 1024×256 canvas: plain; worn and cracked; a bridge of planks or a grate
> over a gap; a junction slab with a brass inlay where a path splits. Straight overhead, no perspective.

**B5 dressing:**
> A 4×4 sheet (1024×1024, transparent, 256 px cells) of twelve small papercraft stand-up props for the {biome}, in
> cells 0–11, row-major: {dressing}. Each is 3/4 front view with a 3 px white die-cut outline, its base on the cell
> bottom with 24 px transparent margin and 12 px on the other sides. Leave cells 12–15 empty.

**B6 decals:**
> A 4×2 sheet (1024×512, transparent, 256 px cells) of flat top-down papercraft floor decals for the {biome}: a rug; a
> spill; a scorch mark; a painted floor arrow with no letters; a drain grate; a chalk circle; a crack; scattered paper
> sheets. Straight overhead, no perspective, no shadows.

**K1–K5:** use the table's "what it is" text after the master style, with the stand-up or top-down rules above.

**Sources:** Rogue Legend on the [App Store](https://apps.apple.com/us/app/rogue-legend-roguelike-rpg/id6754965520),
[roguelegend.io](https://roguelegend.io/) (home-page screenshots),
[FriendlyGameDev](https://friendlygamedev.com/game-reviews/rogue-legend/) (via a search summary) and
[game-solver](https://game-solver.com/rogue-legend-roguelike-rpg/). Heroll:
[SnappAttack](https://snappattack.com/2025/02/25/heroll-ios-snapp-review/). Capybara Go:
[CapyCalc Moonlit Roam](https://capycalc.nakfrg.com/moonlitroam/),
[CapyCalc Festival Tycoon](https://capycalc.nakfrg.com/festivaltycoon/),
[CapyCalc reference](https://capycalc.nakfrg.com/reference/),
[Roonby](https://roonby.com/2024/11/27/capybara-go-turkey-event-guide-tips-tricks/),
[mturbogamer](https://mturbogamer.com/2024/11/capybara-go-turkey-festival-event/) and
[Theria Games](https://theriagames.com/capybara-go/guides). Monopoly Go:
[John FP Lane](https://www.johnlanewritesagain.com/monopoly-go) and
[Game Economist Consulting](https://www.gameeconomistconsulting.com/how-to-create-the-monopoly-go-effect-in-google-sheets/).
Board Kings: [LevelWinner](https://www.levelwinner.com/board-kings-tips-cheats-strategy-guide/) (via search). Card
Guardians on the [App Store](https://apps.apple.com/us/app/card-guardians-deck-builder/id1566663161).
