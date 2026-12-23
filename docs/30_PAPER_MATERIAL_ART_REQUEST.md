# Paper Material: ChatGPT art and text request (v0.8 "The Architect Update" plus the doc 29 remainder)

**Date:** 2026-12-23 · **Requested by:** Tommy ("so long as it stays with a papercraft feel ... basically Google Material Design meets Paper Mario") · **Art direction:** Paper Material (the reskin art direction, summarised in §1; engineering side in [doc 31](31_PAPER_MATERIAL_UI_SPEC.md)) · **Design inputs:** the designer brief for v0.8 (WP-01 to WP-15), the [v0.7 request](29_V07_CHATGPT_REQUEST.md), the [art production brief](22_ART_PRODUCTION_BRIEF.md) · **Base:** `claude/focused-ptolemy-0g8hln` at 369c756 (the Codex art stack #11–#25 is merged).

## What this request is

This is ONE request in **five batches**, ordered by how often a player sees the result. Batch 1 can start today. It covers three things:
1. **What doc 29 still owes:**
   - looks for the 24 new monster types, plus their `monsters.json` text;
   - career Title badges and their effects, plus `careers.json`;
   - the Case Files frames, binder and stamp, plus `caseFiles.json`;
   - Daily Briefing art, plus `daily.json`.

   All of it is redone under Paper Material. **This doc supersedes doc 29 §3's batch plan for those items.** Doc 29 §5, §7, §8 and §9 stay binding for ids, layouts and text schemas, except where this doc amends them.
2. **New v0.8 needs:**
   - the reward-moment kit (WP-06);
   - Red Tape (WP-02), Winded (WP-01) and threat stamps (WP-08);
   - the "While you were away" haul (WP-05) and goal chips (WP-11);
   - Remodel and the three special rooms (WP-12);
   - room names (WP-10), the coach pointer (WP-04) and Shred (C-2).
3. **Redos:** only delivered art that truly breaks the look.
   - Postal and Kitchen boards and tiles: wrong perspective and composition.

   Everything else delivered so far passes (§11).

**Superseded and unchanged:**
- The doc 24 UI-kit prompt is fully delivered; this doc extends that kit and does not redo it.
- Doc 25 (the resource list) points here for v0.8.

---

## 0. What to paste (Tommy)

Paste the box below into ChatGPT with `BATCH = 1`. Attach the four reference images listed in the box. When batch 1 is merged, paste the same box again with `BATCH = 2`, and so on. ChatGPT reads the rest of this document in the repo.

````text
You are the artist and writer for "Dungeon Architect" (repo NullableNinja/dungeon-architect): a portrait mobile
idle/roguelite where a corporation in Hell runs dungeons, its monster employees defend them, and adventurer parties
raid them on a dice-driven floor-plan board. Adult cartoon "Corporate Hell" energy (Disgaea, Hazbin Hotel), PG-13,
deadpan corporate jokes. Your earlier deliveries (v0.4-v0.7 art and text, the ui-kit, biome, gear, trap, fx,
portrait, director and company libraries) are merged and live. Thank you. This is the "Paper Material" pass.

BATCH = 1        <- deliver ONLY this batch (1, 2, 3, 4 or 5), then stop.

READ FIRST, in the repo (branch claude/focused-ptolemy-0g8hln):
1. docs/30_PAPER_MATERIAL_ART_REQUEST.md: the binding spec. §1 is the style, §2 the rules, §3 the batches,
   §4-§8 the deliverables (exact ids, files, sizes, cells, manifests, text schemas), §9 validators, §10 checks.
2. docs/29_V07_CHATGPT_REQUEST.md §5 and §7-§9: binding for the doc 29 items this request carries, except where
   doc 30 amends them.
3. docs/22_ART_PRODUCTION_BRIEF.md §1 and §3 (facing, formats, manifests).
4. The code files each section names: copy ids from them; never invent or rename an id the code already has.

STYLE: "Paper Material" = Google Material Design's paper-and-ink system meets Paper Mario. Everything is real
cut cardstock: visible stacked layers (3-5 for props and monsters, 5-7 for legendaries and grand pieces), each
layer with a thin LIGHTER bevel on its upper-left edge and a darker cut edge on its lower-right edge, a small soft
offset shadow from each layer onto the one below. ONE light: a desk lamp at the upper left; every internal shadow
falls down and to the right. Nothing glows: no bloom, halo, lens flare or airbrushed light; light is shown only as
thin translucent vellum paper layers. Materials: black cardstock (#170a0d/#22111a), crimson card (#b3122e), gold
FOIL board (#e7b84c, flat metallic, embossed, never chrome), cream bond paper (#f1e3d3), manila (#d9b77e), mint
card (#3ecf9a), arcane violet vellum (#9b7bff), hot pink (#ff3d8b) only as small foil accents. Characters keep
the warm library palette (parchment #F5E5C8, plum #362833, burgundy #77384A, terracotta #B66B47, goblin green
#687343, gold #E3AE50) with Corporate Hell colours as accents only. Restrained cardstock grain. No text, letters
or numbers in any art except rubber stamps. Original designs only.
Do NOT paint a white outline, halo or rim around any figure or icon: the game cuts the white die-cut edge itself.
Do NOT paint a ground or cast shadow under figures or objects: the game places a contact shadow.

ATTACH and match in technique: art-source/paper-kit/reference_sheet.webp (from batch 1 onward, once it exists;
in batch 1 you CREATE it first), art-source/v05/monster-library/goblin_grunt_a.webp (character format and
scale), art-source/ui-kit/icons_ui.webp (icon material and scale), art-source/v05/boards/board_foundry.webp
(board composition).

DELIVERY for batch N:
- Branch codex/paper-material-batch-N from the latest claude/focused-ptolemy-0g8hln.
- Touch ONLY the art-source/<library>/** folders and src/v04/content/*.json files that doc 30 §3 lists for batch N.
- One commit with the files, each touched library's manifest.json (cumulative: append, never renumber or delete),
  validate.py (updated to accept the new batch while keeping every earlier check), README.md gallery and NOTES.md,
  one appended PROJECT_LEDGER.md entry and worklogs/codex/<change-id>.md, change id
  YYYYMMDD-codex-paper-material-batchN-001 (AGENTS.md).
- Before committing: run every validate.py for the libraries you touched (each prints one PASS: line), check every
  JSON parses, and for batches 1-2 run: npx vitest run tests/v04-content-delivery.test.ts tests/v07-roster.test.ts
  Paste the PASS lines, the test summary and the payload size into the ledger entry.
- If you cannot push, deliver a zip with the same folder structure.

RULES: monsters, staff and Directors face RIGHT, adventurers and investors LEFT; transparent RGBA except files
doc 30 marks opaque; no baked rarity glow, frame or sparkle (code draws rarity as card rims); visible content keeps
the clear margins doc 30 §2 gives (12 px inside every 256 px cell); unused cells exactly alpha 0; PG-13; no
third-party IP.
````

---

## 1. Paper Material, for the artist

### 1.1 The idea
*Corporate Hell is a pop-up book of company paperwork.*
- **The interface** is black cardstock, crimson card, gold foil and cream documents, all lit by one desk lamp at the upper left.
- **The board** is a diorama tray of punched chits.
- **The characters** are die-cut standees.
- **Rewards** land like a rubber stamp.

The code draws the interface paper (panels, buttons, elevation shadows, rarity rims, white die-cut edges; see doc 31). The art supplies the **objects** that sit in it.

### 1.2 Consistency anchor: the reference sheet (batch 1, made FIRST)
`art-source/paper-kit/reference_sheet.webp` is **1536×1024, opaque**. It is generated first in batch 1, and **it is attached to every later prompt and batch**. Lay it out on a near-black desk (`#0b0607`) with a faint warm lamp pool at the upper left. It has three rows, with no text anywhere (swatch order carries the meaning):

| Row | Content (left to right) |
|---|---|
| 0: materials | Nine square card swatches about 140 px each, each a little stack of 3 sheets offset down-right so the cut edge shows: black card (`#22111a` face, `#4a2a30` edge), crimson (`#b3122e`, edge `#5e0718`), gold foil (`#e7b84c`, edge `#8a5a1c`, embossed diamond), cream bond (`#f1e3d3`, edge `#cdb79c`), manila (`#d9b77e`, edge `#9c7a45`), mint (`#3ecf9a`, edge `#1f8f66`), arcane vellum (translucent `#9b7bff` over cream), hot-pink foil strip (`#ff3d8b`) on black card, white die-cut card (`#fffaf0`) |
| 1: objects | A punched round board chit (black face, crimson rim layer, 3 px core edge); a crimson card button with a gold foil trim layer; a wax seal (crimson, gold scalloped rim); a red rubber-stamp impression on cream (a blank rounded rectangle, no word); a folded paper cube die; a gold map pin through a cream index card |
| 2: figures and light | One monster employee standee (a goblin in a tie) cut in 4 layers, with **no painted outline**, shown beside the same goblin on a small folded base tab; a lamp-direction cue (a paper arrow from the upper left pointing down-right); a stack of 5 sheets fanned to show the layer thickness and bevels |

Acceptance: the light comes from the upper left in every element; nothing glows; edges show lighter bevels on the upper-left and darker cut edges on the lower-right.

### 1.3 Light, layers, edges

| Rule | Detail |
|---|---|
| Light | One key light, upper left, about 45° elevation. Internal shadows fall down-right. No rim light from the right. No cast or ground shadows. |
| Layers | Icons and props: 2–4. Monster employees and staff: 3–5. Legendary types, champions, Directors, chests: 5–7. Stages and boards: 4–6 depth planes. |
| Bevel and cut edge | Each layer: a 1–2 px lighter bevel on the upper-left edges and a 1–2 px darker cut edge on the lower-right (at 256 px scale). |
| Foil | Gold foil is a flat warm metallic with one soft diagonal sheen and an embossed edge. Never chrome, never a reflection map, never sparkle stars. |
| Vellum | Magic, souls, ice and shields are translucent paper layers, never glow. |
| White edge | **Never painted.** The processor adds it (2.4% of the cell side). Keep the clear margins in §2. |

---

## 2. Standing rules (all batches)

- **Branch and files:**
  - one branch per batch (`codex/paper-material-batch-N`);
  - touch only the folders and JSON files §3 lists for that batch;
  - never edit code, `art-source/v04/**`, `art-source/v05/**`, or delivered sheets that §3 does not name for a redo.
- **Records:** one appended `PROJECT_LEDGER.md` entry and one `worklogs/codex/<change-id>.md` in the same commit. The change id is `YYYYMMDD-codex-paper-material-batchN-001`.
- **Manifests are cumulative:**
  - append sheets and entries;
  - every new sheet record carries `"batch"`, the library's next batch number (the numbers are given per file below);
  - validators keep every earlier check and add the new ones.
- **Clear margins:** the processor cuts the white die-cut edge, so it needs room.
  - **256 px cells:** visible content (alpha > 40) inside **12..244** on every side.
  - **512 px cells:** visible content inside **24..488**.
  - **Single images** (chests, envelopes, card back): at least 4% of the width clear on every side.
  - Character baselines are unchanged: feet at y ≈ 225 in 256 px cells (216–230).
- **Cells:**
  - unused cells are exactly alpha 0;
  - cell borders are transparent;
  - no two frames are identical;
  - WebP, lossless or q90 (PNG only if WebP is impossible, with the same stems).
- **Budgets:**
  - character atlases ≤ 450 KB each;
  - icon atlases ≤ 300 KB;
  - single images ≤ 350 KB;
  - stages and boards ≤ 900 KB.
- **Content:**
  - no text in art, except rubber stamps (the word is given per stamp);
  - facing as in the box;
  - PG-13;
  - original names only.

---

## 3. Batches (most visible first)

| Batch | Contents | Images | Libraries and files touched | Why now |
|---|---|---|---|---|
| **1** (today) | Reference sheet; **paper-kit emblems** (16: Winded, Red Tape, permit, Remodel, the 3 special-room chit faces, goals, haul, Interim Supervisor, Relocate, Get Stronger, Shred, synergy); **ornaments** (16: clip, tape, pin, wax seals, envelope, pointer finger, sign plate, pennant, foil star…); 3 threat stamps; **24-type looks 01–02 for `roster_03` and `roster_04`** (epics and legendaries first, which the contract reveal needs); text: the 24 `monsters.json` entries and `roomNames.json` | **8** | `art-source/paper-kit/**`, `art-source/ui-kit/stamps/**` and the ui-kit manifest/validator, `art-source/roster-library/**`, `src/v04/content/monsters.json` (append only), `src/v04/content/roomNames.json` (new) | The new types fight in every raid on placeholder figures; every v0.8 work package needs an emblem; the threat read and Red Tape ship first |
| **2** | Looks 01–02 for `roster_01`, `roster_02`; the **reward-moment kit**: `fx_paper_01` (confetti, seal break, Red Tape snip, Merger slam, coin chips, synergy thread), card back, haul header, 5 reward stamps; 4 textures | **14** | `art-source/roster-library/**`, `art-source/fx-library/**` (batch 3 sheet only), `art-source/paper-kit/**`, `art-source/ui-kit/stamps/**`, `art-source/ui-kit/textures/**` | Every reward moment (hire, contract, Merger, chest, claim, collect, clear, statement) |
| **3** | Doc 29 careers and Case Files under Paper Material: Title badges, `fx_career_01`, 3 card frames, binder page, page tabs, CASE CLOSED; text `careers.json`, `caseFiles.json` | **8** | `art-source/company-library/{careers,casefiles}/**`, `art-source/fx-library/**` (batch 4 sheet only), the two JSON files | Personnel files and the binder are on screen daily |
| **4** | Looks 03–06 for all 24 types (`roster_05`–`roster_12`); Daily Briefing header strip and objective icons; text `daily.json` | **10** | `art-source/roster-library/**`, `art-source/company-library/briefing/**`, `src/v04/content/daily.json` | Variety and the one-column Briefing (WP-13) |
| **5** | **Redo:** the Postal and Kitchen board backdrops and tile atlases | **4** | `art-source/biome-library/{postal,kitchen}/{board,tiles}.webp` and the biome manifest/validator | Divisions are reached later; their art is the only delivered set that breaks the board |

Total: 44 images, 144 monster looks (288 frames), and 5 text files.

---

## 4. Batch 1

### 4.1 `art-source/paper-kit/` (new library)
Files:
- `reference_sheet.webp`: 1536×1024 **opaque** (§1.2).
- `emblems_01.webp`: 1024×1024 RGBA, 4×4 of 256.
- `ornaments_01.webp`: 1024×1024 RGBA, 4×4 of 256.

**Emblems** are game icons, the same material and scale as `art-source/ui-kit/icons_ui.webp`. Each is a centred layered card object with about 14% padding (inside 12..244), readable at 24 px.

`emblems_01.webp`, row-major:

| Cell | Id | Used by (code to come) | Object |
|---|---|---|---|
| 0 | `winded` | WP-01 status chip "Winded ×N" on the party bar and threat read | A crumpled paper sweat-drop chit with two little motion ticks, mint-grey |
| 1 | `red_tape` | WP-02 token (hold 0–3) | A looped crimson ribbon tied in a bow, with a small gold wax dot at the knot |
| 2 | `permit` | WP-12 permit allowance | A cream permit slip with a perforated edge and a blank crimson stamp box |
| 3 | `remodel` | WP-12 Remodel button on Home | A rolled blueprint (blue-violet paper, cream grid) with a pencil across it |
| 4 | `tile_break_room` | WP-12 special room chit face | A tiny staff lounge: a sagging couch and a coffee machine with a paper steam curl |
| 5 | `tile_records` | WP-12 special room chit face | A filing cabinet with one drawer open and folders fanned out, a scroll on top |
| 6 | `tile_furnace` | WP-12 special room chit face | A squat iron furnace mouth with cut-paper flames and a coal scuttle |
| 7 | `synergy` | WP-12 synergy list | Two small round chits joined by a gold thread with a knot |
| 8 | `goal_now` | WP-11 Home goals ladder, "Now" | A crimson pennant flag on a gold pin |
| 9 | `goal_today` | WP-11 "Today" | A small clipboard with a ticked box (tick only, no writing) |
| 10 | `goal_long` | WP-11 "Long" | A black binder with a gold ribbon bookmark |
| 11 | `haul` | WP-05 "While you were away" and Collect all | An overflowing out-tray of gold coins, a soul vial and a gem |
| 12 | `interim_supervisor` | WP-03 Interim Supervisor card | A blank clip-on name badge on a crimson lanyard (blank: no words) |
| 13 | `relocate` | WP-10 Relocate team | A cardboard moving box with a curved arrow cut from crimson card |
| 14 | `get_stronger` | WP-08 Get Stronger card | A dumbbell made of rolled paper tubes with gold foil end caps |
| 15 | `shred` | C-2 Shred (sell and salvage merged) | A small paper shredder with paper strips and a little bone coming out |

**The special-room faces (cells 4–6) are chit faces.** The code clips them into a round board chit, so keep the object inside a **circle of diameter 200 px centred in the cell**, on a transparent background (no slab).

`ornaments_01.webp`: shared decorative pieces. The code places, rotates and mirrors them. Same padding rules.

| Cell | Id | Use | Object |
|---|---|---|---|
| 0 | `paper_clip` | Portraits on CVs, case files and contract | Gold-foil paper clip, upright |
| 1 | `tape_a` | Pinned notes and toasts | A strip of translucent crimson washi tape, torn ends, horizontal |
| 2 | `tape_b` | as above | A cream masking-tape strip, torn ends, horizontal |
| 3 | `map_pin` | Strategy Board index cards | A gold map pin, seen from slightly above |
| 4 | `wax_seal` | Contract reveal (WP-06), alarm gates | A whole crimson wax seal, gold scalloped rim, **blank** centre |
| 5 | `wax_seal_broken` | Contract reveal | The same seal cracked into two halves with crumbs |
| 6 | `torn_corner` | Damaged-standee decal (top-right corner piece) | A torn corner of cream card showing paper fibres along the tear |
| 7 | `crease` | Low-HP and KO overlay | A diagonal fold line: one light and one dark stripe, translucent, the cell's full diagonal |
| 8 | `photo_corner` | Case Files and CVs | A black photo-mount corner (top-left orientation) |
| 9 | `pointer_finger` | WP-04 coach pointer | A cream paper glove hand pointing straight DOWN with a crimson cuff |
| 10 | `envelope_closed` | WP-06 contract reveal, step 1 | A crimson contract envelope, flap closed, a blank wax-seal spot in the middle |
| 11 | `envelope_open` | Contract reveal, step 3 | The same envelope, flap open, a cream contract card half out (blank) |
| 12 | `sign_plate` | WP-10 room-name sign on boss rooms and chits (the code prints the name) | A blank horizontal crimson card sign hanging from two short gold chains, wide aspect, centred |
| 13 | `deco_corner` | Panel and certificate corners | Gold-foil art-deco filigree corner with small horns (top-left orientation) |
| 14 | `pennant` | Reachable-tile marker on the board | A hot-pink paper pennant on a gold pin, pointing right |
| 15 | `foil_star` | Merger stars, rarity beat | A five-point gold foil star sticker, slightly embossed |

### 4.2 Threat stamps: `art-source/ui-kit/stamps/`
These follow the delivered stamp format exactly (`approved.webp` and the rest):
- 1024×512 RGBA;
- one ink colour, slight ink texture, a double-rule rounded border;
- the word in condensed capitals, legible;
- transparent background.

| File | Word | Ink |
|---|---|---|
| `favoured.webp` | FAVOURED | mint `#1f8f66` |
| `even.webp` | EVEN ODDS | gold `#a8741a` |
| `risky.webp` | RISKY | crimson `#b3122e` |

**Manifest (`art-source/ui-kit/manifest.json`):**
- append sheets `stamp_favoured`, `stamp_even`, `stamp_risky`, each with `"batch": 2` (the ui-kit's next batch), `cellWidth` 1024, `cellHeight` 512, 1×1, `"transparent": true`;
- append entries `favoured`, `even`, `risky` with `"kind": "stamp"`;
- the validator accepts 11 stamps after this batch.

### 4.3 Looks 01–02, `roster_03` and `roster_04`: `art-source/roster-library/` (new library)
**Format and content:** doc 29 §5.1–§5.3 **exactly**:
- 1024×1536 RGBA, 4×6 of 256;
- one type per row: cells `4r`/`4r+1` are look 01 idle/action, `4r+2`/`4r+3` are look 02 idle/action;
- facing right;
- feet baseline 216–230;
- more than 1,500 visible pixels per cell.

**Amended:**
- (a) margins 12..244 (§2);
- (b) the §1 style addendum: 3–5 layers, and 5–7 for the legendary row types (hydra, dragon, kraken, archdemon);
- (c) in this batch only the two sheets below are delivered.

| Sheet | Rows 0–5 (doc 29 §5.1 numbers) |
|---|---|
| `roster_03.webp` | 13 `banshee_receptionist`, 14 `plague_doctor`, 15 `brimstone_golem_doorman`, 16 `wraith_auditor`, 17 `fallen_angel_chaplain`, 18 `beholder_auditor` |
| `roster_04.webp` | 19 `djinn_concierge`, 20 `chimera_liaison`, 21 `hydra_board_member`, 22 `dragon_cfo`, 23 `kraken_logistics_chief`, 24 `archdemon_vp` |

**Manifest:** doc 29 §5.3, with these values after batch 1:
- `characterCount` 24, `frameCount` 48, `combatMonsterCount` 24;
- `monsterCounts` lists **all 24 ids**: 2 for the 12 delivered types and 0 for the rest;
- sheet records carry `"batch": 1`.

**Validator:** starts from `art-source/v05/monster-library/validate.py`. It checks the per-cell rules (with 12..244), the sheet/row layout, look ids `^<monsterId>_0[1-6]$`, `monsterId` ∈ `V07_MONSTER_IDS` (`src/v04/engine/types.ts`), and that counts equal `monsterCounts`.

### 4.4 Text: `src/v04/content/monsters.json`
Append **all 24** entries now, even though only 12 types get art in this batch. The text is cheap, and the game shows it with placeholder figures. Use doc 29 §5.4 exactly (the schema, limits and order). Do not touch the 8 existing entries.

### 4.5 Text: `src/v04/content/roomNames.json` (new file, WP-10)
Human names for minion rooms, assigned in route order by the code. They replace "Minion room 21" everywhere.
```json
{ "schemaVersion": 1,
  "themes": {
    "basement": ["<8 unique names, each <= 22 chars>"], "crypt": [], "vault": [], "sewer": [], "foundry": [],
    "tower": [], "postal": [], "kitchen": [] } }
```
- 8 themes (the 6 in `THEME_IDS` plus the divisions `postal` and `kitchen`) with exactly 8 names each.
- Office-satire place names that fit the theme. Examples: "The Copy Room" and "Lost & Found" for the basement; "Cold Case Storage" for the crypt; "Petty Cash Annex" for the vault.
- No numbers, no duplicates across the file, PG-13.

---

## 5. Batch 2

### 5.1 Looks 01–02, `roster_01` and `roster_02`
As §4.3, with the doc 29 §5.2 rows:
- `roster_01`: 1–6, from `hellhound_courier` to `gremlin_it`;
- `roster_02`: 7–12, from `cultist_compliance_officer` to `werewolf_night_lead`.

Sheet records carry `"batch": 2`. After this batch the manifest has `characterCount` 48, `frameCount` 96, and every `monsterCounts` value is 2.

### 5.2 `art-source/fx-library/fx_paper_01.webp` (fx-library batch 3)
The fx-library format (art brief §1.8):
- 1024×1536 RGBA, one effect per row;
- impacts are 4 frames (0 contact, 1 peak, 2 break-up, 3 fading);
- loops are 4 frames that flow back to frame 0;
- same centre in every frame;
- cut paper only.

| Row | Entry id | Kind | Plays when (WP) | Look |
|---|---|---|---|---|
| 0 | `confetti_burst` | impact | Rare-or-better rewards, page complete, raid won (WP-06) | Paper confetti rectangles in crimson, gold, cream and hot pink burst up, then flutter down and out |
| 1 | `seal_break` | impact | Contract reveal (WP-06) | A crimson wax seal cracks, the halves fly apart, gold-foil flecks |
| 2 | `red_tape_snip` | impact | A Red Tape token is spent (WP-02) | A crimson ribbon loop is snipped; the two ends spring apart and curl |
| 3 | `merger_slam` | impact | Three cards slam into one (WP-06 Merger) | A ring shockwave of folded paper shards, then three gold foil stars pop out |
| 4 | `coin_chips` | impact | Collect all and income haul (WP-05) | Cut-paper gold coin chips spray outward in an upward arc |
| 5 | `synergy_thread` | loop | A live synergy link between two chits (WP-12) | A short horizontal gold thread with travelling stitches; the stitch pattern advances one step per frame |

**Manifest:** append, using the existing fx-library fields:
- `kind`, `row`, `skillId` null, `evolved` false, `statusId` null, `combo` null;
- `element`: `physical`, or `magic` for `seal_break` and `merger_slam`;
- `fps` 12 for impacts and 8 for the loop, `loop`, `anchor` `center`, `tier` `approved-upcoming`, `name` ≤ 28, four `frames`;
- the sheet record has `"batch": 3` and `"entryCount": 6`.

Update `art-source/fx-library/validate.py` so it accepts this sheet and keeps every batch 1–2 check (including the loot rows and their `state` frames).

### 5.3 `art-source/paper-kit/` additions

| File | Size | Content |
|---|---|---|
| `card_back.webp` | 512×768 RGBA | The back of every reward and Case Files card, for flips (WP-06): black cardstock, a gold-foil art-deco double border, and a central horned company seal in crimson and gold. Outside the card alpha 0; rounded die-cut corners of 24 px; **no outer shadow**. |
| `haul_header.webp` | 1024×512 RGBA | The "While you were away" sheet header (WP-05): a supervisor's desk corner with an overflowing out-tray (gold coins, a soul vial, a gem, a small gear item), a punched time card and a coffee mug. No characters, no text. Centred, about 8% clear margin. |

Manifest entries:
- `card_back`: `"kind": "card_back"`;
- `haul_header`: `"kind": "vignette"`;
- each is a single whole-image frame; the sheet records carry `"batch": 2`.

### 5.4 Reward stamps: `art-source/ui-kit/stamps/` (ui-kit batch 3)
Same format as §4.2.

| File | Word | Ink | Moment (WP-06) |
|---|---|---|---|
| `hired.webp` | HIRED | mint | Hire and contract |
| `merged.webp` | MERGED | gold | Merger |
| `claimed.webp` | CLAIMED | mint | Daily claim |
| `collected.webp` | COLLECTED | gold | Collect all |
| `cleared.webp` | CLEARED | crimson | Dungeon clear |

### 5.5 Textures: `art-source/ui-kit/textures/` (ui-kit batch 3)
These are opaque and seamlessly tileable like the delivered ones, very low contrast (UI text sits on them). `panel_ink.webp` stays the black-card texture.

| File | Size | Content |
|---|---|---|
| `card_crimson.webp` | 512×512 | Crimson `#b3122e` cardstock fibre, 4–5% contrast |
| `paper_manila.webp` | 512×512 | Manila `#d9b77e` kraft fibre, 6–8% contrast |
| `vellum.webp` | 512×512 | Pale lavender `#e9e2ff` translucent-looking vellum fibre (opaque file; the code sets its opacity) |
| `ink_speckle.webp` | 256×256, **RGBA** | Stamp ink mask: black speckle and small voids on transparent, about 85% coverage (the code uses it as `mask-image` on CSS stamps) |

Manifest: append with `"kind": "texture"`. The validator lets `ink_speckle` be RGBA.

---

## 6. Batch 3 (doc 29 careers and Case Files, under Paper Material)

Deliver doc 29 **§7** (careers: `badges.webp`, `fx_career_01.webp`, `careers.json`) and **§8** (Case Files: the 3 frames, `binder_page`, `page_tabs`, `stamp_case_closed`, `caseFiles.json`) exactly as specified there. These amendments apply:

| Item | Amendment |
|---|---|
| Rename | Code is renaming career grades to **Title** (WP-14). File and entry ids are unchanged (`grade_0`…`grade_8`, `renewal_star`); only display text changes. In `careers.json`, `grades[].title` and `line` should use "Title" wording; never say "promotion" (that word is reserved for company rank). |
| `careers/badges.webp` | Pins are **gold foil and crimson card on a short manila lanyard clip**, 3–5 layers, rising grandeur by stacking more foil layers. No enamel gloss, no glow. They must read differently from the horned company rank pins (`ui-kit/ranks.webp`): use rounded badge shapes, not horns. |
| `fx-library/fx_career_01.webp` | Becomes fx-library **batch 4** (not 2: batch 2 is `fx_loot_01` and batch 3 is `fx_paper_01`). Rows are as in doc 29 §7.2, cut paper, with confetti matching `confetti_burst`. The `rarity_promotion` row keeps its id, but its look is the Merger (crimson and hot-pink shards spiralling in). |
| Card frames (`frame_card`, `frame_story`, `frame_champion`) | Materials: `frame_card` manila folder card; `frame_story` crimson card with red tape (no words); `frame_champion` black card with a gold foil double border. Each is 3–4 card layers with bevels; **no outer drop shadow** (the code draws elevation). The window and band geometry is as doc 29 §8.1, with the window exactly alpha 0. |
| `binder_page.webp` | Black leather-grain cardstock binder, a cream page with 3 punched ring holes on the left; very low contrast; opaque. |
| `page_tabs.webp` | Each emblem sits on a small **folder tab** shape (a manila tab with the emblem printed on it), same cell order. |
| `stamp_case_closed.webp` | Same format as the ui-kit stamps (§4.2): crimson, CASE CLOSED. |

Company-library sheet records for these files carry `"batch": 5` (the company library's next).

---

## 7. Batch 4

### 7.1 Looks 03–06 for all 24 types
Doc 29 §5.2 "Batch 3" layout exactly:
- `roster_05`–`roster_12`;
- three types per sheet, two rows per type;
- sheet records carry `"batch": 3` in the roster library.

After this batch the manifest has `characterCount` 144, `frameCount` 288, and every `monsterCounts` value is 6.

### 7.2 Daily Briefing: `art-source/company-library/briefing/` (amended from doc 29 §9)
The Briefing becomes a **single column** of objective cards (WP-13), so the 1024×768 clipboard vignette is replaced:

| File | Size | Content |
|---|---|---|
| `clipboard_header.webp` | 1024×256 RGBA | The top of an art-deco clipboard: a gold-foil clip with horns gripping a cream sheet whose top edge shows, and a coffee ring on the board. The cream area is blank (the code writes on the card below). |
| `objectives.webp` | 1024×1024 RGBA, 4×4 | Exactly doc 29 §9.1: cells 0–8 one icon per `OBJECTIVE_KINDS` kind; cell 9 the streak; cell 10 the claimed seal. Paper Material emblem style as §4.1. |

**Entry ids:**
- `clipboard_header`: `"kind": "vignette"`;
- `objective_<kind>`, `briefing_streak`, `briefing_claimed`: as doc 29.

The company-library sheet records carry `"batch": 6`.

### 7.3 Text: `src/v04/content/daily.json`
Doc 29 §9.2 exactly: at least 60 lines, every kind at least 6, and only the placeholders it lists.

---

## 8. Batch 5 (redo: Postal and Kitchen boards and tiles)

**Why they fail:**
- `postal/board.webp` and `kitchen/board.webp` are isometric dioramas floating in the middle of a flat grey or brown field. The code places tiles on a **walkway ring around the edges**, so those tiles would float on empty paper, and the composition does not match the six approved boards.
- `postal/tiles.webp` and `kitchen/tiles.webp` are isometric platforms, while the other six themes' tiles are top-down square slabs.

The four battle and boss stages of each division **pass** and are kept.

| File | Size | Redo rule |
|---|---|---|
| `postal/board.webp`, `kitchen/board.webp` | 1024×1536 **opaque** | The composition of `art-source/v05/boards/board_foundry.webp`: a full-bleed papercraft frame, seen top-down from slightly above. A wide, clear, low-detail walkway ring hugs all four edges (about 13% of the width on each side). The realm's scenery sits in a central framed panel: Postal = sorting conveyors, pigeonholes, parcels, stamps (no letters); Kitchen = brass hoods, grills, ticket rails, a frosted walk-in. Calm under the tiles. |
| `postal/tiles.webp`, `kitchen/tiles.webp` | 1024×1024 RGBA, 4×4 | The **same format as `basement/tiles.webp`**: top-down square card slabs about 76% of the cell with a raised emblem. The cell order is unchanged from the delivered files (doc 29 §12.1: 0–9 `TILE_IDS`, 10–12 gates, 13–14 the realm's tiles, 15 plain path). The emblem sits inside a central 200 px circle so the code can also show it as a round chit. |

Biome manifest: replace these four files in place (same ids and paths), add `"redo": "paper-material"` to their entries, and keep every other row byte-identical. The validator adds a check that division tile cells are square slabs: for at least 12 of the 16 cells, the alpha bounding box has an aspect ratio between 0.85 and 1.15.

---

## 9. Manifests and validators

### 9.1 `art-source/paper-kit/manifest.json` (art brief §3.2 schema, `entries[]`)
```json
{
  "schemaVersion": 1, "library": "paper-kit",
  "purpose": "Paper Material emblems, ornaments, card back and reference sheet; art only, no mechanics.",
  "frameWidth": 256, "frameHeight": 256, "facing": "n/a",
  "sheets": [
    { "id": "reference_sheet", "file": "reference_sheet.webp", "batch": 1, "width": 1536, "height": 1024, "columns": 1, "rows": 1, "frameWidth": 1536, "frameHeight": 1024, "entryCount": 1, "opaque": true },
    { "id": "emblems_01", "file": "emblems_01.webp", "batch": 1, "width": 1024, "height": 1024, "columns": 4, "rows": 4, "frameWidth": 256, "frameHeight": 256, "entryCount": 16 },
    { "id": "ornaments_01", "file": "ornaments_01.webp", "batch": 1, "width": 1024, "height": 1024, "columns": 4, "rows": 4, "frameWidth": 256, "frameHeight": 256, "entryCount": 16 }
  ],
  "entries": [
    { "id": "reference_sheet", "kind": "reference", "sheetId": "reference_sheet", "tier": "approved-upcoming",
      "frames": [ { "frame": 0, "cell": 0, "x": 0, "y": 0, "width": 1536, "height": 1024 } ] },
    { "id": "winded", "kind": "emblem", "sheetId": "emblems_01", "tier": "approved-upcoming", "use": "WP-01 Winded status",
      "frames": [ { "frame": 0, "cell": 0, "x": 0, "y": 0, "width": 256, "height": 256 } ] },
    { "id": "tile_break_room", "kind": "chit_face", "tileId": "break_room", "sheetId": "emblems_01", "tier": "approved-upcoming",
      "frames": [ { "frame": 0, "cell": 4, "x": 0, "y": 256, "width": 256, "height": 256 } ] },
    { "id": "paper_clip", "kind": "ornament", "sheetId": "ornaments_01", "tier": "approved-upcoming",
      "frames": [ { "frame": 0, "cell": 0, "x": 0, "y": 0, "width": 256, "height": 256 } ] }
  ]
}
```
- **Kinds:** `reference`, `emblem`, `chit_face` (with `tileId`: `break_room`, `records`, `furnace`), `ornament`, `card_back`, `vignette`.
- **After batch 1:** 33 entries (1 + 16 + 16).
- **After batch 2:** 35.

### 9.2 Validator checklist (`art-source/paper-kit/validate.py`; the same items extend the other libraries)
Pillow only, run from the repo root, prints one `PASS:` line. It asserts:
1. Every manifest file exists, every `.webp` on disk is in the manifest, and sizes and modes match (RGB for `opaque`, RGBA otherwise).
2. Ids are unique and exactly the lists in §4–§5, and every cell rect equals its grid cell.
3. Used cells have visible content (alpha > 40) inside **12..244**, borders are transparent, and unused cells have max alpha 0. Chit faces fit inside a 200 px centred circle (every pixel with alpha > 40 lies within radius 100 of (128, 128)).
4. Single images keep 4% clear margins. `card_back` has alpha 0 at all four corners (5×5 px) and is non-empty at the centre.
5. **Paper Material heuristics** (warnings printed, not failures, except the first):
   - no near-white halo: the fraction of edge pixels (alpha 40–200) with all of R, G, B > 235 must be under 20% (a painted white outline fails this);
   - no glow: the alpha ramp at the silhouette edge should be ≤ 4 px wide in at least 90% of sampled edge points.
6. No byte-identical frames, and file sizes within the budgets in §2.

The ui-kit, fx, roster, company and biome validators get the matching additions named in each batch (new ids, counts, batch numbers, margins and the halo check).

---

## 10. Acceptance checks

**Every batch (ChatGPT runs them; Claude re-runs them on review):**
1. Each touched library's `validate.py` prints `PASS:`. Every JSON parses and passes its text checks (ids exactly as the code has them, counts, hard length limits).
2. `git diff --name-only <base>...HEAD` lists only the paths §3 names for the batch, plus the ledger and the work log. `python3 scripts/check_ledger.py --commit HEAD` passes.
3. **Visual review in each README gallery, on BOTH a near-black (`#170a0d`) and a cream (`#f1e3d3`) backdrop:**
   - one upper-left light;
   - no painted white outline, halo or glow;
   - no ground shadows;
   - facing correct;
   - no text except stamps;
   - readable at 24 px (emblems) or 96 px (characters);
   - idle and action clearly the same character.
4. Image budgets are met and sizes are listed in the ledger.

**Per batch:**
- **Batch 1:** reference sheet first; emblems and ornaments complete; 3 threat stamps; `roster_03` and `roster_04` (24 looks); `monsters.json` has 32 entries with the first 8 unchanged; `roomNames.json` has 8 × 8 unique names; the two vitest files pass.
- **Batch 2:** `roster_01` and `roster_02` (all 24 types at 2 looks); `fx_paper_01` with 6 rows and the fx validator still passing batches 1–2; card back, haul header, 5 stamps, 4 textures.
- **Batch 3:** doc 29 §13 batch-2 checks for careers and Case Files, plus the amendments in §6.
- **Batch 4:** 144 looks in 12 roster sheets; Briefing header and objectives; `daily.json` with at least 60 lines.
- **Batch 5:** four redone files; the other 8 division files byte-identical; the square-slab check passes.

---

## 11. Delivered art that passes Paper Material (not redone)

The merged stack was reviewed on a near-black backdrop (contact sheets of every sheet):

| Library | Verdict |
|---|---|
| `ui-kit` icons (32), resources (4), rank pins (12), stamps (8), textures (4), forge header | **Pass.** Layered card emblems in the locked palette, upper-left light, no glow. The rank pins lean metallic but read as foil at UI size. |
| `ui-kit/chests` (6) | **Pass.** Rare and Legendary are paper. The Supply Crate reads more as painted wood than card, but at 84 px with code-drawn elevation it is acceptable. Revisit only if Tommy flags it. |
| `biome-library`: 6 themes' tiles, all battle and boss stages, the division stages | **Pass.** The square slabs become chit faces through a circular mask in code. |
| `gear-library` (144), `trap-library`, `fx-library` batches 1–2, `portrait-library`, `director-library`, `company-library` (strategy, audit, boardroom) | **Pass.** |
| `biome-library` Postal and Kitchen **boards and tiles** | **Fail:** redo in batch 5 (§8). |

---

## 12. Integration notes for Claude (not ChatGPT's work)

1. **Processor:**
   - add `paper-kit` (emblems and ornaments sliced to 128 px; reference sheet not shipped; card back to 256×384; haul header to 512×256);
   - add `roster-library` (strips as for `monster-library`; `MONSTERS` becomes all of `MONSTER_IDS`);
   - add the new ui-kit stamps and textures, `fx_paper_01` and `fx_career_01` strips, and `briefing/clipboard_header`;
   - apply the **die-cut edge bake** (doc 31 §3) to characters, emblems, ornaments and chit faces.
2. **Save repair for new-type looks** (doc 29 §14.3) is needed before batch 1 shows in game.
3. **Contract pool gating (WP-07):** a type is eligible only when its manifest count is greater than 0. After batch 1 only the 12 types in `roster_03` and `roster_04` qualify, and they include every epic and legendary.
4. **Status id `winded`** and the special tiles `break_room`, `records` and `furnace` are provisional until WP-01 and WP-12 land. The art ids above are fixed, and the code maps to them.
5. **Room names:** a loader for `roomNames.json` with a fallback to the current names (WP-10).
