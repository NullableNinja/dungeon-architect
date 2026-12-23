# v0.7 "Company Expansion": ChatGPT art and text request (resource list D1–D9)

**Design:** [v0.7 company expansion](superpowers/specs/2026-12-23-v07-company-expansion-design.md) · **Resource list:** [doc 25 §D](25_CHATGPT_RESOURCE_LIST.md) · **Art rules:** [art production brief](22_ART_PRODUCTION_BRIEF.md) · **Date:** 2026-12-22 · **Requested by:** Tommy ("I agree with all of your ideas, please design them and implement them").

The v0.7 mechanics are already in the code, with placeholder art (crowned monsters for Directors, legacy figures for the 24 new monster types) and placeholder text. This one request covers every v0.7 art and text need: D1 Directors, D2 Item Audits, D3 Investor Buyout, D4 Case Files, D5 Daily Briefing, D6 Strategy Board, D7 Expansion Divisions, D8 careers and D9 the 24 new monster types. It is split into **four batches**, each mergeable on its own. Every id below is copied from the code. Where the code has no id yet, the section says so and fixes the id here.

## Paste this to ChatGPT (copy everything inside the box; change `BATCH` each time)

````text
You are the artist and writer for "Dungeon Architect" (repo NullableNinja/dungeon-architect): a portrait mobile
idle/roguelite where a corporation in Hell runs dungeons, its monster employees defend them, and adventurer parties
raid them. Adult cartoon "Corporate Hell" energy (Disgaea, Hazbin Hotel), PG-13, deadpan corporate jokes.

BATCH = 1        <- deliver ONLY this batch (1, 2, 3 or 4), then stop.

READ FIRST, in the repo:
1. docs/29_V07_CHATGPT_REQUEST.md: the binding spec. §2 has the rules, §3 the batches, §4–§12 the deliverables
   (exact ids, files, sizes, cell layouts, manifest fields, text schemas), §13 the acceptance checks.
2. docs/22_ART_PRODUCTION_BRIEF.md §1 (style, facing, formats) and §3 (manifests, validators).
3. docs/superpowers/specs/2026-12-23-v07-company-expansion-design.md: what each feature does.
4. The code files named in each section: copy ids from them; never invent or rename an id.

STYLE: dimensional layered cut-cardstock papercraft. Match these references exactly in technique:
art-source/v05/monster-library/goblin_grunt_a.webp and imp_marketing_a.webp (character format and scale),
art-source/v05/effects/fireball.webp (depth), art-source/v05/boards/board_foundry.webp and
art-source/v05/backgrounds/boss_final.webp (environments). 3–6 stacked paper layers, a thin lighter bevel on each
edge, a small soft offset shadow, upper-left key light, chibi proportions for characters (head ~1/3 of height).
Corporate Hell accents: black, crimson #b3122e, hot pink #ff3d8b, gold foil #e7b84c, art-deco filigree, horns.
Do NOT paint a white outline or halo around characters: the game draws the white cut-paper edge itself.

PAPER MATERIAL ADDENDUM (binding for every character, Director, investor and icon):
- Clean alpha edge with clear space: the processor cuts a white die-cut edge around every figure, so keep the
  visible silhouette at least 12 px inside each 256 px cell (content within 12..244) and at least 24 px inside
  each 512 px Director cell (24..488). Baselines stay as specified (y ~225 / ~450).
- One light: key light from the upper left. Internal layer shadows fall down and to the RIGHT. Draw NO ground or
  cast shadow under the feet (the game places a contact shadow), and no rim light from the right.
- Layers: monster employees 3-5 stacked card layers; Directors and legendary types 5-7 (grander, more trim).
  Each layer shows a thin lighter bevel on its upper-left edge and a darker card edge on its lower-right edge.
