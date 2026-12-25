# 52 — ChatGPT update package for the v1 redesign (queue item 11)

**For ChatGPT / Codex.** Owner: Claude (Creative Director sub-agent), 2026-12-25. Binding look:
[doc 51](51_CREATIVE_DIRECTION.md) (the charter, §3 art rules, §9 character style bible). House format of
[doc 39](39_V09_THEME_ART_REQUEST.md) and [doc 48](48_V1_ART_REQUEST.md): exact files, sizes, alpha, manifest,
validator, copy-paste prompts. Follow AGENTS.md for every delivery (a `codex/<topic>` branch, an appended
PROJECT_LEDGER.md entry with its work log, the validator printing `PASS:`). Do not touch `src/**`; Claude processes
every library into the runtime.

**What is in this package, in the order to do it:**

| § | Item | Status | Branch |
|---|---|---|---|
| 1 | **Character pilot**: 3 heroes in 2 treatments + 2 champion busts, beside 3 existing monsters | **READY** (do first) | `codex/v1-character-pilot` |
| 2 | Carried over: doc 48 (queue item 10), still open, with three amendments | GO (as queue item 10) | `codex/v1-art` |
| 3 | Board art direction (new; Tommy wants boards of varied shapes) | DRAFT, waits for doc 53 | — |
| 4 | Carried over: queue item 5 (Postal and Kitchen ring boards) | Proposed HOLD (superseded by §3) | — |
| 5 | Carried over: queue item 8 (C5 share card), corrected palette | GO (as queue item 8) | `codex/v09-share-card` |
| 6 | Package A Defend and dungeons: art and copy needs | Open, filled as audits land | — |
| 7 | Package B Crew and the town | Open | — |
| 8 | Package C Idle empire and progression | Open | — |
| 9 | Package D Mobile-game feel (UI kit) | Open | — |
| 10 | Character rollout (after Tommy picks a pilot treatment) | HOLD | — |

## Standing rules (all sections)

- **No text, letters or numerals in any image**, except the one word or phrase on a rubber stamp (docs/48 A4).
- Papercraft finish: cut cardstock and paper, soft short contact shadows down-right (light from the upper left),
  restrained grain. Warm, cozy, a little spooky; never grim. Not glossy, not pixel art, not photographic, **not faceted
  low-poly** on characters or UI (doc 51 A7).
- Palette anchors (tints and shades allowed): page cream `#F8F1E3`, ink navy `#23304B`, ember/tomato `#D8401C`, teal
  `#23968B`, mustard `#EAAA25`, plum `#7B4799`, basalt `#3A2F2C`, lava glow `#FF8A2A`, kraft `#C89B6A`, manila
  `#E9CF8F`, sky `#5FB8E8`, ivory `#FFF6E0`.
- **Characters arrive with NO white outline.** Claude bakes the 9/256 die-cut edge (`tools/bake-paper-outline.py`) so every
  set has the same edge. Keep at least 12 px of fully transparent margin in every cell.
- Formats: WebP. Lossless with alpha for transparency; quality 82 without alpha for opaque surfaces. Sheets: unused cells
  fully transparent.
- Review every file at display size on cream `#F8F1E3` and basalt `#3A2F2C`; characters at 40, 75 and 160 css px.
- Borrow patterns from the reference games, never their names, characters, art, text or look.

---

## 1. Character pilot (queue item 11, READY)

