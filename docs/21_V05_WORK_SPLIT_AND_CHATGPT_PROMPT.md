# v0.5 Raid Board — work split and ChatGPT handoff

**Decision:** DEC-038 · **Design:** [docs/superpowers/specs/2026-12-22-v05-raid-board-design.md](superpowers/specs/2026-12-22-v05-raid-board-design.md) · **Date:** 2026-12-22

Same model as v0.4: Claude and ChatGPT work in parallel on non-overlapping files joined by the shared IDs in design section 11. Claude builds with placeholders; ChatGPT's files replace them automatically when they validate.

## Who does what
| Area | Claude | ChatGPT |
|---|---|---|
| Raid board, dungeons, managers, skills, statuses, battles, economy, saves, UI, animation, sound | ✅ builds, tests, tunes | — |
| All numbers and mechanics | ✅ | — |
| Story parties, who/why templates, memos, skill/trap/tile/theme text, manager names | placeholders only | ✅ JSON |
| Tile and trap icons, status icons, skill effects, board and boss backgrounds, company map, hero variants | placeholders | ✅ images |
| Processing art, validation, integration, publishing | ✅ | — |

**Owned paths:** ChatGPT writes only the **new** files `src/v04/content/{dungeons,parties,skills,board,memos,heroEvents}.json` and `art-source/v05/**`, plus one appended ledger entry and its own work log. The six v0.4 content files are not touched.

## What Tommy needs to do
1. Paste the prompt below into ChatGPT, attaching the four papercraft concept images as before plus one or two v0.4 sprites (for example `art-source/v04/monsters/goblin_grunt.webp` and `art-source/v04/adventurers/knight.webp`) so the style matches the delivered set.
2. ChatGPT/Codex commits to branch `codex/v05-content-art` (or gives you a zip with the same structure).
3. Tell Claude when it lands.

---

## Prompt for ChatGPT (copy everything inside the box)

````text
You are again the content writer and production artist for "Dungeon Architect" (repo NullableNinja/dungeon-architect).
Your v0.4 delivery (codex/v04-content-art) is merged and live; thank you — v0.5 builds on it. Read
docs/superpowers/specs/2026-12-22-v05-raid-board-design.md and docs/21_V05_WORK_SPLIT_AND_CHATGPT_PROMPT.md. If you commit,
follow AGENTS.md (one appended PROJECT_LEDGER.md entry + your own worklogs/codex/<change-id>.md in the same commit), work ONLY
on branch `codex/v05-content-art`, and touch ONLY the NEW files listed below plus art-source/v05/. Do not edit the six v0.4
content files or any code.

THE GAME (v0.5 "Raid Board"): You run a dungeon corporation. Each raid is ONE story party of adventurers with a reason to be
there, circling your dungeon's Monopoly-style board. They land on your monster rooms, traps and treasure vaults, and on their
own campfires and shrines. A boss alarm fills each roll: mini-boss, mid-boss, then final boss at the Dungeon Heart. Heroes
win → they loot your gold and one treasure. Monsters win → you loot all their gear and gold. Dungeons never run out; each
needs more parties to clear (5, 6, 8, 10, …). Same tone as v0.4: absurd fantasy corporate satire played straight, PG-13 max,
original names only, no references to other games/brands/real people. Keep every string within its limit (phone screen).

Use the hero classIds from v0.4 (knight, mage, cleric, rogue, ranger, barbarian, bard, paladin) and personalityIds that
exist in your v0.4 src/v04/content/adventurers.json.

=====================================================================
PART A — TEXT (6 NEW JSON files in src/v04/content/, valid JSON, no comments, no trailing commas)
=====================================================================

A1. dungeons.json — object:
{ "themes": [ 6 × { "id": "basement|crypt|vault|sewer|foundry|tower", "name": "<≤24>", "description": "<≤110>",
                     "lordName": "<≤28, the dungeon lord who is your final boss>", "managerName": "<≤28>",
                     "managerTitle": "<≤28>", "managerLine": "<≤90, said when hired>" } ] }

A2. parties.json — object:
{ "story": [ ≥ 9 × {
    "dungeon": 1|2|3, "slot": "first|mid|champion",
    "name": "<≤32 party name, e.g. 'The Bardic Collective'>", "goal": "<≤110, why they are here>",
    "intro": "<≤120, what they say entering>", "midLine": "<≤90, said at the mid-boss>",
    "heroesWin": "<≤110, gloating as they loot your dungeon>", "heroesLose": "<≤110, as you loot them>",
    "members": [ 1-4 × { "name": "<≤28>", "classId": "<v0.4 class id>", "personalityId": "<v0.4 personality id>", "line": "<≤70>" } ]
  } ],
  "who": [ ≥ 30 × { "text": "<≤60, e.g. 'A disgraced knight and her accountant'>", "classes": ["<classId>", … 1-4 matching the text] } ],
  "why": [ ≥ 40 × "<≤70, e.g. '…seeking the Lost Stapler of Destiny.'>" ] }
