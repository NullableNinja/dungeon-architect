# 94 — ChatGPT art briefs: Row 2 fixes (R2F, R2G) and building levels (BL1, BL2); Redesign C (RC, withdrawn)

Lead: Claude. Target branch for every PR: `claude/v1-a1`. Same rules as Row 2: run the art processor, bake the paper outline (`tools/bake-paper-outline.py`, then `--check`), pass the library validators in strict mode, keep filenames and asset IDs, one contact sheet per PR in `docs/proposals/`.

## RC — Redesign C art: WITHDRAWN: superseded by DA-055 / PR #179 (no GO button)

> **WITHDRAWN 2027-01-01 (the lead).** Tommy approved the Foldhaven direction (PR #179, `docs/foldhaven/DESIGN.md`, DA-055 to DA-067: the world is the navigation, no GO button). **Do not make or send any asset in this section.** It stays only as a record; new art requests come in their own section.


Tommy approved redesign C on 2026-12-28 ([doc 98](98_REDESIGN_C_APPROVED.md)). This section is the brief: 21 assets in seven PRs, RC1 first. The source list, with the prototypes, is [`docs/redesign-1228/chatgpt-art-requests.md`](redesign-1228/chatgpt-art-requests.md); the screens they go on are in the gallery `docs/redesign-1228/best-of-both/index.html`. Where this section and the source differ, this section wins.

**Target branch:** `claude/v1-a1` (latest). Each PR on its own branch (`codex/rc1-raid-feel` etc.). The code that uses these assets ships behind the `redesignC` switch, so nothing changes in the live game until Q3 passes it.

### House style (every RC asset)

- **Layer rule:** the world is painted, the UI is paper, the characters are stickers. Match the existing library: `ui-*` pictograms (`src/v04/art/v05/ui/ui-dungeons.webp` and the rest), `stamp-approved` / `stamp-written_off`, the monster and hero stickers, and `bust-supervisor-basement` for Pip.
- **Materials:** matte cut paper and cardstock with visible grain. No gloss, no plastic, no glow, no 3D render. Stickers get a 6–8 px white cut outline at 3×, drawn into the file.
- **Palette:**

  | Name | Hex |
  |---|---|
  | desk basalt | `#1C1513` |
  | paper | `#F5ECD9` |
  | manila | `#E3CF9F` |
  | ink | `#2A221E` |
  | stamp red | `#A6322A` (dark edge `#741D17`) |
  | held green | `#3F6A4C` |
  | brass (money only) | `#B88A2E` |
  | grey ink | `#5A4D44` |

  **No blue, cyan, purple or orange.** No yellow fills on buttons.
- **Tone:** adult corporate satire, not toy-box: office stationery and paperwork ceremonies.
- **Files:** transparent WebP (lossless or q≥90), drawn at 3× unless a size says otherwise, one file per state or frame, shadows as separate files where listed. Stamp words are delivered unrotated; the game rotates them.

### Library, names and checks (RC1 sets these up; later PRs reuse them)

- **New library** `art-source/redesign-library/`:
  - a `README.md`;
  - a `manifest.json` with the same schema as `art-source/v1-library/manifest.json` (`id`, `file`, `kind`, `width`, `height`, `alpha`, `tile`), plus `slice` (`[top, right, bottom, left]` px) on 9-slice pieces and `anchor` (`[x, y]`) on the Pip poses (ART-12);
  - one subfolder per PR (`rc1/` …).
- **IDs** are exactly the file ids listed below: `art<NN>-<name>[-<state>]`, lower case, `_` inside a word, `-` between parts.
- **Processor:** register the library in `tools/process-v05-art.py`, so each id is written to `src/v04/art/v05/redesign/<id>.webp` and listed under a `redesign` key in `src/v04/engine/artLibrary.json` (size, slice, anchor).
  - The `redesign` key ships in the art library's lazy part (`scripts/art-library-split.mjs`, on `claude/v1-a1-artlazy`), so don't add it to `EAGER`. A1 decides what the entry needs when wiring.
- **Validator:** add `tools/validate-redesign-library.py --strict`. It checks that:
  - every manifest id has its file, and every file has an id;
  - sizes match this section;
  - files have alpha where listed;
  - 9-slice pieces have `slice`;
  - no large fill is blue, cyan, purple or orange (hue check).
- **Per PR:**
  - run the processor;
  - bake the paper outline (`tools/bake-paper-outline.py`, then `--check`; no change is expected);
  - pass every validator in strict mode;
  - one contact sheet in `docs/proposals/redesign-c/<pr>-contact.webp` showing each asset at 3× and at its in-game size, on paper `#F5ECD9` and on desk basalt `#1C1513`.

### PR order

| PR | Assets | Why first |
|---|---|---|
| **RC1 — raid feel** | ART-01 die, ART-02 dice tray, ART-03 step coins; the library, processor and validator | The raid stage (doc 98 step 2) |
| **RC2 — stamp set** | ART-04 | Board tiles, statements, rooms |
| **RC3 — dock and buttons** | ART-06 GO ticket, ART-07 stamp-press and secondary buttons | The dock on every screen |
| **RC4 — Pip and Notices** | ART-12 Pip poses, ART-16 Notice Board pictogram | First run; Town tab row |
| **RC5 — stationery kit** | ART-08 card, ART-09 folder and tabs, ART-10 letterhead and receipt edge, ART-11 wax-seal ring | Every sheet |
| **RC6 — rewards** | ART-13 loot card, ART-14 damage digits and CRIT, ART-15 confetti and coin fly-up | Raid won, battle |
| **RC7 — icons and signage** | ART-05 fork decals and Big Call ribbon, ART-17 inbox and memo icons, ART-18 plaques, ART-19 day-route markers, ART-21 takeover desk, ART-20 rank seals (last) | Polish |

RC1–RC4 together would have unblocked the raid stage, the dock and the first run (withdrawn).

**Not needed:** the source's ART-22 (printed board frame), ART-23 (five folder-tab pictograms) and ART-24 (wide street panorama) were for prototypes A and B only.

### RC1 — raid feel

| ID | Asset | Screens | Canvas | Files | Notes |
|---|---|---|---|---|---|
| ART-01 | **Cut-paper die** | Raid roll (dice tray), first roll, Roll button icon | 256×256 each | `art01-die-face-1` … `-6`; `art01-die-tumble-1` … `-4` (one at 45°); `art01-die-shadow` (contact shadow) | Cream cardstock cube with a slight layered-paper bevel. Pips are punched holes showing dark red `#741D17`. White cut outline. Replaces today's glossy 3D die. Same cube size and centre in every frame. |
| ART-02 | **Desk-blotter dice tray** | The empty band under the raid board | 1170×300 (3× of 390×100), 9-slice | `art02-tray-base` (with `slice`), `art02-tray-inner_shadow`, `art02-tray-corner` (top-left brass cap; the game mirrors it for the other three) | Dark warm leather `#2B201B` with an inset rim. The die and the big rolled number sit on it. |
| ART-03 | **Step coins** | Raid board, hops 1–6 | 96×96 each | `art03-step-<n>-<state>` for n = 1…6 and state = `upcoming` (cream, ink ring), `current` (stamp red, cream ring), `done` (faded umber): 18 files | Embossed paper disc with a slight drop shadow. The number must read at 21 px. |

### RC2 — stamp set

| ID | Asset | Screens | Canvas | Files | Notes |
|---|---|---|---|---|---|
| ART-04 | **Rubber stamps** | Board tiles, Quarterly Statements, Dungeons page, Site Visit, battle incidents, Head Office | 512 px wide, height to fit the word, unrotated | **Green ink:** `art04-stamp-held`, `-approved_small`, `-lv_check` (LV ✓). **Red ink:** `art04-stamp-breached`, `-overrun`, `-trapped`, `-spiked`, `-empty_desk`, `-urgent`, `-complaint_filed`. **Grey ink:** `art04-stamp-not_reached`, `-next_turn`, `-chosen`, `-picked`, `-filed`, `-near_miss`, `-combo_x2`, `-combo_x3`. Plus `art04-stamp-backing` (cream paper chip, soft shadow, 9-slice with `slice`) | Same ink family as `stamp-approved` / `stamp-written_off`: uneven pressure, slight bleed, double border. Legible at 64 px wide on the dark board, with the backing chip behind it. (R2G #154's lesson: bright ink, letters never muddied.) |

### RC3 — dock and buttons

| ID | Asset | Screens | Canvas | Files | Notes |
|---|---|---|---|---|---|
| ART-06 | **GO docket ticket** | Bottom dock on every non-raid screen; GO long-press | 780×174 (3× of 260×58), 9-slice middle | `art06-go-<state>` for state = `idle`, `pressed`, `neutral` (grey, when a sheet owns the screen), `holding` (pairs with ART-11) | A paper ticket at left with a stretchable middle, and a red stamp block at right lettered "GO". A perforation line and top and bottom notches between them. The stamp block is red `#A6322A` with a double inner cream ring, paper grain and a 3 px darker pressed edge. "GO" is set in a condensed stamp face. |
| ART-07 | **Stamp-press and secondary buttons** | Every primary ("Open the doors", "Do the fix", "Hire Skab for this desk") and secondary | 9-slice, 360×156 (3× of 120×52) | `art07-btn_primary-<state>` and `art07-btn_secondary-<state>` for state = `idle`, `pressed`, `disabled` (grey, dashed edge) | Primary: matte red with paper grain, double inner ring and a 3 px darker bottom edge. Secondary: cream with a 1.5 px ink outline. No text in the file: the game sets the label. |

### RC4 — Pip and Notices

| ID | Asset | Screens | Canvas | Files | Notes |
|---|---|---|---|---|---|
| ART-12 | **Pip poses** | Docked Pip note (first run, tutorial beats), "Pip's pick" | 512×512 busts | `art12-pip-pointing` (teaching), `-clipboard` (explaining), `-wince` (trap or loss), `-thumbs_up` (win) | The same goblin floor manager as `bust-supervisor-basement`: orange cap, rag, green skin, white sticker outline. **The head is in the same place in all four:** give its centre as `anchor` in the manifest, so a 60 px circle crop stays put. (The cap is the one allowed orange.) |
| ART-16 | **Notice Board pictogram** | Town tab row | 256×256 | `art16-ui-notices` | A corkboard with a pinned memo and a pushpin. Must sit with `ui-dungeons`, `ui-crew`, `ui-tavern`, `ui-blacksmith` and `ui-company`: oxblood, brass and cream, with the same light and outline. Replaces the stand-in pushpin. |

### RC5 — stationery kit

| ID | Asset | Screens | Canvas | Files | Notes |
|---|---|---|---|---|---|
| ART-08 | **Paper card** | Today list, candidate polaroids, room desks, field notes | 9-slice at 3× (e.g. 300×300 with 36 px slices) | `art08-card`, `art08-card-shadow` | Cream `#FBF6EA` with a faint deckle edge and very subtle grain. |
| ART-09 | **Manila folder top and tabs** | Room file sheet, building sub-tabs (Recruit / Crew / Staffing / Mergers …), "Your desk" sheet | Top 1170×180, 9-slice with a stretchable tab at left; tab pieces 9-slice | `art09-folder_top`, `art09-tab-active` (manila), `art09-tab-inactive` (dark `#33261F`) | Manila `#E3CF9F`, a faint coffee stain, a darker fold line. |
| ART-10 | **Quarterly Statement letterhead and receipt edge** | Raid won, raid lost, field notes | Letterhead 1170×170; edge 1170×24, tiles horizontally | `art10-letterhead`, `art10-receipt_edge` | "Infernal Holdings · Quarterly Statement" with a small crest at left, a rule line and a perforation. Matte paper, with a receipt tear along the bottom of the edge strip. |
| ART-11 | **Hold-to-confirm wax-seal ring** | Max buys (Head Office), GO long-press | 192×192 | `art11-seal-1` … `-12` (fills clockwise), `art11-seal-sealed` | Red wax ring with a crest imprint. |

### RC6 — rewards

| ID | Asset | Screens | Canvas | Files | Notes |
|---|---|---|---|---|---|
| ART-13 | **Loot flip card and rarity edges** | Raid won (rare drop reveal) | 1080×1440 (3× of 360×480) | `art13-card_back` (with a CONFIDENTIAL wax sticker), `art13-card_front` (a polaroid frame, cream, slight tilt shadow), `art13-edge-<rarity>` for `common`, `uncommon`, `rare`, `epic`, `legendary` | The rarity edges are coloured paper overlays, not metallic gloss. Use the game's rarity hues, toned to matte paper; they are the one exception to the no-blue/purple rule. |
| ART-14 | **Damage digits, CRIT label, hit flash** | Battle | Digits 96 px tall; CRIT 256×128 | `art14-digit-<g>-<layer>` for g = `0`…`9`, `minus`, `plus` and layer = `fill`, `outline`, `offset`: 36 files. `art14-crit`; `art14-hit_flash` | Cream fill, a 6 px oxblood `#5A1712` outline and a cut-paper feel. CRIT is a torn paper label in red ink. |
| ART-15 | **Shredded-memo confetti and coin fly-up** | Raid won, purchase receipts | 128×128 each | `art15-shred-1` … `-12` (paper, red, green and brass; some with typed lines); `art15-coin-1` … `-6` (a fly-up frame sequence) | Matte paper strips. One file per shred and per frame, not a sheet. |

### RC7 — icons and signage

| ID | Asset | Screens | Canvas | Files | Notes |
|---|---|---|---|---|---|
| ART-05 | **Fork path decals and Big Call ribbon** | Raid fork decision | Decals 256×256; ribbon 600×120 | `art05-chalk-<piece>-<tint>` for piece = `straight`, `turn`, `branch` and tint = `green` (helps them), `red` (hurts them); `art05-big_call` | Chalk on dark stone. The ribbon wraps the two fork tags on decisive forks only. |
| ART-17 | **Inbox and memo icons** | HUD inbox button, "Your desk" sheet, Inbox rows | 256×256 each | `art17-inbox`, `art17-memo_policy`, `art17-envelope_promotion`, `art17-envelope_board` (wax-sealed), `art17-receipt` | The same `ui-*` sticker style. The in-tray must read at 20 px. |
| ART-18 | **Painted building plaques** | Interior headers | 780×232, aligned to each interior's blank sign | `art18-plaque-mixer` ("The Mixer", brass on an oxblood plaque, on `interior-mergers`); `art18-plaque-training` ("Training Room", chalk on the board, on `interior-training`); `art18-plaque-smithy` ("Smithy", a painted iron sign, on `interior-forge`) | Painted into the scene, not UI text. Hand lettering is welcome. The contact sheet shows each one on its interior. |
| ART-19 | **Site Visit day-route markers** | Competitor Analysis day route | 128×128 each | `art19-route-<stop>-<state>` for stop = `breakroom`, `department`, `elite`, `shrine`, `ceo` and state = `done` (faded), `today` (ink ring), `upcoming`: 15 files | Paper coins in the house style, replacing the navy blueprint look. The existing `competitor/day_*` icons can be the centre art. |
| ART-21 | **Takeover desk** | Raid won / lost, Statement takeovers | 1170×2532 | `art21-desk`, `art21-desk-vignette` | A warm basalt desk with a faint wood or leather texture, so the paper statement sits on a desk, not on flat brown. |
| ART-20 | **Rank seals R1–R8** (last) | HUD rank button | 128×128 each | `art20-rank-1` … `-8` | Brass wax-seal disc with a numeral; reads at 36 px. Replaces the CSS seal. |

### Delivery tracker (closed: withdrawn 2027-01-01)

| PR | Branch / PR # | Status | A1 review |
|---|---|---|---|
| RC1 | — | withdrawn 2027-01-01 | — |
| RC2 | — | withdrawn 2027-01-01 | — |
| RC3 | — | withdrawn 2027-01-01 | — |
| RC4 | — | withdrawn 2027-01-01 | — |
| RC5 | — | withdrawn 2027-01-01 | — |
| RC6 | — | withdrawn 2027-01-01 | — |
| RC7 | — | withdrawn 2027-01-01 | — |

A1 reviews each PR against this section, as for R2G:
- the processor, bake `--check` and the strict validators;
- the contact sheet;
- and, once wired behind `redesignC`, captures at 390×844 before and after.

A1 holds a PR whose asset breaks the house style or the palette, sends the reason to the lead for this doc, and merges the rest.

## R2F — Row 2 fix batch (one PR)

Row 2 is approved. These four fixes are what Tommy and the lead flagged on the 390×844 captures. (#131's seal overlap is already fixed.)

| # | Asset | Problem | Fix |
|---|---|---|---|
| 1 | PS4 **Foundry** rival panel (portrait-stage library, Foundry premises) | It lost its forge: now a blue-grey tool wall | Bring back a lit furnace or molten glow as the focal point, matte paper style. It must read "foundry" at a glance. |
| 2 | PS5 **The Hold Line** panel | Lower wall is sparse; less call-centre than the old panel | Add call-centre detail: headsets, desk partitions, a hold-queue board, ringing phones. |
| 3 | **Gems** resource icon (UI kit, from #113) | The new teal is too close to the teal Soul wisp | Move gems to a clearly separate hue (back toward pink/magenta), matte finish. |
| 4 | Bestiary **CONFIDENTIAL** stamp: `art-source/bestiary-library/folder_classified.png` (from #134) | Embossed version is hard to read | Make it a legible ink stamp (red or dark ink), still papercraft. |

## BL1 — building facade stages (two PRs)

Spec: [doc 92 — building levels](https://github.com/NullableNinja/dungeon-architect/blob/claude/v1-lead-buildings/docs/92_BUILDING_LEVELS.md) (its gold figures are superseded by Q2's pot table; the art section stands) and [doc 93 — compact Town](93_TOWN_COMPACT.md), whose hero band now shows one facade at nearly full screen.

Each of the six Town buildings gets **three visual stages**: **Lv 1–2** (today's look, run-down start-up), **Lv 3–4** (expanded: an extra storey or wing, better sign, more lights), **Lv 5** (flagship: grand, gilded, clearly the best building on the street).

- **Canvas:** identical canvas size, ground line and sign position to the building's current master in `art-source/town-library/<building>/`, so swapping stages never shifts the street. The sign stays fully visible (doc 93 never crops it).
- **Layers:** keep the current layer set per building (base, lit, and any motion cels such as the Forge's smoke and sparks), one set per stage.
- **Names:** `<building>-base.png` stays Lv 1–2; add `<building>-l3-base.png` / `-l3-lit.png` and `<building>-l5-base.png` / `-l5-lit.png` (plus cels with the same suffix).
- **Split:**
  - **BL1a:** Dungeons, Monster Mixer, Tavern (9 stages)
  - **BL1b:** Blacksmith (Forge), Head Office, Notice Board (9 stages)
- **Town Events** is not a levelled building; leave it out.

## BL2 — building-level copy (one PR, copy only)

For each building and level (doc 92's table: 6 buildings × Lv 2–5), write:

- **Title** — the level's name, ≤ 24 characters (e.g. "Monster Mixer · Lv 3 — Talent Agency").
- **Opens** — what it unlocks, plain words, ≤ 60 characters ("Opens Rare recruits").
- **Flavour** — one corporate-dark line, ≤ 70 characters, adult office humour, no puns on the building name.
- **Done memo** — the line on the "New department opened" memo, ≤ 90 characters.

Deliver it as `docs/proposals/bl2-copy.md` (a table). Claude wires it into the content file. Short tab labels are fixed by doc 93: Dungeons, Mixer, Tavern, Forge, Office, Notices.

## R2G — Row 2 holds (five PRs) and the faint stamps

Tommy approved the rest of Row 2 (v0.36.4: `claude/v1-a1` at `6119da1b`). A1 held these five PRs at review. Fix each on its own branch, re-based on `claude/v1-a1` at `6119da1b` or later, and keep the filenames and asset IDs. Each PR ships a before/after contact sheet in `docs/proposals/row2-art/`. The R2F rules above apply. Captures are on `claude/v1-a1` in `worklogs/claude/20261227-claude-v1-a1-041-shots/`.

### 1. #149 — wide Site Visit fallback (75 panels)

- **Assets:** `art-source/competitor-library/walk/` and runtime `src/v04/art/v05/stages/<premises>-<panel>.webp`. That is 15 premises (basement, callcentre, crypt, executive, foundry, hr, kitchen, legal, marketing, parking, postal, servers, sewer, tower, vault) × 5 panels (`walk_1`–`walk_4`, `secret`).
- **Problem:** the wide crops lost each premises' scene and palette.
  - The **callcentre** cubicles, headsets and switchboard became an empty teal wall with a few headphones on hooks.
  - The **tower** telescope and night window became plain cabinets.
  - The **foundry** turned from warm forge orange and red to cold teal.
  - Most panels have a large empty lower wall. It is the R2F "lost fire" / "sparse wall" problem spread to 75 panels.
- **Fix:**
  - Keep each panel's own scene and colour family from today's panel (the version on `claude/v1-a1` before #149):
    - the call-centre cubicles, headsets and switchboard;
    - the tower telescope and night window;
    - the foundry furnace, glow and warm palette;
    - the same for every premises.
  - Fill the lower wall with that premises' furniture: desks, counters, machines.
  - Keep the blank sign plate where it is (the game hangs the sign on it), and keep the open floor band and floor line.
  - It must pass `art-source/competitor-library/validate.py` and `art-source/biome-library/validate.py --portrait --strict`.

### 2. #152 and #162 — restack only

- **Assets:** #152's Site Visit cards, badge kits and event rooms; #162's agents, rivals, busts and doors.
- **Problem:** none in their own art; both look fine. But #152's branch sits on #149, and #162 on #152, so neither can merge while #149 is held.
- **Fix:**
  - Rebuild each branch from `claude/v1-a1` at `6119da1b` with only its own commit (one each) and no #149 files.
  - Base #162 on #152, or on `claude/v1-a1` if independent.
  - Re-run the processor, bake and `--check`, and the competitor validator.
  - Change no art.

### 3. #157 — v1 icons are double-exposed

- **Assets:** `art-source/v1-library/` and runtime `src/v04/art/v05/v1/`.
  - Doubled: `corner_black`, `corner_kraft`, `incident_audit`, `incident_coffee_break`, `incident_double_shift`, `incident_fire_drill`, `incident_hr_complaint`, `incident_mandatory_fun`, `incident_performance_review`, `incident_power_cut`, `incident_team_building`, `incident_walkout`, `red_tape_complaint` and `permit_emblem`.
  - Smeared: `synergy_thread`.
- **Problem:** each icon shows two copies of its subject laid over each other, one translucent and offset. For example, `incident_audit` has two magnifiers and `incident_fire_drill` two bells. The corners have a ghost corner behind them, and `synergy_thread` is a blurred streak.
- **Fix:**
  - One clean paint per icon, one subject, fully opaque matte paper with the white die-cut edge.
  - No overlay of the old icon.
  - Same 128 px canvas and the same centring as today.
  - The rest of #157 (binder page, frames, letterhead, mugshot wall, nemesis trophy, seating chart, stamps, tabs, clips) can ship in the same PR once the doubled icons are clean.

### 4. #146 — v0.4 compatibility sprites are drawn too small

- **Assets:** `art-source/v04/` and runtime `src/v04/art/`:
  - adventurers: `barbarian`, `bard`, `champion_archmage`, `champion_bard`, `champion_paladin`, `cleric`, `knight`, `mage`, `paladin`, `ranger`, `rogue`;
  - monsters: `goblin_grunt`, `goblin_shaman`, `imp_marketing`, `mimic_accountant`, `ogre_bouncer`, `skeleton_clerk`, `slime_intern`, `spider_hr`;
  - backgrounds: `battle_basement`, `battle_crypt`, `battle_vault`, `bg_blacksmith`, `bg_company`, `bg_tavern`.
- **Problem:**
  - The sprites were repainted at true scale, small in the cell: art height fell from 0.77 of the 384 px cell to 0.32–0.55 (the mimic and the slime to 0.32).
  - The v0.4 `Sprite` draws these fit-to-box, with no true-scale step, so they would show tiny wherever it is used.
  - The **cleric** also changed from today's blonde with the sun staff to a different, hooded character.
- **Fix:**
  - Repaint the 19 sprites **fit-to-box**, as today: art about 0.77 of the cell height, feet at the same line, centred.
  - Keep each character's identity, including the cleric.
  - The six backgrounds are fine and can stay as painted.

### 5. #154 — faint ink stamps

- **Assets:** UI kit stamps `stamp_confidential` (entry `confidential`) and `stamp_past_due` (entry `past_due`): `art-source/ui-kit/stamps/` and runtime `src/v04/art/v05/ui/stamp-confidential.webp` and `stamp-past_due.webp`.
- **Problem:** both went darker and lower-contrast (a deep red on dark paper), so the word is hard to read. It is the same faintness Tommy flagged on the Bestiary CONFIDENTIAL folder (R2F #4).
- **Fix:**
  - Bright, legible ink-stamp lettering (red, readable at 64 px), with the rubber-stamp texture kept but not muddying the letters.
  - Match the contrast of the other stamps in the set, such as `stamp-hired` and `stamp-promoted`.
