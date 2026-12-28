# ChatGPT art brief: redesign 12/28 (HIGH PRIORITY)

**One consolidated, de-duplicated list** covering every new asset that prototypes A (Evolve), B (Rethink) and C (Best of both) need. **C is the recommended direction**, so items C needs are marked **P1** (deliver first). Items only A or B needs are **P3** (deliver only if Tommy picks that prototype).

## House style for every asset

- **Layer rule:** the world is painted, the UI is paper, the characters are stickers. Match the existing library in `src/v04/art/` (ui-* pictograms, stamp-approved / stamp-written_off, monster and hero stickers, bust-supervisor-basement for Pip).
- **Materials:** matte cut paper and cardstock with visible grain. No gloss, no plastic, no glow. Stickers get a 6–8 px white cut outline at 3x.
- **Palette:** desk basalt `#1C1513`, paper `#F5ECD9`, manila `#E3CF9F`, ink `#2A221E`, stamp red `#A6322A` (dark edge `#741D17`), held green `#3F6A4C`, brass (money only) `#B88A2E`, grey ink `#5A4D44`. **No blue, cyan, purple or orange**, and no yellow fills on buttons.
- **Delivery:** transparent WebP (PNG accepted), drawn at 3x unless stated, one file per state or frame, with separate shadow layers where listed. Name files with the asset id, e.g. `art01-die-face-3.webp`. Rubber-stamp words are delivered unrotated, because rotation is done in code.
- **Tone:** adult corporate satire, not toy-box. Think office stationery and paperwork ceremonies.

---

## Batch 1: Raid feel (P1, deliver first)

| ID | Asset | Prototypes | Screen(s) | Canvas / size | Layers and states | Style notes | Priority |
|---|---|---|---|---|---|---|---|
| ART-01 | **Cut-paper die set** | A, B, C | Raid roll (dice tray), first roll, Roll button icon | 256×256 per image | 6 faces (1–6) + 4 tumble frames (incl. a 45° frame); contact shadow as a separate layer | Cream cardstock cube with slight layered-paper bevel; pips are punched holes showing dark red `#741D17`; white cut outline. Replaces today's glossy 3D die. | P1 |
| ART-02 | **Desk-blotter dice tray** | A, C | Raid roll / tray zone under the board | 1170×300 (3x of 390×100), 9-slice-able | Base leather, inner shadow, brass corner caps (separate) | Dark warm leather `#2B201B` with an inset rim, 4 small brass corners. The die and the big rolled number sit on it. Fills the band that is currently empty under the board. | P1 |
| ART-03 | **Step coins** | A, B, C | Raid board (hops 1–6) | 96×96 each | Numbers 1–6 × 3 states: upcoming (cream, ink ring), current (stamp red, cream ring), done (faded umber) | Embossed paper disc, slight drop shadow; must read at 21 px on the board. | P1 |
| ART-04 | **Rubber-stamp set** | A, B, C | Board tiles, Quarterly Statements, Dungeons page, Site Visit, battle incidents, Head Office | 512 px wide each (height to fit word), unrotated | One file per word. **Green ink:** HELD, APPROVED-small, LV ✓. **Red ink:** BREACHED, OVERRUN, TRAPPED, SPIKED, EMPTY DESK, URGENT, COMPLAINT FILED. **Grey ink:** NOT REACHED, NEXT TURN, CHOSEN, PICKED, FILED, NEAR MISS, COMBO ×2 / ×3 | Same ink family as stamp-approved / stamp-written_off: uneven pressure, slight bleed, double border. Also supply a plain paper backing chip (cream, soft shadow) so stamps stay readable on the dark board. | P1 |
| ART-05 | **Fork path decals + Big Call ribbon** | A, B, C | Raid fork decision | Decals 256×256 tiles; ribbon 600×120 | Chalk arrow pieces (straight, turn, branch) in 2 tints (helps-them green, hurts-them red); gold "Big Call" ribbon banner | Chalk on dark stone; ribbons wrap the two fork tags on decisive forks only. | P2 |