**Why.** Tommy: *"while I like the monsters and I like the adventurers, there is a mismatch on the style between the two
and I'm wondering if we're going to have to re-do one or both"*. The audit (doc 51 §8) found the two sets already
share proportions, size, silhouette mass and outline; the mismatch is the heroes' **gold filigree** (1.5–1.8× the gold
pieces of the monsters), their **face** (narrow half-lidded anime eyes vs the monsters' big catchlit eyes) and their
**colour** (a single brown-burgundy mass with no faction accent), plus the **faceted champion busts**. The pilot redraws
three heroes in two treatments so Tommy can choose before anything is rolled out.

**Attach these files** to the session:
- `docs/style/character-audit/pilot-reference.png`: the 3 monsters to match (keep) and the 3 heroes to redraw;
- `docs/style/character-audit/pilot-reference-champion.png`: the current champion bust (what not to do);
- `docs/style/character-audit/05-faces.webp`: monster faces (rows 1–2) vs hero faces (row 3);
- `docs/style/character-audit/08-ingame-battle-d2.webp`: how they meet in battle today;
- `art-source/v05/character-library/knight_a.webp`, `cleric_b.webp`, `ranger_a.webp`: the source sheets (cells: `knight_a_01`
  is cells 0–1, `cleric_b_06` is cells 10–11, `ranger_a_07` is cells 12–13; row-major, 4 columns).

### 1.1 Deliverables: `art-source/character-pilot/` (new library)

| id pattern | file | size (px) | alpha | what it is |
|---|---|---|---|---|
| `pa_<look>_idle`, `pa_<look>_action`, `pb_<look>_idle`, `pb_<look>_action` | `heroes_pilot.webp` | 1024×768, 4 columns × 3 rows of 256 | yes | Row 0 `knight_a_01`, row 1 `cleric_b_06`, row 2 `ranger_a_07`. Columns: 0 P-A idle, 1 P-A action, 2 P-B idle, 3 P-B action. Facing **left**, feet on y = 225 ± 4 of each cell, figure height 184–195 px (0.72–0.76 of the cell), the same scale in all 12 cells |
| `pa_champion_paladin`, `pb_champion_paladin` | `champion_pilot.webp` | 512×256, 2 cells of 256 | yes | Head-and-shoulders bust of Dame Terribly Professional (the paladin champion: blonde, hair in a bun, red-and-gold pauldrons with a laurel), facing left. Cell 0 P-A, cell 1 P-B. Bust fills 0.72–0.80 of the cell height, bottom edge cut straight at y = 236 ± 6 |
| — | `README.md` | — | — | Gallery: both sheets on cream and on basalt, and `compare.webp` |
| — | `NOTES.md` | — | — | Your QA notes: the scale check, gold share per cell, the 40 px read |

**The two treatments** (doc 51 §8.4, §9):
- **P-A "House style"**: keep each hero's identity, costume shapes, weapon and pose. Redraw with the monster construction:
  big eyes with one white catchlight and simple brows (no half-lidded lash line), mitten hands with a thumb, bold paper
  shapes (hair in 6–10 big locks, not dozens of shards), at most three small gold accents (≤ 4% of the figure). Recolour
  to the **hero faction palette**: ivory `#FFF6E0` and cream cloth, ink navy `#23304B` leather and boots, small gold, plus
  the class accent: knight **sky** `#5FB8E8`, cleric ivory with gold, ranger forest green `#4F7A3A`. No burgundy, no
  teal (teal is the crew's colour).
- **P-B "Mascot"**: the same three heroes redone as mascots in the style of `slime_intern_a_01` and `goblin_grunt_a_01`:
  rounder and squatter (head about 45% of the figure), bigger eyes, broad flat shapes, loud single class colour block
  (knight sky, cleric ivory and mustard, ranger forest green), minimal trim.

### 1.2 Manifest: `art-source/character-pilot/manifest.json`

```json
{ "schemaVersion": 1, "library": "character-pilot", "facing": "left", "baselineY": 225, "frameWidth": 256, "frameHeight": 256,
  "references": { "monsters": ["goblin_grunt_a_01", "archdemon_vp_01", "slime_intern_a_01"],
                  "heroes": ["knight_a_01", "cleric_b_06", "ranger_a_07"], "champion": "champion_paladin" },
  "entries": [
    { "id": "pa_knight_a_01_idle", "file": "heroes_pilot.webp", "treatment": "pa", "look": "knight_a_01", "pose": "idle", "cell": 0, "x": 0, "y": 0, "width": 256, "height": 256 },
    { "id": "pb_ranger_a_07_action", "file": "heroes_pilot.webp", "treatment": "pb", "look": "ranger_a_07", "pose": "action", "cell": 11, "x": 768, "y": 512, "width": 256, "height": 256 },
    { "id": "pa_champion_paladin", "file": "champion_pilot.webp", "treatment": "pa", "look": "champion_paladin", "pose": "bust", "cell": 0, "x": 0, "y": 0, "width": 256, "height": 256 }
  ] }
```

One entry per cell: 12 hero entries (`pa_`/`pb_` × three looks × `idle`/`action`) and 2 bust entries, 14 in all, with
exactly the ids of the pattern above.

### 1.3 Validator: `art-source/character-pilot/validate.py`

Model it on `art-source/theme-library/validate.py`. Run `python3 -I art-source/character-pilot/validate.py`. On
success it prints one line starting `PASS:` and writes `compare.webp`. It checks:
- every manifest id exists, files exist, sheet sizes match, both sheets are RGBA;
- every cell is non-empty and keeps a 12 px fully transparent margin;
- full-body cells: the lowest row with alpha > 128 lies in 221–229; bbox height in 184–195 px; idle and action of the same
  look and treatment differ in height by at most 6%;
- bust cells: bbox height 184–205 px; the lowest opaque row in 230–242;
- **no baked edge**: in each cell, under half of the outermost 3 px of the silhouette is near-white (max channel > 215,
  saturation < 0.14), so Claude's bake gives one even edge;
- reports (does not fail) per cell: gold share (hue 30–56°, saturation > 0.45, value > 0.6, as a share of opaque pixels)
  and P-A's share of saturated pixels that are blue, green or teal;
- `compare.webp` (1600 px wide, cream `#F8F1E3`): row 1 the three reference monsters' idle poses read from
  `../../src/v04/art/v05/monsters/<id>.webp` (left half); row 2 the three current heroes (`../../src/v04/art/v05/characters/<id>.webp`, left
  half); row 3 P-A idle; row 4 P-B idle; row 5 the current champion bust, P-A bust, P-B bust. Pilot cells get a quick
  9 px white `#FFFAF0` edge (alpha dilated with a 19 px max filter, painted under the art) so the comparison is fair.

### 1.4 Prompts (copy and paste)

**Session prompt (paste once, with the attachments above):**

````text
You are the character artist for "Dungeon Architect", a mobile game in which a demon company runs dungeons, staffs them
with papercraft monster employees, and defends them against hero parties. Look: cut-paper cardstock characters
("papercraft"), cream scrapbook pages, warm and a little spooky, never grim. Read docs/51_CREATIVE_DIRECTION.md §3 and §9
and docs/52_CHATGPT_V1_PACKAGE.md §1 in the repo before drawing.

TASK: a style PILOT. Redraw three existing heroes (knight_a_01, cleric_b_06, ranger_a_07; attached sheet
pilot-reference.png, bottom) in TWO treatments so the owner can choose which one makes the heroes match the monsters
(attached, top: goblin_grunt_a_01, archdemon_vp_01, slime_intern_a_01). Keep each hero's identity, costume shapes,
weapon and pose. Each hero needs an IDLE pose and an ACTION pose (the knight swings, the cleric casts a blessing, the
ranger draws the bow), as in the attached source cells.

TREATMENT P-A "House style":
- the monsters' construction: big eyes with one white catchlight, simple brows that carry the mood, a mouth that opens
  for the action; mitten hands with a thumb; thick limbs; bold paper shapes (hair in 6-10 big locks, not many shards);
- at most three small gold accents per hero (a buckle, a badge, a pommel), under 4% of the figure;
- hero faction palette: ivory #FFF6E0 and cream cloth, ink navy #23304B leather and boots, small gold, plus ONE class
  accent: knight sky blue #5FB8E8, cleric ivory with gold, ranger forest green #4F7A3A. No burgundy. No teal.
TREATMENT P-B "Mascot":
- the same heroes as chunky mascots like the slime and the goblin: rounder and squatter (head about 45% of the height),
  bigger eyes, broad flat shapes, one loud class colour block (knight sky, cleric ivory and mustard, ranger forest
  green), minimal trim.

BOTH: layered cardstock with short soft contact shadows down and to the right (light from the upper left); restrained
paper grain; clean cut edges; NO white outline (we add the die-cut edge ourselves); NO faceted low-poly planes; NO text,
letters or numbers; transparent background.

LAYOUT: heroes_pilot.webp, 1024x768, a 4x3 grid of 256x256 cells. Row 0 knight, row 1 cleric, row 2 ranger. Columns:
P-A idle, P-A action, P-B idle, P-B action. Every figure faces LEFT, feet on y=225 of its cell, about 190 px tall, the
same scale in all 12 cells, at least 12 px of empty margin in every cell.
Then champion_pilot.webp, 512x256: two head-and-shoulders busts of "Dame Terribly Professional", the paladin champion
(blonde hair in a bun, red-and-gold pauldrons with a laurel; attached pilot-reference-champion.png shows the CURRENT
faceted bust, which is what we are replacing). Cell 0 in P-A (ivory and gold armour, sky accent), cell 1 in P-B. Facing
left, about 195 px tall, cut straight across the chest at y=236.

DELIVER on branch codex/v1-character-pilot: art-source/character-pilot/{heroes_pilot.webp, champion_pilot.webp,
manifest.json, validate.py, README.md, NOTES.md} exactly as docs/52 §1.1-1.3 say; validate.py must print PASS: and write
compare.webp. Append a PROJECT_LEDGER.md entry (change ID 20261225-codex-character-pilot-001) and its work log
worklogs/codex/20261225-codex-character-pilot-001.md; python3 scripts/check_ledger.py --staged must exit 0. Do not touch
src/**. Commit and push the branch.
````

**Per-hero notes** (paste with the prompt if a reroll drifts):
- `knight_a_01`: a young woman, long black hair in a high ponytail with a gold tie, short sword, kite shield with a
  fleur-de-lis (P-A: sky shield field, ivory fleur), short cape; action: a forward thrust with the shield up.
- `cleric_b_06`: a man with auburn hair and a curled moustache, green-and-cream hood with a gold leaf crest, star-headed
  mace; action: an open palm releasing a sparkle of light, mace lowered. P-A recolours the green to ivory with gold.
- `ranger_a_07`: a young woman with dark curly hair and a gold head band, leaf-feather cloak, long bow, quiver; action:
  the bow fully drawn with an arrow. P-A keeps the forest green as her accent, the cloak becomes forest green and ivory.

**After delivery** (Claude, doc 51 §8.5): process into a scratch copy, bake the edge, render battle and board at
390×844 against a core goblin and an archdemon, rerun the doc 51 §8.1 metrics on the pilot cells, and put the
comparison in front of Tommy. Nothing changes in the game until he picks.

---

## 2. Carried over: doc 48 (queue item 10), still open

Doc 48 is unchanged and binding (`art-source/v1-library/` does not exist yet). Three amendments from the redesign:
1. **A2 champion frame** keeps its window rectangle; the new busts (§1, then §10) will be drawn for it. No change to the
   files, only this note.
2. **B1 special rooms** (`special_rooms.webp`): deliver as specified, but the board team (doc 53) may change the board's
   tile language. If doc 53 lands before you start B1, match its tile kit instead and say so in NOTES.md.
3. **New B7–B8** (the Nemesis, doc 50 §1; today CSS stand-ins):

| # | id | file | size (px) | alpha | tile | what it is | where Claude wires it |
|---|---|---|---|---|---|---|---|
| B7 | `nemesis_trophy` | `nemesis/nemesis_trophy.webp` | 512×512 | yes | no | A framed "wanted poster" trophy for the HQ wall: a dark kraft frame with brass corners, an empty cream poster window (transparent rectangle 64,64 to 448,400) for the runtime's party portraits, a small horned ember seal at the bottom centre, a tiny brass plaque below the window (blank) | HQ › Company Nemesis wall card (`ui/special/Special.tsx`) |
| B8 | `stamp_nemesis_defeated` | `stamps/nemesis_defeated.webp` | 1024×512 | yes | no | Rubber stamp, two words NEMESIS DEFEATED, double-ruled border, plum ink, the same hand-cut rubber lettering as the doc 48 A4 stamps | raid statement on a Nemesis win |

Manifest ids: `nemesis_trophy` (`kind: "frame"`, plus `"window": {"x": 64, "y": 64, "width": 384, "height": 336}`),
`stamp_nemesis_defeated` (`kind: "stamp"`). The validator also checks the trophy window is fully transparent.

---

## 3. Board art direction (new; DRAFT until doc 53)

**Why.** Tommy: *"I want you to explore the boards in Capybara Go and Rogue Legends [...] there are several VERY distinct
and sophisticated game boards and I'd like to get closer to that than these mickey mouse kids boards"* and *"not all of the
boards are precisely a square, some of them are straight lines from one end to the other with diverging paths, some of
them are other shapes"*. Today every board is one baked 1024×1536 picture with a walkway ring painted in
(`art-source/v05/boards/`, `art-source/biome-library/<kit>/board.webp`), with round tile chits on top
(`docs/style/character-audit/09-board-and-stage.webp`). A baked ring can only ever be a ring. The board team owns the
shapes, the rules and the layouts (doc 53); this section owns the look.

**Direction: the pop-up diorama.** Each dungeon is a page of the company scrapbook that folds up into a paper diorama:
- **Ground** is a flat printed paper floor, top-down, tileable per biome (crypt flagstone, sewer brick, foundry plate...).
- **The path is built from die-cut paper flagstones**, laid on the ground by the runtime in any shape: straight runs,
  forks that diverge and rejoin, loops, switchbacks, spirals, bridges between islands. The path never lives in the
  background picture.
- **Landmarks and props stand up** off the page as tab-folded pop-up cut-outs with a contact shadow (a crypt's mausoleum,
  the foundry's furnace, lanterns, coffins, filing cabinets), seen with a slight three-quarter lean so the page has
  depth. They are set dressing and route markers, never tiles.
- **Tiles and enemies** sit on the flagstones: tile chits (doc 48 B1 style) and the party's sticker standing on its tile.
- **Biomes stitch** along torn paper seams when a board passes from one zone to the next (Rogue Legend's
  forest-to-desert boards, in paper).
- **The blueprint stays** for planning: Remodel and the Strategy Board show the same board as a blueprint plan view
  (doc 37 kept "Architect" in the title this way).

**Kit per biome (sizes provisional until doc 53):**

| id | file | size (px) | alpha | tile | what it is |
|---|---|---|---|---|---|
| `<kit>_ground` | `boards/<kit>/ground.webp` | 512×512 | no | xy | the biome floor, calm, low contrast |
| `<kit>_path` | `boards/<kit>/path.webp` | 1024×1024, 4×4 cells of 256 | yes | no | flagstone pieces, top-down: straight (2 variants), corner, T-fork, cross, dead end, entrance door, exit/heart gate, bridge, stairs up, stairs down, broken (hazard), boss pad (3 sizes) |
| `<kit>_landmark` | `boards/<kit>/landmark.webp` | 1024×1024 | yes | no | one centrepiece the route can wrap around or end at |
| `<kit>_props` | `boards/<kit>/props.webp` | 1024×1024, 4×4 cells of 256 | yes | no | 12–16 stand-up props with baked contact shadows |
| `<kit>_seam` | `boards/<kit>/seam.webp` | 1024×128 | yes | x | torn-paper join to the next biome |

**Rules:** no route painted into any background; path pieces connect at the cell edge midpoints (128 px) so any layout
tiles; props never cover a flagstone; contrast checked with the tile chits and party stickers on top at 390×844.

**Status:** DRAFT. The board team's doc 53 sets the shapes, the grid and the final kit; this section is then updated
and opened as its own queue item. Do not start it before then.

---

## 4. Carried over: queue item 5 (Postal and Kitchen ring boards, doc 30 batch 5)

Doc 30 §8 asks for the Postal and Kitchen boards to be redone as flat walkway rings like the six approved boards. The
board redesign (§3, doc 53) replaces baked rings with composable kits, so a new ring would be thrown away.
**Proposal: HOLD item 5** and fold Postal and Kitchen into the first board-kit batch. The lead confirms in the queue;
until then the queue's status stands.

---

## 5. Carried over: queue item 8 (C5 share card)

Doc 33 §C5 is still binding, with one correction: its prompt still describes the retired v0.6 "Corporate Hell" palette.
Replace the prompt's first paragraph with:

````text
You are a front-end engineer for "Dungeon Architect" (repo NullableNinja/dungeon-architect; TypeScript 5.9 strict,
noUncheckedIndexedAccess; the v0.9 "infernal company scrapbook" look: page cream #F8F1E3, ink navy #23304B,
tomato #D8401C, teal #23968B, mustard #EAAA25, plum #7B4799, basalt #3A2F2C). Read AGENTS.md, the last 5
PROJECT_LEDGER.md entries, docs/33_CHATGPT_WORK_PACKAGES.md §2 and docs/51_CREATIVE_DIRECTION.md §1 and §4.
````

and in the API notes use the app's bundled fonts **Caveat Brush** (titles and the code) and **Nunito** (body) instead of
"Anton"; the code box is mustard on cream; the tile trail is a row of die-cut paper chits with white edges on a
blueprint strip `#22548E`. Everything else in §C5 stands. If the board team changes the layout code (doc 53), the card
follows that code.

---

## 6. Package A: Defend and dungeons (open)

Filled as the audits and prototypes land; each need gets a row in the doc 48 table format. Candidates from Tommy's brief,
not yet specified: Autopilot pop-over icons (Off, Auto-roll, Auto-path, Auto-continue), a compact party strip with class
icons, battle HP-number plates, floating damage-number style, uber-boss stage and "damage dealt" chest tiers, gold-star
dungeon rank badges, an endless-mode emblem.

| # | id | file | size (px) | alpha | tile | what it is | where Claude wires it |
|---|---|---|---|---|---|---|---|
| | | | | | | | |

## 7. Package B: Crew and the town (open)

Candidates: the town (Tommy: *"maybe we can even set up a 'city' like in Soda Dungeon"*): building fronts for the
Tavern, a Blacksmith and other shops as pop-up paper storefronts on one street; a personnel-file paper doll frame (doc 51
M8); crew card frames by rarity; bulk-hire and merge moment art.

| # | id | file | size (px) | alpha | tile | what it is | where Claude wires it |
|---|---|---|---|---|---|---|---|
| | | | | | | | |

## 8. Package C: Idle empire and progression (open)

Candidates: AdVenture-Capitalist-style dungeon business rows (a business emblem per dungeon, the progress-bar fill
texture, ×1/×10/Max chips), Supervisor portraits, **Silent Partners** (our angel investors; the six `company/investor_*`
looks exist and match the house style), performance-review seals and rank insignia, chest types.

| # | id | file | size (px) | alpha | tile | what it is | where Claude wires it |
|---|---|---|---|---|---|---|---|
| | | | | | | | |

## 9. Package D: Mobile-game feel (open)

Candidates: bottom-sheet paper header and grab handle, pop-over menu card, chip and segmented-control paper states, a
tab bar with icon-first tabs, toast slips, badge dots, skeleton (loading) paper.

| # | id | file | size (px) | alpha | tile | what it is | where Claude wires it |
|---|---|---|---|---|---|---|---|
| | | | | | | | |

## 10. Character rollout (GO: Tommy picked **P-B Mascot**, 2026-12-25)

Tommy: "I don't see much difference between P-A and P-B, but from what I can tell I think I like P-B better." The pilot
(PR #42) is merged as the reference: `art-source/character-pilot/` P-B cells are the style target for every hero.

**Fixes to carry into the rollout** (from the lead's in-game review at 390×844, same dungeon/party/crew):
- **Cleric:** the gold skirt blends into warm floors (crypt, foundry); use the P-B ivory/navy body with a cooler accent
  (sky or teal) instead of a gold skirt; keep gold to trim only (charter: gold ≤ 4% of the figure).
- **Ranger:** the leafy cloak covers the bow hand; keep the bow hand and bow silhouette clear of the cloak in idle and
  action.
- **Faces:** keep P-B's large readable faces; they are its main win at board and party-strip sizes.
- **Action poses:** must read at 57 px (board) and 85 px (battle); the action cell is a clear strike, cast or shot.

If P-A or P-B wins (§1), redraw the 18 hero atlases in `art-source/v05/character-library/` in the winning treatment,
**same file names, same 4×6 layout, same cell order, same ids** (the 216 ids in its `manifest.json`), so no code or save
changes: knight a/b, mage a/b, cleric a/b, rogue a/b, ranger a/b, barbarian a/b, bard a/b, paladin a/b, special a/b.
Batches of three atlases, the three champion busts (`art-source/portrait-library/portraits_01.webp`, same cells) in the
first batch. Each batch: the existing `validate.py` PASS, plus the pilot validator's checks on every cell. The three champion busts are redrawn in P-B (the pilot's P-B bust is the reference).