For EACH of dungeons 1, 2 and 3 provide exactly one "first" and one "champion" party, plus at least one "mid". Make
compositions varied and funny (a solo barbarian, an all-bard band, three clerics who refuse to fight, a rival dungeon's
interns). Champions are famous and grander.

A3. skills.json — array of exactly 8:
{ "id": "throwing_stars|fireball|chain_lightning|ice_shard|poison_cloud|meteor|paper_cut|arcane_memo",
  "name": "<≤22>", "flavor": "<≤80>", "evolvedName": "<≤24>", "evolvedFlavor": "<≤80>" }
Mechanics (Claude's): throwing_stars multi-hit; fireball big hit + burn; chain_lightning jumps between heroes; ice_shard
freeze chance; poison_cloud poisons all; meteor hits everyone; paper_cut many tiny bleeding hits; arcane_memo ignores
resistance. Names may be office-flavored (e.g. "Hazard Pay Stars").

A4. board.json — object:
{ "tiles": [ 10 × { "id": "start|minion_room|trap|vault|campfire|shrine|build|card_shrine|memo|corridor", "name": "<≤18>", "description": "<≤80>" } ],
  "traps": [ 6 × { "id": "spikes|fire_jet|ice_floor|lightning_rod|poison_gas|net", "name": "<≤22>", "description": "<≤80>" } ],
  "statuses": [ 5 × { "id": "burn|freeze|shock|poison|bleed", "name": "<≤12>", "description": "<≤70>" } ],
  "bosses": { "mini": "<≤24 title of the mini-boss room>", "mid": "<≤24>", "final": "<≤24>" } }

A5. memos.json — array of ≥ 20 corporate memo events:
{ "id": "<snake_case unique>", "title": "<≤28>", "text": "<≤140>",
  "choices": [ 2 × { "label": "<≤24>", "effect": "<one of: gold_gain, gold_loss, party_heal, party_damage, party_buff, monster_heal, trap_upgrade, card_draw, soul_gain, nothing>", "value": <integer 1-50> } ] }
Each memo should be a real trade-off between the two choices.

A6. heroEvents.json — object:
{ "campfire": [ ≥ 10 × "<≤80, what the party says/does at a campfire>" ],
  "shrines": [ 4 × { "id": "attack|defence|speed|luck", "name": "<≤22>", "line": "<≤80>" } ],
  "vault": [ ≥ 8 × "<≤80, party reacting as they grab your loot>" ],
  "lap": [ ≥ 6 × "<≤80, party passing the ticket booth again>" ] }

=====================================================================
PART B — ART (28 images). Same papercraft STYLE block as v0.4 (layered cut cardstock, warm palette, no text).
=====================================================================
B1. Board icon sheet — 1024×1024, 4×4 cells of 256, TRANSPARENT, one centered icon per cell (~12% padding), in order:
  0 start/ticket booth · 1 minion room (barracks door) · 2 trap (generic hazard) · 3 treasure vault · 4 campfire · 5 shrine
  6 build tile (blueprint + hammer) · 7 card shrine (glowing card altar) · 8 memo (sealed corporate memo) · 9 corridor (stone tile)
  10 mini-boss gate · 11 mid-boss gate · 12 final boss / dungeon heart · 13 die · 14 boss alarm bell · 15 loot sack
  File: art-source/v05/icons/board.png (or .webp)
B2. Trap & status sheet — 1024×1024, 4×4 of 256, TRANSPARENT: cells 0-5 traps (spikes, fire jet, ice floor, lightning rod,
  poison gas, net), cells 6-10 status icons (burn flame, freeze snowflake-cube, shock bolt, poison droplet, bleed drop),
  cells 11-15 empty. File: art-source/v05/icons/traps.png
B3. Skill effect sprites (8) — 1024×1024 each, TRANSPARENT, the effect only (no characters), centered, readable at 96 px,
  papercraft style: throwing_stars (three spinning paper shuriken), fireball, chain_lightning (zigzag bolt), ice_shard,
  poison_cloud, meteor, paper_cut (flurry of paper slivers), arcane_memo (glowing enchanted memo). File:
  art-source/v05/effects/<skill_id>.png
B4. Board backgrounds (6) — 1024×1536 PORTRAIT, OPAQUE: a papercraft dungeon level seen from slightly above with a wide clear
  stone ring-walkway hugging the edges (tiles will be placed on it by code) and decorative theme scenery in the middle,
  no text: board_basement, board_crypt, board_vault, board_sewer, board_foundry, board_tower. File:
  art-source/v05/boards/<id>.png
B5. Boss room backgrounds (3) — 1536×1024 OPAQUE, side-on stage like the v0.4 battle backgrounds with a clear lower floor band:
  boss_mini (guard captain's office), boss_mid (vault antechamber with velvet ropes), boss_final (Dungeon Heart throne room
  with a glowing crystal heart). File: art-source/v05/backgrounds/<id>.png
B6. Company map — 1024×1536 PORTRAIT OPAQUE: a papercraft corporate map of six dungeon entrances (basement door, crypt gate,
  vault door, sewer grate, foundry gate, wizard tower) connected by paths from a central HQ, with space under each entrance for
  a label added by code. File: art-source/v05/backgrounds/company_map.png
B7. Hero variants (8) — same rules as v0.4 adventurers (1024×1024, transparent, facing LEFT, ~70% height, feet at 88%): a
  SECOND distinct look for each class so parties vary (e.g. a different gender/age/build/outfit): knight_2, mage_2, cleric_2,
  rogue_2, ranger_2, barbarian_2, bard_2, paladin_2. File: art-source/v05/adventurers/<id>.png

DELIVERY: commit (or zip) exactly the six new JSON files and art-source/v05/** with these names, plus
art-source/v05/NOTES.md listing anything you could not match. Validate JSON parses and every fixed id appears exactly once.
````

---

## Claude's work (in parallel)
1. Engine: dungeons and the parties curve, raid state machine (board, rolls, landings, boss alarm and gates, persistent HP, outcomes, theft rules), board generation and building, story and generated parties with gear and reasons, skills and statuses with levels, evolutions and combos, managers and dungeon levels with offline income, save migration from v0.4.
2. Tests and economy simulator against the design section 9 pacing.
3. UI: company map, raid board with party panel, boss alarm, dice and build/card picks, battle theatre for room and boss fights, loot ceremonies, stations editor, manager screens; sound for the new events.
4. Integrate ChatGPT's v0.5 files (validation, art processing), browser playtest, publish.

---

## Character pack (~200 animated characters) — delivery rules

Tommy is commissioning about 200 characters in the chibi papercraft style (reference: a hooded rogue with twin curved blades). The engine gives every hero and monster a **look** id, separate from its class or monster type, so any number of looks can share one class's mechanics. To drop in without rework, the pack should follow these rules. Paste this block to ChatGPT along with the character request.

````text
CHARACTER PACK DELIVERY RULES (Dungeon Architect)
1. One folder per character: art-source/characters/<look_id>/ ; look_id = snake_case, unique (e.g. rogue_crimson_hood).
2. Frames: separate transparent PNG or WebP files, 1024×1024 each, named exactly:
     idle_1, idle_2          (required: a gentle breathing/bob loop)
     attack_1, attack_2      (required: wind-up, then the strike)
     hit_1                   (required: flinch)
     ko_1                    (optional: knocked out / slumped)
3. REGISTRATION (most important): every frame of a character uses the SAME canvas framing — the character is the same
   size, the feet sit on the same baseline (88% of the height, horizontally centred), and only the pose changes. Frames
   that shift position or scale make the game jitter. Character height about 70% of the canvas, nothing cut off.
4. Facing: heroes (adventurers) face LEFT; monsters face RIGHT. Same facing in every frame.
5. No text, no background, no ground shadow baked in beyond a soft contact shadow under the feet (optional).
6. Manifest: art-source/characters/manifest.json, an array with one entry per character:
   { "id": "<look_id>", "name": "<display name ≤28>", "side": "hero" | "monster",
     "classId": "<for heroes: knight|mage|cleric|rogue|ranger|barbarian|bard|paladin>",
     "basedOn": "<for monsters: goblin_grunt|slime_intern|goblin_shaman|skeleton_clerk|mimic_accountant|imp_marketing|ogre_bouncer|spider_hr — the existing monster whose fighting style it uses>",
     "frames": ["idle_1","idle_2","attack_1","attack_2","hit_1"] (list what exists) }
   Heroes pick a classId so the game knows how they fight; monsters pick basedOn for the same reason (new monster
   mechanics can be added later). Aim for a spread: every class and every monster type should have several looks.
7. Deliver in batches (e.g. 25 at a time) on branch codex/characters-batch-N; each batch is usable on its own.
````

Claude processes the frames (resize to 384 px, WebP), validates the manifest and registration (baseline and bounding-box drift between frames), and plays idle, attack and hit frames in the battle theatre. Characters without a manifest entry are skipped with a warning, never a crash.