## Batch 2: Stationery UI kit (P1)

| ID | Asset | Prototypes | Screen(s) | Canvas / size | Layers and states | Style notes | Priority |
|---|---|---|---|---|---|---|---|
| ART-06 | **GO docket ticket** | B, C | Bottom dock on every non-raid screen; GO long-press | 780×174 (3x of 260×58) | Left paper ticket (stretchable middle, 9-slice) + right red stamp block with "GO"; perforation line + top/bottom notches; states: idle, pressed, neutral (grey, when a sheet owns the screen), holding (with ART-11 ring) | Stamp block: red `#A6322A` with a double inner cream ring and paper grain, 3 px darker pressed edge. "GO" in a condensed stamp face. | P1 |
| ART-07 | **Primary stamp-press button** | A, B, C | All primaries ("Open the doors", "Do the fix", "Hire Skab for this desk") | 9-slice, 3x, base 120×52 | Idle, pressed, disabled-grey-dashed | Matte red with paper grain, double inner ring, 3 px darker bottom edge. Also a secondary paper button (cream, 1.5 px ink outline) in the same kit. | P1 |
| ART-08 | **Paper card 9-slice** | A, C | Today list, candidate polaroids, room desks, field notes | 9-slice, 3x | Card, soft contact shadow (separate) | Cream `#FBF6EA` with a faint deckle edge, very subtle grain. | P1 |
| ART-09 | **Manila folder top + folder tabs** | A, B, C | Room file sheet, building sub-tabs (Recruit/Crew/Staffing/Mergers etc.), "Your desk" sheet | Sheet top 1170×180 (9-slice, stretchable tab at left); tab piece 9-slice | Active tab (manila / paper) and inactive tab (dark `#33261F`) | Manila `#E3CF9F`, faint coffee stain, darker fold line. | P1 |
| ART-10 | **Quarterly Statement letterhead + receipt edge** | A, B, C | Raid won, raid lost, field notes | Letterhead 1170×170; zig-zag edge strip 1170×24 (tileable) | Crest, rule line, perforation | "Infernal Holdings · Quarterly Statement" with a small crest at left; matte paper; receipt tear along the bottom. | P1 |
| ART-11 | **Hold-to-confirm wax-seal ring** | A, C | Max buys (Head Office), GO long-press | 192×192 | 12 fill steps + a "sealed" final frame | Red wax ring with a crest imprint; fills clockwise. | P2 |

## Batch 3: Characters and rewards (P1)

| ID | Asset | Prototypes | Screen(s) | Canvas / size | Layers and states | Style notes | Priority |
|---|---|---|---|---|---|---|---|
| ART-12 | **Pip pose set** | A, B, C | Docked Pip note (first run, tutorial beats), "Pip's pick" | 512×512 busts | 4 poses: pointing (teaching), clipboard (explaining), wince (trap / loss), thumbs-up (win). Head in the same position in all 4 so a 60 px circle crop stays stable | Same goblin floor manager as bust-supervisor-basement: orange cap, rag, green skin, white sticker outline. | P1 |
| ART-13 | **Loot flip card + rarity foils** | B, C | Raid won (rare drop reveal) | Card back 360×480 @1x (deliver 3x); foil edges same size | Card back with a CONFIDENTIAL wax sticker; separate rarity edge overlays: common, uncommon, rare, epic, legendary | Polaroid-style front frame (cream, slight tilt shadow). Foils are coloured paper edges, not metallic gloss. | P1 |
| ART-14 | **Outlined damage digits + CRIT tear + hit flash** | A, B, C | Battle | Digits 0–9, minus and + at 96 px tall; CRIT burst 256×128; hit-flash guide | Fill, outline, drop offset as separate layers | Cream fill, 6 px oxblood `#5A1712` outline, cut-paper feel; CRIT is a torn paper label in red ink. | P1 |
| ART-15 | **Shredded-memo confetti + coin fly-up** | B, C | Raid won, purchase receipts | Sprite sheet 1024×256 | 12 confetti shreds (paper, red, green, brass) + 6-frame coin fly-up | Matte paper strips with a typed-line texture on some. | P2 |