- Palette: characters keep the warm library palette (parchment, plum, burgundy, terracotta, goblin green, gold).
  Corporate Hell black, crimson, hot pink and gold foil appear as ACCENTS (pins, ties, trim, crowns), never as a
  dark wash over the whole figure; the figure must read on near-black (#170a0d) AND on cream (#f1e3d3).
- BATCHES 2-4: do not start them from this doc alone; wait for docs/30_PAPER_MATERIAL_ART_REQUEST.md, which
  aligns their frames, stamps, stages and icons with the Paper Material reference sheet.

DELIVERY for batch N:
- Branch codex/v07-company-batch-N from the latest claude/focused-ptolemy-0g8hln (or main if it has merged).
- Touch ONLY the art-source/<library>/** folders and src/v04/content/*.json files that §3 lists for batch N.
- One commit containing the files, each library's manifest.json, validate.py, README.md (gallery) and NOTES.md
  (anything you could not match), one appended PROJECT_LEDGER.md entry and worklogs/codex/<change-id>.md, with
  change id YYYYMMDD-codex-v07-company-batchN-001 (AGENTS.md).
- Before committing: run every validate.py for the batch (each prints one PASS: line), check the JSON parses,
  and for batch 1 run: npx vitest run tests/v04-content-delivery.test.ts tests/v07-roster.test.ts
  Paste the PASS lines and test summary into the ledger entry.
- If you cannot push, deliver a zip with the same folder structure.

RULES: no text in art except stamps; monsters, Directors and staff face RIGHT, adventurers and investors face
LEFT; transparent backgrounds except stages, scenes, boards and the files the spec marks "opaque"; no baked rarity
glow, frame or sparkle (code draws rarity); original names only; PG-13 (no gore, no nudity, no slurs).
````

---

## 1. Who does what

| Area | Claude | ChatGPT |
|---|---|---|
| Mechanics, numbers, ids in `src/v04/engine`, UI, loaders, processing (`tools/process-*.py`), runtime files in `src/v04/art/**` | ✅ owns | — |
| Source art, manifests, validators, galleries in `art-source/<library>/` | reviews and merges | ✅ produces |
| Names, flavour, lines in `src/v04/content/*.json` | writes loaders, keeps placeholder fallbacks | ✅ writes |
| Effect descriptions (what a node, path, aura or ability does in numbers) | ✅ owns (computed in code) | names and flavours them only |

---

## 2. Standing rules (resource list §E, plus the v0.7 specifics)

- **Branch and files:** one branch per batch (`codex/v07-company-batch-N`). Touch only `art-source/<library>/**` and the `src/v04/content/*.json` files named for that batch. Never edit code, `art-source/v04/**`, `art-source/v05/**` or any content file not named (the one exception: batch 1 **appends** 24 entries to `monsters.json` and leaves its 8 existing entries untouched).
- **Records:** one appended `PROJECT_LEDGER.md` entry and one `worklogs/codex/<change-id>.md` in the same commit (AGENTS.md). Change id `YYYYMMDD-codex-v07-company-batchN-001`.
- **Checks and manifests:**
  - every art library has `manifest.json`, `validate.py` (Pillow only, run from the repo root, prints one `PASS:` line or fails an assertion), `README.md` (each sheet shown inline) and `NOTES.md`;
  - manifests are **cumulative**: a later batch appends sheets and entries and never renumbers or deletes earlier ones; each validator checks the batches present (sheet records carry `"batch": N`);
  - the validator that ships with a batch also checks that batch's text file(s): JSON parses, ids are exactly the code's ids, length limits hold (the limits in §4–§12 are hard limits);
  - validate the JSON before committing.
- **Content rules:**
  - no text in art except stamps (stamp words are listed per stamp);
  - adventurers and investors face LEFT; monsters, Directors and staff face RIGHT;
  - transparent backgrounds (RGBA) except stages, scenes, boards and the files marked "opaque" (`strategy_bg`, `binder_page`);
  - PG-13, original names only.
- **v0.7 specifics:**
  - **White outline:** the game draws the white cut-paper outline around characters (`src/v04/ui/v06.css`). Keep a clean alpha edge: no painted white rim, halo or glow.
  - **Rarity is drawn by code** (frames, tints, glow). A legendary monster type may look grander (more layers, gold trim), but carries no rarity aura.
  - **Cells:** 256 px unless stated; content inside ~12% padding (visible box strictly within 12…244 px: Paper Material addendum); unused cells exactly alpha 0; 1 px cell borders transparent; no two frames identical.
  - **Formats:** WebP (lossless or q90). PNG only if WebP is impossible, with the same stem names.
  - **Budgets:** character atlases ≤ 450 KB each, stages and scenes ≤ 900 KB each, icon atlases ≤ 300 KB each. Report sizes in the ledger.

---

## 3. Delivery batches (smallest and most visible first)

| Batch | Contents | Images | Libraries and files touched | Why first |
|---|---|---|---|---|
| **1** | **D1** six Directors (idle + action) and their portraits; **D9** looks 01–02 of each of the 24 new monster types (48 looks, 96 frames); text: `directors.json`, 24 new `monsters.json` entries | 3 + 4 = **7** | `art-source/director-library/**`, `art-source/roster-library/**`, `src/v04/content/directors.json`, `src/v04/content/monsters.json` | The new types and Directors fight in every raid and are on placeholder figures today |
| **2** | **D6** Strategy Board icons and background; **D8** career-grade badges and the three promotion effects; **D4** Case Files frames, binder page, page tabs and stamp; text: `talents.json`, `careers.json`, `caseFiles.json` | 5 + 2 + 6 = **13** | `art-source/company-library/{strategy,careers,casefiles}/**`, `art-source/fx-library/**` (batch 2 sheet only), the three JSON files | Screens already on the Company tab and in every personnel file |
| **3** | **D9** looks 03–06 of each type (96 looks, 192 frames); **D5** briefing clipboard and objective icons; **D2** four audit stages and the audit stamp; text: `daily.json`, `audit.json` | 8 + 2 + 5 = **15** | `art-source/roster-library/**`, `art-source/company-library/{briefing,audit}/**`, the two JSON files | Variety for the new types; Home's briefing chip; Gear's audit drawer |
| **4** | **D3** boardroom scene, six investors, share certificate; **D7** two Expansion Division realm kits; text: `buyout.json`, `divisions.json` | 3 + 12 = **15** | `art-source/company-library/boardroom/**`, `art-source/biome-library/{postal,kitchen}/**`, the two JSON files | The buyout ceremony UI and the Divisions engine (v0.7b) are not built yet, so this batch can wait for them |

Total: 50 images, 144 monster looks (288 frames), 9 text files. **Not in this request:** the career outfit-accent pilot (D8 "later"), the biome kits for the six existing themes (resource list B3/B4) and the UI kit (B1).

---

## 4. D1 Directors (batch 1) · `art-source/director-library/`

**Code:** `src/v04/engine/directors.ts` (`DIRECTORS` keyed by `ThemeId`; battle unit id `dir:<themeId>`), names from `src/v04/content/dungeons.json` `lordName`. A Director is a theme's Lord who joins the "board" after the first clear of that theme, sits in one dungeon's Director's Chair, fights on the **crew side** (facing right) in the final-boss battle and lends an aura to every battle there.

### 4.1 Who they are (ids and names are fixed)

| Id (`ThemeId`) | Name (`lordName`, do not change) | Theme | Aura (mechanic) | Ability, every 3rd action (mechanic) | Look direction |
|---|---|---|---|---|---|
| `basement` | Baron Grundel of the Boiler | Basement | Goblins +20% attack | **Mob Rule**: all crew +30% speed for 2 actions | Goblin king: boiler-plate crown, pipe-wrench sceptre, steam vents, a megaphone for rallying the mob |
| `crypt` | Countess Morta Ledgerbone | Crypt Annex | Burn, poison and bleed +50% | **Late Fees**: drains 8% max HP from every hero, healing herself | Skeletal countess: high collar, ledger of debts, quill, overdue notices fluttering, purple-black gown |
| `vault` | Grand Treasurer Brassmaw | Vault Division | Raid pot +25% | **Compound Interest**: hits for 1.2×, +20% per previous use | Huge brass mimic-chest treasurer: toothy lid, monocle, abacus, coin stacks |
| `sewer` | Lady Sludgemire | Sewer Services | Heroes start each fight poisoned | **Backflow**: poisons every hero, ×2 if already poisoned | Slime aristocrat: pipes and pearls, valve-wheel tiara, plunger staff, green sludge layers |
| `foundry` | Forge Lord Clangrift | Foundry Works | Traps +40% damage | **Overtime**: crew deal ×1.5 damage for the rest of the fight | Ogre forge boss: welding goggles, anvil hammer, punch-clock on the belt, molten-orange paper flames |
| `tower` | Archdirector Vellumspark | Arcane Tower | Freeze chance +15% for all ice effects | **Bureaucracy**: freezes every hero once per fight | Goblin archmage-bureaucrat: towering scroll robes, red-tape ribbons, rubber-stamp staff, ice-blue paper |

Directors are **bosses**: grander and taller than monster employees (still chibi), each in their theme's colours, with a gold Corporate Hell accent (a lapel pin, cufflinks or a crown trim) that marks them as management.

### 4.2 Files

| File | Size | Layout | Content |
|---|---|---|---|
| `directors_01.webp` | 1024×1536 RGBA | 2 columns × 3 rows of **512×512** | row 0 `basement`, row 1 `crypt`, row 2 `vault`; column 0 idle, column 1 action |
| `directors_02.webp` | 1024×1536 RGBA | 2 × 3 of 512 | row 0 `sewer`, row 1 `foundry`, row 2 `tower`; column 0 idle, column 1 action |
| `portraits.webp` | 1024×1024 RGBA | 4×4 of 256 | cells 0–5 in `THEME_IDS` order (`basement`, `crypt`, `vault`, `sewer`, `foundry`, `tower`): head-and-shoulders bust, facing right, no frame or background; cells 6–15 empty (alpha 0) |

- Full-body cells: facing **right**, side three-quarter, feet on a baseline at y ≈ 450 of the 512 cell (bottom of the visible box between 440 and 460), visible box strictly within 24…488 (Paper Material addendum), same identity, scale and baseline across idle and action.
- **Idle**: a confident management stance. **Action**: the ability (for example Grundel bellowing into the megaphone, Vellumspark slamming the rubber stamp). Small props or paper particles may differ between poses.
- These portraits replace the "6 lords" cells planned for the portrait library (art brief §4.11); the ids keep that brief's convention.

### 4.3 `manifest.json`
```json
{
  "schemaVersion": 1, "library": "director-library",
  "purpose": "Director (theme Lord) battle art and portraits for v0.7; art only, no mechanics.",
  "facing": "right",
  "sheets": [
    { "id": "directors_01", "file": "directors_01.webp", "batch": 1, "width": 1024, "height": 1536, "columns": 2, "rows": 3, "frameWidth": 512, "frameHeight": 512, "entryCount": 3 },
    { "id": "directors_02", "file": "directors_02.webp", "batch": 1, "width": 1024, "height": 1536, "columns": 2, "rows": 3, "frameWidth": 512, "frameHeight": 512, "entryCount": 3 },
    { "id": "portraits", "file": "portraits.webp", "batch": 1, "width": 1024, "height": 1024, "columns": 4, "rows": 4, "frameWidth": 256, "frameHeight": 256, "entryCount": 6 }
  ],
  "entries": [
    { "id": "director_basement", "kind": "director", "themeId": "basement", "name": "Baron Grundel of the Boiler",
      "sheetId": "directors_01", "facing": "right",
      "frames": [ { "pose": "idle", "cell": 0, "x": 0, "y": 0, "width": 512, "height": 512 },
                  { "pose": "action", "cell": 1, "x": 512, "y": 0, "width": 512, "height": 512 } ],
      "actionHint": "Mob Rule: bellows into a megaphone" },
    { "id": "portrait_lord_basement", "kind": "portrait", "themeId": "basement", "sheetId": "portraits", "facing": "right",
      "frames": [ { "pose": "portrait", "cell": 0, "x": 0, "y": 0, "width": 256, "height": 256 } ] }
  ]
}
```
12 entries: `director_<themeId>` ×6 and `portrait_lord_<themeId>` ×6. `validate.py` checks sizes, RGBA, rects equal to cells, the baseline band, non-empty and empty cells, no duplicate frames, the six theme ids (copy `THEME_IDS` from `src/v04/engine/types.ts`) and `name` equal to `dungeons.json` `lordName`.

### 4.4 Text: `src/v04/content/directors.json` (new file)
The Director's **name is not in this file** (it stays `dungeons.json` `lordName`). Mechanics stay as in §4.1; the text flavours them.
```json
{
  "schemaVersion": 1,
  "directors": [
    { "id": "basement",
      "title": "<≤ 32: job title under the name, e.g. 'Director of Boiler Operations'>",
      "bio": "<≤ 160: who they are and why they joined the board>",
      "auraName": "<≤ 24>", "auraFlavor": "<≤ 90: the aura in the company voice; must not contradict §4.1>",
      "abilityName": "<≤ 24: keep the code's name (Mob Rule…) unless yours is clearly better>",
      "abilityFlavor": "<≤ 90>",
      "lines": {
        "join":    ["<≥ 2 × ≤ 110: joins the board after the first clear of its theme>"],
        "tenure":  ["<≥ 2 × ≤ 110: a later clear of the same theme adds tenure (+10% stats)>"],
        "levelUp": ["<≥ 2 × ≤ 90: levelled up with souls>"],
        "seated":  ["<≥ 2 × ≤ 90: placed in a dungeon's Director's Chair>"],
        "enter":   ["<≥ 2 × ≤ 60: the final-boss battle starts>"],
        "ability": ["<≥ 2 × ≤ 60: uses the ability>"],
        "ko":      ["<≥ 2 × ≤ 60: downed in battle>"]
      } }
  ]
}
```
Exactly 6 entries, ids in `THEME_IDS` order.

---

## 5. D9 Expanded Roster: 24 new monster types (batches 1 and 3) · `art-source/roster-library/`

**Code:** `V07_MONSTER_IDS` in `src/v04/engine/types.ts`, numbers in `src/v04/engine/data07.ts`, placeholder text in `src/v04/engine/roster07Text.ts`, looks loaded by `src/v04/engine/monsterLooks.ts`. **Format: exactly the v0.5 monster library** (`art-source/v05/monster-library/`): 1024×1536 RGBA atlases, 4×6 cells of 256, each adjacent even/odd cell pair is one employee (even cell idle, odd cell action), facing right, feet baseline y ≈ 225 (bottom of the visible box between 216 and 230), more than 1,500 visible pixels per cell. Code picks a look per hired monster and switches poses; it adds tweens, hit flashes and effects.

### 5.1 The 24 types (ids fixed; the name column is the placeholder you may improve in text)

Each type's **six looks are six different employees of the same species**: different costume colours, props, age, build and expression, with the species and job always readable. Look `01` is the canonical, most recognisable version. Grandeur rises with tier (uncommon modest, legendary the grandest, filling more of the cell), but no rarity glow.

| # | Id | Placeholder name | Tier | Role | Special (`data07.ts`) and its mechanic | Look direction; action pose |
|---|---|---|---|---|---|---|
| 1 | `hellhound_courier` | Hellhound Courier | uncommon | bruiser | `drain`: heals for half the damage it bites off | Ember-furred hellhound, courier cap and satchel, parcel; action: lunging bite |
| 2 | `gargoyle_night_guard` | Gargoyle Night Guard | uncommon | tank, taunt | `counter`: draws attacks, strikes back when hit | Stone gargoyle security guard, flashlight, key ring, folded wings; action: stone-fist counterpunch |
| 3 | `kobold_trap_technician` | Kobold Trap Technician | uncommon | caster, back row | `trapcraft`: traps in its dungeon +15% | Small kobold, hard hat, tool belt, tripwire spool, blueprint; action: tossing a rigged gadget |
| 4 | `orc_union_rep` | Orc Union Rep | uncommon | bruiser | `howl`: every 3rd action, crew +20% attack for 2 actions | Burly orc, rolled sleeves, union pin, picket sign; action: rallying shout, sign raised |
| 5 | `mummy_records_clerk` | Mummy Records Clerk | uncommon | tank, taunt | `regrow`: heals 6% max HP every action, ×2 below half HP | Mummy in red-tape wraps, reading glasses, file box; action: lashing a bandage strip |
| 6 | `gremlin_it` | Gremlin IT | uncommon | caster | `multi`: every 3rd action, hits 3 random heroes at half power | Gremlin, headset, cable tangle, tiny laptop; action: zap from a jury-rigged router |
| 7 | `cultist_compliance_officer` | Cultist Compliance Officer | uncommon | support | `cleanse`: every 3rd action, clears an ally's statuses and heals it | Hooded cultist, lanyard, candle, ritual checklist; action: raising a glowing form |
| 8 | `wisp_consultant` | Will-o'-Wisp Consultant | uncommon | caster | `charm`: every 3rd action, a hero hits its own ally | Floating wisp flame with tiny glasses, tie, laser pointer; action: hypnotic swirl |
| 9 | `succubus_sales_rep` | Succubus Sales Rep | rare | caster | `charm` | Stylish demon in a sharp pantsuit (PG-13), small wings, contract and pen; action: offering a glowing contract |
| 10 | `lich_accountant` | Lich Accountant | rare | support | `raise`: once per fight, revives a fallen coworker at 30% | Skeletal lich, crown of pens, calculator phylactery, ledger; action: raising a spectral ledger |
| 11 | `minotaur_middle_manager` | Minotaur Middle-Manager | rare | bruiser | `rage`: every 3rd action, charges for 1.8× damage | Minotaur in a short-sleeve shirt and tie, coffee mug, maze org chart; action: horn charge |
| 12 | `werewolf_night_lead` | Werewolf Night-Shift Lead | rare | bruiser | `howl` | Werewolf in a hi-vis vest, moon badge, clipboard; action: howl |
| 13 | `banshee_receptionist` | Banshee Receptionist | rare | caster | `scream`: stuns each hero with 40% chance | Ghostly banshee, headset, desk bell, flowing hair; action: scream with paper sound rings |
| 14 | `plague_doctor` | Plague Doctor | rare | support | `cleanse` | Beak mask, satchel, stethoscope, clipboard; action: spraying a herbal tonic |
| 15 | `brimstone_golem_doorman` | Brimstone Golem Doorman | rare | tank, taunt | `counter` | Glowing-cracked brimstone golem in doorman's cap and coat, velvet rope; action: molten-fist counter |
| 16 | `wraith_auditor` | Wraith Auditor | rare | caster | `drain` | Floating hooded wraith, ledger, magnifying glass; action: spectral grasp |
| 17 | `fallen_angel_chaplain` | Fallen-Angel Chaplain | epic | support | `raise` | Fallen angel, singed wings, cracked halo, stole over an office cardigan; action: cracked-halo blessing |
| 18 | `beholder_auditor` | Beholder Auditor | epic | caster | `gaze`: freezes the highest-attack hero | Floating beholder, reading glasses on its eyes, clipboard in eyestalks; action: freezing gaze beam |
| 19 | `djinn_concierge` | Djinn Concierge | epic | caster | `hoard`: +1% damage per 1,000 gold banked (max +50%) | Djinn rising from a lamp, bellhop cap and vest, service bell; action: conjured coin storm |
| 20 | `chimera_liaison` | Chimera Cross-Department Liaison | epic | bruiser | `scream` | Lion-goat-snake chimera, each head with a different department lanyard; action: triple roar |
| 21 | `hydra_board_member` | Hydra Board Member | legendary | tank, taunt | `regrow` | Many-headed hydra, each head in a different tie, a gavel; action: heads striking together |
| 22 | `dragon_cfo` | Dragon CFO | legendary | bruiser (magic) | `hoard` | Dragon in a waistcoat with a pocket watch, on coin sacks; action: breathing a stream of gold coins and fire |
| 23 | `kraken_logistics_chief` | Kraken Logistics Chief | legendary | bruiser | `multi` | Kraken in a logistics cap, tentacles holding parcels and clipboards; action: tentacle sweep |
| 24 | `archdemon_vp` | Archdemon Vice President | legendary | caster | `howl` | Towering archdemon in a tailored suit, horns, cufflinks; action: commanding power gesture with hellfire |

### 5.2 Files and cell layout

**Look ids:** `<monsterId>_<NN>`, NN = `01`…`06` (for example `hellhound_courier_01`). They are the ids saved on hired monsters: never rename them.

**Batch 1** (looks 01–02): four sheets, **one type per row** (row r = the r-th type of the sheet; cells `4r`/`4r+1` = look 01 idle/action, cells `4r+2`/`4r+3` = look 02 idle/action).

| Sheet | Rows 0–5 (types by # in §5.1) |
|---|---|
| `roster_01.webp` | 1 `hellhound_courier`, 2 `gargoyle_night_guard`, 3 `kobold_trap_technician`, 4 `orc_union_rep`, 5 `mummy_records_clerk`, 6 `gremlin_it` |
| `roster_02.webp` | 7 `cultist_compliance_officer`, 8 `wisp_consultant`, 9 `succubus_sales_rep`, 10 `lich_accountant`, 11 `minotaur_middle_manager`, 12 `werewolf_night_lead` |
| `roster_03.webp` | 13 `banshee_receptionist`, 14 `plague_doctor`, 15 `brimstone_golem_doorman`, 16 `wraith_auditor`, 17 `fallen_angel_chaplain`, 18 `beholder_auditor` |
| `roster_04.webp` | 19 `djinn_concierge`, 20 `chimera_liaison`, 21 `hydra_board_member`, 22 `dragon_cfo`, 23 `kraken_logistics_chief`, 24 `archdemon_vp` |

**Batch 3** (looks 03–06): eight sheets, **three types per sheet, two rows per type** (type j = 0, 1, 2 of the sheet uses rows `2j` and `2j+1`: cells `8j`/`8j+1` look 03, `8j+2`/`8j+3` look 04, `8j+4`/`8j+5` look 05, `8j+6`/`8j+7` look 06).

| Sheet | Types (# in §5.1) | Sheet | Types |
|---|---|---|---|
| `roster_05.webp` | 1, 2, 3 | `roster_09.webp` | 13, 14, 15 |
| `roster_06.webp` | 4, 5, 6 | `roster_10.webp` | 16, 17, 18 |
| `roster_07.webp` | 7, 8, 9 | `roster_11.webp` | 19, 20, 21 |
| `roster_08.webp` | 10, 11, 12 | `roster_12.webp` | 22, 23, 24 |

### 5.3 `manifest.json` (same shape as `art-source/v05/monster-library/manifest.json`, list named `characters`)
```json
{
  "schemaVersion": 1,
  "purpose": "Looks for the 24 v0.7 monster types (V07_MONSTER_IDS); art only, no new types or mechanics.",
  "characterCount": 48, "frameCount": 96, "combatMonsterCount": 48, "officeStaffCount": 0,
  "frameWidth": 256, "frameHeight": 256, "facing": "right", "baselineY": 225,
  "monsterCounts": { "hellhound_courier": 2, "...": "all 24 ids; 2 after batch 1, 6 after batch 3" },
  "sheets": [
    { "id": "roster_01", "file": "roster_01.webp", "batch": 1, "width": 1024, "height": 1536, "columns": 4, "rows": 6,
      "frameWidth": 256, "frameHeight": 256, "characterCount": 12 }
  ],
  "characters": [
    { "id": "hellhound_courier_01", "kind": "combat_monster", "monsterId": "hellhound_courier", "sheetId": "roster_01", "facing": "right",
      "frames": [ { "pose": "idle", "cell": 0, "x": 0, "y": 0, "width": 256, "height": 256 },
                  { "pose": "action", "cell": 1, "x": 256, "y": 0, "width": 256, "height": 256 } ],
      "actionHint": "Lunging bite" }
  ]
}
```
After batch 3: `characterCount` 144, `frameCount` 288, `combatMonsterCount` 144, every `monsterCounts` value 6, 12 sheets. `validate.py` starts from `art-source/v05/monster-library/validate.py` (same per-cell checks: rects, baseline 216–230, > 1,500 visible pixels, transparent borders, no duplicate frames, idle on even cells) and checks `monsterId` ∈ `V07_MONSTER_IDS`, look ids `^<monsterId>_0[1-6]$`, the sheet/row layout above, and the 24 `monsters.json` entries (§5.4).

### 5.4 Text: append 24 entries to `src/v04/content/monsters.json` (batch 1)
Append after the 8 existing entries, in §5.1 order, in the existing `MonsterText` schema (`src/v04/engine/content.ts`); do not touch the 8.
```json
{ "id": "hellhound_courier",
  "name": "<≤ 26 (hard limit 33)>",
  "description": "<≤ 140>",
  "specialName": "<≤ 24>",
  "specialFlavor": "<≤ 80: must state the §5.1 mechanic plainly, then a joke>",
  "hireLines": ["<3 × ≤ 70: the recruit's line in the tavern>"],
  "barks": { "enter": ["<2 × ≤ 50>"], "crit": ["<2 × ≤ 50>"], "ko": ["<2 × ≤ 50>"] } }
```
`roster07Text.ts` shows Claude's placeholder version of each; improve on it. The game loads the whole file only if it validates, so run the two tests named in the box. Career path names for these types are batch 2 (§7.3).

---

## 6. D6 Strategy Board (batch 2) · `art-source/company-library/strategy/`

**Code:** `src/v04/engine/talents.ts`. Four branches (`BRANCH_IDS`: `operations`, `hr`, `finance`, `rnd`) of 10 nodes bought in order. **Nodes have no ids in code: a node is its branch id plus its node number 1–10**, so art and text are keyed that way.

| Branch | Node titles 1–10 (code) | Milestone nodes (draw grander) | Per-node effect (code) |
|---|---|---|---|
| `operations` (Operations) | Safety Waiver, Sharper Spikes, Load-Bearing Walls, Bulk Concrete, Fourth Quote, Hazard Pay, Spec Sheet, Value Engineering, Site Survey, Double Dose | 5: build tiles offer a 4th option · 10: trap statuses twice as strong | traps +8% damage, rooms +1% per level, building −4% |
| `hr` (Human Resources) | Referral Bonus, Onboarding Deck, Mentorship, Team Building, Open Plan, Career Ladder, Lunch and Learn, Talent Pipeline, Succession Plan, Executive Suite | 5: +1 slot in every minion room · 10: +1 slot in every boss room | hiring −5%, monster XP +6% |
| `finance` (Finance) | Petty Cash, Cost Centre, Accruals, Overhead Audit, Quarterly Close, Compound Ledger, Shrinkage Report, Hedge Fund, Offshore Account, Iron Vault | 10: thieves never take items | raid gold +5%, supervisor income +8%, theft −5% |
| `rnd` (R&D) | Whiteboard, Prototype, Card Index, Lab Budget, Peer Review, Field Kit, Patent Office, Skunkworks, Moonshot, Early Adopter | 3: card shrines offer 4 cards · 6: raids start with a skill · 10: skills evolve at level 4 | skill damage +6% |

### 6.1 Files
| File | Size | Layout |
|---|---|---|
| `talents_operations.webp`, `talents_hr.webp`, `talents_finance.webp`, `talents_rnd.webp` | 1024×1024 RGBA | 4×4 of 256: cells 0–9 = nodes 1–10 (one emblem each, drawn from the node title), cell 10 = the branch emblem, cells 11–15 empty |
| `strategy_bg.webp` | 1024×1536, **opaque** | Background for the Strategy screen: a dark art-deco war-room wall with four faint vertical gold lanes; low contrast (UI nodes sit on top) |

Each branch has its own accent: Operations crimson and steel, HR hot pink, Finance gold, R&D arcane violet `#9b7bff`. Milestone nodes have an extra gold layer and a larger silhouette. No frames (code frames nodes).

### 6.2 Manifest entries (`art-source/company-library/manifest.json`, shared by every company-library folder)
The company library uses the art brief §3.2 schema (`entries[]`). Sheet ids are file stems; `file` includes the sub-folder (`"strategy/talents_hr.webp"`). Entry ids: `talent_<branchId>_<NN>` (NN = 01–10) with `"kind": "talent"`, `"branchId"`, `"node"` (1–10), `"milestone"` (bool); `branch_<branchId>` with `"kind": "branch"`; `strategy_bg` with `"kind": "background"` and a single whole-image frame.

### 6.3 Text: `src/v04/content/talents.json` (new file)
```json
{ "schemaVersion": 1,
  "branches": [
    { "id": "operations", "name": "<≤ 20>", "blurb": "<≤ 60>",
      "nodes": [ { "node": 1, "title": "<≤ 24: keep the code title unless yours is clearly better>", "flavor": "<≤ 80>" } ] }
  ] }
```
4 branches in `BRANCH_IDS` order, 10 nodes each, numbered 1–10. The effect line stays Claude's (computed), so flavour never states numbers.

---

## 7. D8 Employee careers (batch 2) · `art-source/company-library/careers/` and `art-source/fx-library/`

**Code:** `src/v04/engine/careers.ts`: `CAREER_GRADES` (by level), `careerGrade(level).index`, `CAREER_PATHS` (3 per type), Career Renewal stars; ranked-monster promotion (`promoteMonster`, `src/v04/engine/roster.ts`).

### 7.1 Grade badges: `careers/badges.webp`, 1024×1024 RGBA, 4×4
Cells = `careerGrade().index`: 0 Intern (level 1), 1 Associate (10), 2 Specialist (25), 3 Senior Specialist (50), 4 Lead (75), 5 Principal (100), 6 Distinguished (250), 7 Legend (500), 8 Legendary Distinction (1,000+; code shows the number); cell 9 the **Renewal star** (shown once per star); cells 10–15 empty. Gold and crimson enamel ID-badge pins on a short lanyard clip, rising grandeur. They must read differently from the company rank pins (horned lapel pins, ui-kit `ranks.webp`). Entry ids `grade_0`…`grade_8` (`"kind": "badge"`, `"gradeIndex"`) and `renewal_star`.

### 7.2 Promotion effects: `art-source/fx-library/fx_career_01.webp` (fx-library batch 2)
1024×1536 RGBA, the fx-library format (art brief §1.8): one 4-frame impact per row (frames 0 flash, 1 peak, 2 break-up, 3 fading confetti), cut-paper confetti, ribbons and gold foil, never airbrushed glow.

| Row | Entry id | Plays when (code) | Look |
|---|---|---|---|
| 0 | `grade_up` | a monster reaches a new career grade | gold-foil burst with a rising badge silhouette and confetti |
| 1 | `rarity_promotion` | three of a kind merge into the next rarity (`promoteMonster`) | crimson and hot-pink paper shards spiralling inward, then a burst |
| 2 | `career_renewal` | Career Renewal (back to level 1, +1 star) | a paper star unfolding, then a ring of gold stars |

Rows 3–5 empty. Manifest entries use the existing fx-library fields: `"kind": "impact"`, `"row"`, `"skillId": null`, `"evolved": false`, `"statusId": null`, `"combo": null`, `"element": "magic"`, `"fps": 12`, `"loop": false`, `"anchor": "center"`, `"tier": "approved-upcoming"`, `name` ≤ 28, four `frames` with `frame`/`cell`/`x`/`y`/`width`/`height`. The sheet record has `"batch": 2`, `"entryCount": 3`. Update `fx-library/validate.py` so it accepts batch 2 (today it hard-codes 5 sheets and 30 entries) while keeping every batch-1 check.

### 7.3 Text: `src/v04/content/careers.json` (new file)
```json
{ "schemaVersion": 1,
  "grades": [ { "index": 0, "title": "<≤ 24: default the code name (Intern…)>", "line": "<≤ 100: shown when an employee reaches the grade>" } ],
  "paths": { "goblin_grunt": { "enforcer": { "name": "<≤ 28>", "flavor": "<≤ 90>" }, "safety_inspector": {}, "foreman": {} } },
  "choose":    ["<≥ 3 × ≤ 100: the 'Choose your career path' card at Associate>"],
  "promotion": ["<≥ 3 × ≤ 90: a rarity promotion by merge>"],
  "renewal": { "offer": ["<≥ 3 × ≤ 110: offered at the level cap; optional>"], "ceremony": ["<≥ 3 × ≤ 110>"] } }
```
`grades`: 9 entries, index 0–8 (index 8's title is the prefix "Legendary Distinction", before the number). `paths`: all **32** types (`MONSTER_IDS`: the 8 common types and the 24 new ones) × exactly these 3 path ids each. The effect (code) is listed so names fit it; flavour never states numbers.

| Type | Path ids and effects (code) |
|---|---|
| `goblin_grunt` | `enforcer`: +15 points crit chance · `safety_inspector`: traps in its dungeon +10% damage · `foreman`: room and trap upgrades in its dungeon −10% |
| `slime_intern` | `absorption`: starts each fight with a 20% shield · `recycling`: extra bones per fight · `sanitation`: once per fight, cures a coworker's statuses |
| `goblin_shaman` | `arcane_auditor`: ignores 20% of defence and resistance · `elemental_tech`: raid skills +1 level · `ritual_coordinator`: its post heals 10% after each fight |
| `skeleton_clerk` | `claims_medic`: heals +30% · `records_archivist`: raid XP in its dungeon +20% · `compliance`: heroes it fights −10% attack and magic |
| `mimic_accountant` | `revenue_collector`: raid gold in its dungeon +10% · `vault_custodian`: vault grabs in its dungeon −50% · `procurement`: 15% chance per looted item to rise a rarity |
| `imp_marketing` | `campaign_blaster`: specials also hit every hero for 40% · `brand_hexer`: 25% chance its hits lower attack · `pr_director`: memo gold in its dungeon +50% |
| `ogre_bouncer` | `enforcer`: draws attacks, +20% HP · `security`: +15% defence, +15% resistance · `shift_marshal`: everyone in its fights +10% speed |
| `spider_hr` | `toxic_relations`: its poison stacks · `benefits`: everyone in its fights +5% all stats · `recruitment`: hiring −10% |
| `hellhound_courier` | `express`: +15% speed · `pack_leader`: everyone in its fights +8% attack · `bloodhound`: heals 15% of damage dealt |
| `gargoyle_night_guard` | `stone_wall`: +20% defence · `watchman`: starts each fight with a 15% shield · `rooftop_patrol`: vault grabs in its dungeon −30% |
| `kobold_trap_technician` | `rigging`: traps in its dungeon +15% damage · `maintenance`: room and trap upgrades in its dungeon −12% · `demolitions`: ignores 25% of defence and resistance |
| `orc_union_rep` | `shop_steward`: everyone in its fights +8% HP · `strike_organiser`: +15% attack · `bargaining`: raid gold in its dungeon +8% |
| `mummy_records_clerk` | `archive_keeper`: raid XP in its dungeon +15% · `preservation`: +20% HP · `curse_dept`: 20% chance its hits lower attack |
| `gremlin_it` | `network_admin`: raid skills +1 level · `patch_tuesday`: its post heals 8% after each fight · `hacker`: ignores 20% of defence and resistance |
| `cultist_compliance_officer` | `ritual_auditor`: heals +25% · `policy_enforcer`: heroes it fights −10% defence and resistance · `tithe_collector`: raid gold in its dungeon +8% |
| `wisp_consultant` | `strategy`: everyone in its fights +5 points crit chance · `lead_generation`: 10% chance per looted item to rise a rarity · `smoke_mirrors`: +10 points dodge |
| `succubus_sales_rep` | `closer`: +12 points crit chance · `upsell`: raid gold in its dungeon +12% · `retention`: heals 15% of damage dealt |
| `lich_accountant` | `ledger_keeper`: extra bones per fight · `undying_assets`: starts each fight with a 20% shield · `deferred_comp`: its post heals 10% after each fight |
| `minotaur_middle_manager` | `performance`: everyone in its fights +10% attack · `escalation`: +20% attack · `maze_planner`: room and trap upgrades in its dungeon −10% |
| `werewolf_night_lead` | `pack_mentality`: everyone in its fights +8% attack · `full_moon`: +30 points crit damage · `night_watch`: +8 points dodge |
| `banshee_receptionist` | `front_desk`: heroes it fights −10% speed · `hold_music`: raid skills +1 level · `call_screening`: starts each fight with a 15% shield |
| `plague_doctor` | `occupational_health`: heals +30% · `quarantine`: once per fight, cures a coworker's statuses · `field_medic`: its post heals 10% after each fight |
| `brimstone_golem_doorman` | `bouncer_protocol`: +25% HP · `heat_shield`: +25% resistance · `furnace_duty`: traps in its dungeon +10% damage |
| `wraith_auditor` | `forensic`: ignores 25% of defence and resistance · `hostile_review`: 25% chance its hits lower attack · `ghost_writer`: memo gold in its dungeon +40% |
| `fallen_angel_chaplain` | `last_rites`: heals +35% · `guardian`: everyone in its fights +10% defence · `benediction`: its post heals 12% after each fight |
| `beholder_auditor` | `eye_for_detail`: +15 points crit chance · `oversight`: heroes it fights −10% attack and magic · `many_eyed`: specials also hit every hero for 30% |
| `djinn_concierge` | `wish_fulfilment`: raid gold in its dungeon +15% · `room_service`: its post heals 10% after each fight · `lamp_upgrade`: 15% chance per looted item to rise a rarity |
| `chimera_liaison` | `cross_functional`: everyone in its fights +6% all stats · `three_heads`: +15% attack · `synergy`: raid skills +1 level |
| `hydra_board_member` | `hostile_takeover`: +25% HP · `portfolio`: everyone in its fights +10% HP · `golden_parachute`: starts each fight with a 25% shield |
| `dragon_cfo` | `treasure_hoarder`: raid gold in its dungeon +20% · `fire_sale`: specials also hit every hero for 35% · `audit_committee`: ignores 30% of defence and resistance |
| `kraken_logistics_chief` | `supply_chain`: extra bones per fight · `deep_logistics`: everyone in its fights +10% speed · `freight`: +20% defence |
| `archdemon_vp` | `executive_presence`: everyone in its fights +8% all stats · `restructuring`: heroes it fights −15% defence and resistance · `stock_options`: raid gold in its dungeon +15% |

Facts: a path is chosen once at Associate (level 10); a respec costs gems; renewal is optional, at the level cap, costs souls, resets to level 1 and keeps name, look, personality, gear, career path and loadout pin, and the star survives Investor Buyouts.

---

## 8. D4 Case Files album (batch 2) · `art-source/company-library/casefiles/`

**Code:** `src/v04/engine/album.ts`. Every hero you down files one card, keyed by its appearance id; the binder has 9 pages (`PAGE_IDS`): the 8 classes `knight`, `mage`, `cleric`, `rogue`, `ranger`, `barbarian`, `bard`, `paladin`, then `special` (Special Cases: 12 story-party cards and 3 champion cards). Card faces reuse the existing hero art, drawn into the frame's window by code. **Cards have no rarity in code**, so frames vary by card kind, not by rarity.

### 8.1 Files
| File | Size | Content |
|---|---|---|
| `frame_card.webp` | 512×768 RGBA | Case-file card for class pages: manila and ink, paper clip, folder tab |
| `frame_story.webp` | 512×768 RGBA | Special Cases story-party card: crimson folder, "special case" red tape (no words) |
| `frame_champion.webp` | 512×768 RGBA | Special Cases champion card: black and gold foil, the grandest |
| `binder_page.webp` | 1024×1536, **opaque** | One binder page behind the card grid: dark leather binder, cream page with ring holes on the left, very low contrast |
| `page_tabs.webp` | 1024×1024 RGBA, 4×4 | Cells 0–8 one emblem per page in `PAGE_IDS` order (shield, wizard hat, holy symbol, dagger, bow, axe, lute, sun hammer, red-stamped folder); cells 9–15 empty |
| `stamp_case_closed.webp` | 1024×512 RGBA | Crimson rubber stamp, text **CASE CLOSED**, slight ink texture (page complete) |

**Card frame geometry (all three):** the portrait window is the square x 48–464, y 64–480 (416×416) and must be **exactly alpha 0**; the nameplate band y 512–592 and the note band y 616–704 are blank cardstock (code prints the name and note); outside the card, alpha 0. Entry ids: the file stems (`"kind": "frame"`, `"cardKind": "card" | "story" | "champion"`, plus `"window": [48, 64, 416, 416]`), `page_<pageId>` (`"kind": "page_tab"`), `binder_page` (`"kind": "background"`), `stamp_case_closed` (`"kind": "stamp"`).

### 8.2 Text: `src/v04/content/caseFiles.json` (new file)
```json
{ "schemaVersion": 1,
  "pages": [ { "id": "knight", "title": "<≤ 28, e.g. 'Knights of Dubious Repute'>", "subtitle": "<≤ 70>" } ],
  "cards": { "story:1:the-one-man-committee": { "blurb": "<≤ 120: the case file summary>" } },
  "lines": { "pageComplete": ["<≥ 3 × ≤ 90>"], "shred": ["<≥ 3 × ≤ 90: duplicates shredded for gems>"], "filed": ["<≥ 3 × ≤ 60: a new card filed>"] } }
```
`pages`: 9 entries in `PAGE_IDS` order. `cards`: exactly these 15 ids (`storyCardId` and `championCardId` in `album.ts`; read each party in `src/v04/content/parties.json` and each champion in `adventurers.json`):
`story:1:the-one-man-committee`, `story:1:the-unpaid-investigators`, `story:1:the-pocket-patrol`, `story:1:the-platinum-inspectors`, `story:2:the-bardic-collective`, `story:2:the-office-archaeologists`, `story:2:the-rival-interns`, `story:2:the-distinguished-faculty`, `story:3:the-fiscal-fitness-club`, `story:3:the-advisory-board`, `story:3:the-locked-box-society`, `story:3:the-unreasonable-tour`, `champion:champion_paladin`, `champion:champion_archmage`, `champion:champion_bard`.
Facts: a complete class page pays 30 gems and a free Rare Chest; Special Cases complete pays a free Legendary Chest; every 5 duplicate copies shred into 1 gem.

---

## 9. D5 Daily Shift Briefing (batch 3) · `art-source/company-library/briefing/`

**Code:** `src/v04/engine/daily.ts`, wording in `src/v04/ui/DailyBriefing.tsx` (`objectiveText`). Three objectives per local day; 5 gems each; all three open a free Supply Crate; every 7th consecutive complete day pays +20 gems. `OBJECTIVE_KINDS`, in order: `down`, `down_class`, `win`, `upgrade`, `hire`, `merge`, `chest`, `collect`, `traps`.

### 9.1 Files
| File | Size | Content |
|---|---|---|
| `clipboard.webp` | 1024×768 RGBA | Briefing vignette: an art-deco clipboard with a **blank** sheet (code writes on it), a hellfire desk lamp, a coffee ring, a pen |
| `objectives.webp` | 1024×1024 RGBA, 4×4 | Cells 0–8 one icon per kind in `OBJECTIVE_KINDS` order (downed hero silhouette, hero class crest, trophy, hammer on a room tile, handshake contract, anvil merge, chest, coin sack from a supervisor, spiked trap plate); cell 9 the streak (calendar with a flame); cell 10 a filed check-seal (an objective claimed); cells 11–15 empty |

Entry ids: `clipboard` (`"kind": "vignette"`), `objective_<kind>` (`"kind": "objective"`, `"objectiveKind"`), `briefing_streak` and `briefing_claimed` (`"kind": "icon"`).

### 9.2 Text: `src/v04/content/daily.json` (new file)
```json
{ "schemaVersion": 1,
  "objectives": { "down": ["<≤ 90>"], "down_class": [], "win": [], "upgrade": [], "hire": [], "merge": [], "chest": [], "collect": [], "traps": [] },
  "briefing": { "headers": ["<≥ 5 × ≤ 60: the briefing's memo heading>"], "allDone": ["<≥ 3 × ≤ 90>"], "streak": ["<≥ 3 × ≤ 90; may use {days}>"] } }
```
All 9 kinds, at least 6 lines each and **at least 60 lines in total**. Each line is a flavour subtitle shown under the plain objective (code keeps the plain wording), in the voice of a memo from management. Placeholders: `{n}` (the target) in every kind except `chest` and `collect` (target is always 1); `{class}` (a class name) in `down_class` only; no other braces. Targets: down 6–20, down_class 2–5, win 1–3, upgrade 2–5, hire 1–2, merge 1–3, traps 3–8.

---

## 10. D2 Item Audits (batch 3) · `art-source/company-library/audit/`

**Code:** `src/v04/engine/audit.ts`. An audit is a dive into one item: each floor is a **battle** (the normal battle screen, no board) against "Internal Auditors"; each floor cleared adds +1 mastery; every 10th floor is a Senior Auditor (+3 mastery and bones); the run ends when the crew falls or cashes out. The stage is chosen by the item's slot (`SLOTS`: `weapon`, `armor`, `trinket`), and `absurd` (the rarity) overrides it.

### 10.1 Files
| File | Size | Content |
|---|---|---|
| `stage_weapon.webp` | 1536×1024 opaque | Inside a giant blade: forge-steel corridors, rune-etched walls, audit lamps |
| `stage_armor.webp` | 1536×1024 opaque | Inside a suit of plate: rivets, quilted padding, buckle bridges, filing cabinets set into the metal |
| `stage_trinket.webp` | 1536×1024 opaque | Inside a gem or ring: crystalline facets, gold settings, tiny audit desks |
| `stage_absurd.webp` | 1536×1024 opaque | Inside an impossible item: folding paperwork hyperspace, teal `#22c7c0` and gold |
| `stamp_audited.webp` | 1024×512 RGBA | Gold rubber stamp, text **AUDITED** (a floor cleared) |

Stages follow the battle-stage rules (art brief §4.7): side-on at eye level, the lower ~40% a clear floor band, lower-left (crew) and lower-right (auditors) empty, darker edges, no characters. Senior Auditor floors reuse the same stage (code tints it). Entry ids: `audit_weapon`, `audit_armor`, `audit_trinket`, `audit_absurd` (`"kind": "stage"`, `"slot"` or `"rarity": "absurd"`), `stamp_audited` (`"kind": "stamp"`).

### 10.2 Text: `src/v04/content/audit.json` (new file)
```json
{ "schemaVersion": 1,
  "stages": [ { "id": "weapon", "name": "<≤ 28>", "floorNames": ["<10 × ≤ 28: floor N uses floorNames[(N-1) % 10]>"] } ],
  "seniorTitles": ["<≥ 5 × ≤ 28: the Senior Auditor on every 10th floor>"],
  "lines": {
    "start":         ["<≥ 4 × ≤ 110; may use {item}>"],
    "floorCleared":  ["<≥ 6 × ≤ 90; may use {floor}, {item}>"],
    "seniorCleared": ["<≥ 4 × ≤ 90; may use {floor}>"],
    "cashOut":       ["<≥ 4 × ≤ 90; may use {mastery}>"],
    "fallen":        ["<≥ 4 × ≤ 90; may use {floor}>"] } }
```
`stages`: 4 entries, ids `weapon`, `armor`, `trinket`, `absurd`. Facts: the entry fee is bones; HP carries between floors with a 30% heal; mastery gains are kept however the run ends; the item shows "Audited to floor N".

---

## 11. D3 Investor Buyout (batch 4) · `art-source/company-library/boardroom/`

**Code:** `src/v04/engine/buyout.ts` (engine only; the ceremony screen is not built yet). Selling the company opens after dungeon 5 is cleared. New shares = `floor((deepest cleared − 3)^1.8)`; each share is +2% gold, XP, bones and monster stats, for good. **Resets:** gold, rank, company training, dungeons (back to dungeon 1), supervisors, monster levels. **Keeps:** every monster (identity, rarity, career, stars, gear), inventory and mastery, souls and soul tuning, the Strategy Board, bones, gems and chests, Directors, Case Files, lifetime stats. **The code has no investor list, so this request fixes their ids: `investor_01` … `investor_06`.**

### 11.1 Files
| File | Size | Content |
|---|---|---|
| `boardroom.webp` | 1536×1024 opaque | Corporate Hell boardroom: long obsidian table, gold deco, crimson drapes, a window onto a hellfire skyline, a blank share-price board (no numbers); floor band clear, no characters |
| `investors.webp` | 1024×1024 RGBA, 4×4 | Investor i (1–6) in cells `2(i−1)` idle and `2(i−1)+1` pitching (pointing at an imaginary chart, sliding a term sheet); cells 12–15 empty. Facing **LEFT** (across the table from the company). Six demonic venture capitalists with distinct silhouettes and species; monster-library scale and baseline (y ≈ 225) |
| `certificate.webp` | 1536×1024 RGBA | Ornate share certificate on cream parchment: gold art-deco border, horns and filigree, blank title band, blank fields, an empty wax-seal spot lower right; no text |

Entry ids: `boardroom` (`"kind": "scene"`), `investor_01`…`investor_06` (`"kind": "investor"`, two frames `idle`/`action` like §5.3), `certificate` (`"kind": "certificate"`).

### 11.2 Text: `src/v04/content/buyout.json` (new file)
```json
{ "schemaVersion": 1,
  "investors": [ { "id": "investor_01", "name": "<≤ 28>", "firm": "<≤ 32>", "title": "<≤ 32>", "pitch": "<≤ 160>", "signLine": "<≤ 90>" } ],
  "ceremony": {
    "certificateTitle": "<≤ 32>",
    "opening": ["<≥ 3 × ≤ 160: the investors arrive>"],
    "terms":   ["<≥ 3 × ≤ 160: what resets and what is kept, in the company voice; must match the facts above>"],
    "signed":  ["<≥ 3 × ≤ 110; may use {shares}>"] } }
```
6 investors, ids in order, matching the art.

---

## 12. D7 Expansion Divisions (batch 4) · `art-source/biome-library/<realmId>/`

**Code: none yet.** Divisions are v0.7b (design §9) and wait for the Investor Buyout. This batch follows the design doc, so **two ids here are provisional** and Claude must adopt them in the engine: realm ids `postal` (Purgatory Postal Service) and `kitchen` (Hell's Kitchen). The new tile kinds come from the design: `sorting` and `dead_letter` (postal), `walk_in` and `grill` (kitchen). If the engine lands first with other ids, use those instead.

### 12.1 Files per realm (art brief §1.5 and §4.6–4.7 kit)
| File | Size | Content |
|---|---|---|
| `board.webp` | 1024×1536 opaque | Board backdrop from slightly above, a wide clear walkway ring hugging the edges, realm scenery in the middle |
| `battle.webp` | 1536×1024 opaque | Room-fight stage (floor band, crew lower-left and heroes lower-right empty) |
| `boss_mini.webp`, `boss_mid.webp`, `boss_final.webp` | 1536×1024 opaque | Supervisor checkpoint, management antechamber, Dungeon Heart chamber (crystal heart in the realm's material) |
| `tiles.webp` | 1024×1024 RGBA, 4×4 | Cells 0–9 `TILE_IDS` (`start`, `minion_room`, `trap`, `vault`, `campfire`, `shrine`, `build`, `card_shrine`, `memo`, `corridor`), 10–12 gates `mini`, `mid`, `final`, 13–14 the realm's two new tiles, 15 a plain path slab |

- **`postal`**: an infernal sorting office: conveyor belts, pigeonholes, parcels and stamps (no letters on them). Tiles 13 `sorting` (a sorting machine; the party loses a turn), 14 `dead_letter` (a red dead-letter box; you steal a parcel).
- **`kitchen`**: a hellfire restaurant kitchen: brass hoods, flame grills, ticket rails, ice walk-ins. Tiles 13 `walk_in` (a frosted walk-in door; freezes the party), 14 `grill` (a flame grill; burns).

Manifest: `art-source/biome-library/manifest.json` as art brief §4.7 item 10 (`themes[]` with `themeId`, `"status": "proposed"`, `"division": true`, name and description suggestions, kit file paths; tile entries `tiles_<realmId>_<name>` with `tileId`, `gate` or `filler`). If the library already exists, append.

### 12.2 Text: `src/v04/content/divisions.json` (new file)
```json
{ "schemaVersion": 1,
  "divisions": [
    { "id": "postal", "name": "<≤ 28>", "description": "<≤ 110>", "rule": "<≤ 140: the board rule in the company voice>",
      "tiles": { "sorting": { "name": "<≤ 22>", "description": "<≤ 110>" }, "dead_letter": { "name": "…", "description": "…" } },
      "who": [ { "text": "<≤ 60>", "classes": ["<CLASS_IDS>"] } ],
      "why": ["<≤ 70, starting with …>"],
      "memos": [ { "id": "<snake_case>", "title": "<≤ 28>", "text": "<≤ 140>", "choices": [ { "label": "<≤ 28>", "effect": "<MEMO_EFFECTS>", "value": 1 } ] } ] } ] }
```
2 divisions. `who` (≥ 6) and `why` (≥ 6) match the `who`/`why` shapes in `parties.json`; `memos` (≥ 6, 2 choices each) match `memos.json`, with `effect` from `MEMO_EFFECTS` in `src/v04/engine/types.ts`. Realm rules: postal parties carry parcels and delivery tiles score them; in the kitchen a heat meter rises each turn and at 100 every battle starts in Overtime.

---

## 13. Acceptance checks

**Every batch (ChatGPT runs them; Claude re-runs them on review):**
1. Each library's `python3 art-source/<library>/validate.py` prints `PASS:`; every new JSON file parses and passes its validator's text checks (ids exactly as the code, counts, hard length limits, placeholders only as listed).
2. `git diff --name-only <base>...HEAD` lists only the paths §3 names for the batch, plus the ledger and the work log; `python3 scripts/check_ledger.py --commit HEAD` passes.
3. Every manifest file exists on disk and every image is in a manifest; sheet sizes and modes as specified; unused cells alpha 0.
4. Visual review in each `README.md` gallery: facing (monsters, Directors right; investors left), no text except stamps, no painted white outline, no rarity glow, PG-13, the identity readable at 96 px, idle and action clearly the same character.
5. Image budgets (§2) met; sizes listed in the ledger entry.

**Batch-specific:**
- **Batch 1:** 6 Directors + 6 portraits; 48 looks (2 per type) in `roster_01`–`roster_04`; `npx vitest run tests/v04-content-delivery.test.ts tests/v07-roster.test.ts` green; `monsters.json` has 32 entries and its first 8 are unchanged (`git diff` shows additions only).
- **Batch 2:** 4 talent atlases (10 nodes + emblem each); 9 badges + star; `fx_career_01` with 3 rows and the updated fx validator still passing batch 1; 3 card frames whose windows are exactly alpha 0; `careers.json` covers all 32 types × 3 paths.
- **Batch 3:** 96 more looks (6 per type, 144 in all) in `roster_05`–`roster_12`; 9 objective icons + 2; `daily.json` ≥ 60 lines with every kind ≥ 6; 4 audit stages.
- **Batch 4:** 6 investors, scene and certificate; 2 complete realm kits (6 images each).

**Claude's acceptance on merge:** run the processor and the suite, view the art in game at 390×844 (battle, personnel file, Directors, Strategy Board, Case Files, Briefing, Audit), and record the evidence in the ledger.

---

## 14. Integration notes for Claude (not ChatGPT's work)

What the code needs before each delivery shows in game:
1. **Directors have no art loader.** `DirectorPortrait` (`src/v04/ui/Directors.tsx`) draws the placeholder monster with a CSS crown, and `BattleView` draws `dir:<theme>` units with `MonsterSprite` of the placeholder type. Needed: a `director-library` step in the processor (512 px cells to 1024×512 strips, portraits to 256), `directorStripUrl`/`DirectorSprite`/portrait URL in `art05.tsx`, and a `BattleView` branch on `isDirectorUnit`.
2. **The processor reads only `art-source/v05/monster-library` and hard-codes the 8 common types** (`MONSTERS` in `tools/process-v05-art.py`). Add `art-source/roster-library` and use all `MONSTER_IDS`, so `monsterLooks.json` gains the 24 types.
3. **Saved monsters of the new types keep the bare type id as their look** (`pickMonsterLook` returns the type id when no looks exist), so they would keep the placeholder after art lands. Save repair should re-pick a look when `look` equals the type id and looks exist.
4. **No loaders for the new text files.** Names are hard-coded today: `DIRECTORS` (`abilityName`), `BRANCHES` (titles), `CAREER_PATHS` (names), `objectiveText`. Needed: validated loaders with placeholder fallback for `directors`, `talents`, `careers`, `caseFiles`, `daily`, `audit`, `buyout` and `divisions` (as `content.ts` does). `monsters.json` needs nothing.
5. **Audit stages:** `AuditView` passes `theme="tower"` to `BattleView`, which takes only a theme or a boss gate. It needs a stage-URL prop and a company-library processor step (stages to 960×640, icons to 128).
6. **Careers:** clamp `careerGrade().index` to 8 for the badge cell; there are no hooks yet to play `grade_up`, `rarity_promotion` or `career_renewal` (`FxSprite` works by id once `fx.json` has them).
7. **Investor Buyout has no UI and no investor roster;** this request fixes `investor_01`…`investor_06`.
8. **Divisions have no engine:** `postal`/`kitchen` and the tiles `sorting`, `dead_letter`, `walk_in` and `grill` are not in `THEME_IDS`/`TILE_IDS`. Adopt or remap them before batch 4 is merged.
9. **Design-doc mismatches resolved in favour of the code:** the Director names in design §3 (Grumbles the Goblin King…) are the old placeholders; the game uses `dungeons.json` `lordName`. Design §6's "card frame by rarity" has no rarity in code, so frames are by card kind. Resource list D5's "12 icons" are the 9 objective kinds plus 2 state icons. Resource list D8's "24 specialisation names" are now 96 (32 types × 3).

### 14.1 Status: integration plumbing built (change 20261222-claude-v07-art-plumbing-001)

Items 1–6 above are built and tested with every asset missing; item 7 has text loaders only (no ceremony UI), item 8 is resolved (the Divisions engine uses `postal`/`kitchen` and the four tile ids). On each batch merge:
1. Run every `validate.py` the batch ships, plus `python3 art-source/fx-library/validate.py` (accepts batch 1 alone or batch 1 + a complete `fx_career_01`).
2. `python3 -I tools/process-v05-art.py` (incremental; `--force` re-encodes everything). It reads `art-source/v05/monster-library` and `art-source/roster-library` for all 32 `MONSTER_IDS`, `art-source/director-library` (to `src/v04/art/v05/directors/<theme>.webp` 1024×512 and `portrait_<theme>.webp` 256), `art-source/company-library` (to `src/v04/art/v05/company/<entryId>.webp`, sized by `kind`) and the fx library (batch-2 effects reach `fx.json`). Read the printed anomalies: they should be none.
3. Text files in `src/v04/content/` load by themselves (`src/v04/engine/content07.ts` and `text07.ts`); a rejected entry keeps its placeholder and is listed in the dev console and in `TEXT07_SOURCE`. A bad `monsters.json` roster entry now falls back alone instead of rejecting the file.
4. `npx tsc --noEmit`, `npx vitest run`, `python3 -I tests/test_art_processor.py`; then view the art at 390×844.
Not wired yet (screens other agents own): biome-library (batch 4 realm kits) processing and display, the Strategy Board and Case Files art (resolvers exist: `companyArtUrl(id)`), the Briefing clipboard and objective icons, investor art and the buyout ceremony, and the Senior Auditor stage tint. Note: the §8.2 example title "Knights of Dubious Repute" is 30 characters, over that field's 28 limit; the loader enforces 28.