## Batch 4: Icons and signage (P2)

| ID | Asset | Prototypes | Screen(s) | Canvas / size | Layers and states | Style notes | Priority |
|---|---|---|---|---|---|---|---|
| ART-16 | **Notice Board pictogram** | A, C | Town tab row | 256×256 | Single sticker | Corkboard with a pinned memo and pushpin. Must match ui-dungeons / ui-crew / ui-tavern / ui-blacksmith / ui-company (oxblood, brass, cream, same light and outline). Replaces the stand-in pushpin. | P1 |
| ART-17 | **Inbox and memo icons** | A, B, C | HUD inbox button, "Your desk" sheet, Inbox rows | 256×256 each | Wire in-tray with papers; NEW POLICY memo; promotion envelope; Board Meeting wax-sealed envelope; statement receipt | Same ui-* sticker style. The in-tray must read at 20 px. | P2 |
| ART-18 | **Painted building plaque lettering** | C | Building headers (Monster Mixer, Head Office "Training Room" board, Smithy) | 780×232 overlays matching interior-*-base | Transparent overlay per interior with the name on the existing blank sign: "The Mixer" (brass on oxblood plaque), "Training Room" (chalk on the board), "Smithy" (painted iron sign) | Painted to sit in the scene, not UI text. Hand lettering is welcome here. | P2 |
| ART-19 | **Site Visit day-route markers** | C (A similar) | Competitor Analysis day route | 128×128 each | Break Room, Department encounter, Elite, Shrine, CEO; 3 states: done (faded), today (ink ring), upcoming | Paper coins in the house style (replace the navy blueprint look). The existing day_* icons can be the centre art. | P2 |
| ART-20 | **Rank seal badges R1–R8** | C | HUD rank button | 128×128 each | 8 ranks | Brass wax-seal disc with roman or plain numerals; reads at 36 px. Replaces the CSS seal. | P3 |
| ART-21 | **Takeover desk background** | B, C | Raid won / lost, Statement takeovers | 1170×2532 | Base desk + vignette (separate) | Warm basalt desk with faint wood or leather texture so the paper statement sits on a desk, not on flat brown. | P2 |

## Only if Tommy picks A or B (P3)

| ID | Asset | Prototypes | Screen(s) | Canvas / size | Layers and states | Style notes | Priority |
|---|---|---|---|---|---|---|---|
| ART-22 | **Printed board frame** | A only | Tilted raid board, Dungeons page | 1020×1500 @3x, transparent centre | Frame + desk shadow layer | Cream printed-board border with rounded corners and slight paper curl. Not needed for C (C keeps the painted diorama). | P3 |
| ART-23 | **Five folder-tab pictograms (Lobby, Floor, Staff, Office, Rivals)** | B only | B's bottom tab bar | 96×96 @2x each | Inactive (ink on kraft) and active (on manila) | Ink `#2A2320` line pictograms: door with awning, dungeon arch, ID lanyard, columns, magnifier over dossier. Readable at 22 px. | P3 |
| ART-24 | **Wide street panorama (all six buildings)** | B only | B's Lobby hero | 2400×520 | Sky, far skyline, each facade on its own layer, road; GO-pin anchor above each door | Same painterly cut-paper style as the Town facades. The commissioned wider facades can slot in. C uses the single compact facade instead. | P3 |

---

### Delivery order

1. **Batch 1** (ART-01 to 04), plus **ART-06, ART-07, ART-12 and ART-16**, unblocks the raid stage, the dock and the first run.
2. The rest of **Batch 2 and Batch 3**.
3. **Batch 4**.
4. **P3** items only after Tommy's decision.

**Total: 24 assets** (21 needed by C, 3 conditional on A or B).
