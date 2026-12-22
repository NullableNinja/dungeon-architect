# v0.4 Monster Crew — work split and ChatGPT handoff

**Decision:** DEC-037 · **Design:** [docs/superpowers/specs/2026-12-22-v04-monster-crew-design.md](superpowers/specs/2026-12-22-v04-monster-crew-design.md) · **Date:** 2026-12-22

Claude and ChatGPT work in parallel on **non-overlapping files**, joined by the shared IDs in design section 10. Claude builds the playable game with placeholder art and text, then swaps in ChatGPT's content and art when they land. Neither waits on the other.

## Who does what

| Area | Claude | ChatGPT |
|---|---|---|
| Battle engine, economy, saves, ranks, gear rules, tavern, blacksmith | ✅ builds and tests | — |
| All numbers and mechanics (stats, costs, curves, drop rates, specials) | ✅ owns and tunes with the simulator | — |
| Mobile UI, animation, sound effects, haptics | ✅ | — |
| Names, descriptions, barks, gear catalog text, card text, rank titles | placeholder text only | ✅ writes final text (JSON) |
| Character sprites, backgrounds, icon sheets | placeholders from existing atlases | ✅ generates the images |
| Converting/slicing art to WebP and wiring it in | ✅ | — |
| Deploy to GitHub Pages, ledger, final integration | ✅ | records its own commit and work log |

**Owned paths (no overlap):** ChatGPT writes only `src/v04/content/*.json` and `art-source/v04/**` (plus one appended ledger entry and its own work log). Claude writes everything else, including `src/v04/engine`, `src/v04/ui`, `src/v04/art` (processed WebP) and the tests. Claude's code reads ChatGPT's JSON, and a content-validation test checks it on merge.

## What Tommy needs to do
1. Paste the prompt below into ChatGPT. For best style matching, attach these reference images from the repo: `docs/style/concepts/run-papercraft.webp`, `docs/style/concepts/hq-papercraft.webp`, and (from PR #2) `docs/style/concepts/character-lineup-a.webp` and `character-lineup-b.webp`.
2. If ChatGPT/Codex can push to GitHub, it commits to branch `codex/v04-content-art`. Otherwise, ask it for a single `.zip` of the same folder structure and upload that here.
3. Tell Claude when it lands. Claude merges, validates, slices the art and publishes.

---

## Prompt for ChatGPT (copy everything inside the box)

````text
You are the content writer and concept/production artist for "Dungeon Architect", a portrait mobile roguelite
(repo: NullableNinja/dungeon-architect). Tommy is creative director. Claude is building the game engine and UI in
parallel; you deliver TEXT CONTENT (JSON) and ART (images) that drop straight into Claude's build. Read
docs/superpowers/specs/2026-12-22-v04-monster-crew-design.md and docs/20_V04_WORK_SPLIT_AND_CHATGPT_PROMPT.md in
the repo if you have access. If you commit to the repo, follow AGENTS.md (ledger entry + your own work log in the
same commit), work ONLY on branch `codex/v04-content-art`, and touch ONLY `src/v04/content/`, `art-source/v04/`,
PROJECT_LEDGER.md (append one entry) and your own worklogs/codex/<change-id>.md.

THE GAME (v0.4 "Monster Crew"): You run a dungeon company. A crew of monsters, recruited at a local tavern
("Now Hiring: goblins, no experience necessary"), auto-battles ever-stronger parties of adventurers, side-on,
crew on the LEFT facing right, adventurers on the RIGHT facing left. Runs are 10 waves per floor with a pick-1-of-3
upgrade card after each wave; floors never end. You level company attributes (Might, Grit, Hustle, Luck,
Sorcery), climb a corporate ladder of ranks, loot gear from defeated adventurers (Disgaea-style absurd items,
levels 1-100, rarities Common/Uncommon/Rare/Epic/Legendary/Mythic/Absurd) and merge 3 duplicates into the next
rarity at the Blacksmith.

TONE: absurd fantasy corporate satire played straight. Mundane office culture colliding with dungeon violence.
Witty, warm, a little mischievous; PG-13 at most (mild innuendo ok, no slurs, no sexual content, no gore).
Original names and jokes only: do not reference or parody other games, brands, real people, or Dojo Deckbuilder.
Keep every string within its length limit; the UI is a phone screen.

=====================================================================
PART A — TEXT CONTENT (6 JSON files, valid JSON, UTF-8, no comments)
Mechanics and numbers are Claude's; you write names and flavor that FIT the listed mechanic. Use EXACTLY the ids given.
=====================================================================

A1. src/v04/content/monsters.json — array of 8 objects:
{ "id": "<fixed id>", "name": "<≤22 chars, a species/job title e.g. 'Goblin Grunt'>",
  "description": "<≤140 chars>", "specialName": "<≤24 chars>", "specialFlavor": "<≤80 chars, describes the mechanic>",
  "hireLines": ["<≤80 chars>", "<≤80>", "<≤80>"],          // said when hired at the tavern
  "barks": { "enter": ["<≤50>","<≤50>"], "crit": ["<≤50>","<≤50>"], "ko": ["<≤50>","<≤50>"] } }
Fixed ids and mechanics:
  goblin_grunt (bruiser; every 3rd action: double strike)
  slime_intern (tank; draws attacks; every 3rd action: absorb shield)
  goblin_shaman (caster; every 3rd action: magic hits ALL enemies)
  skeleton_clerk (support; every 3rd action: heals the most hurt ally)
  mimic_accountant (bruiser; first attack each wave always crits; bonus gold on kill)
  imp_marketing (caster; every 3rd action: lowers enemy attack)
  ogre_bouncer (tank; draws attacks; chance to stun whoever hits it)
  spider_hr (caster; every 3rd action: poisons an enemy over time)

A2. src/v04/content/adventurers.json — object:
{ "classes": [ 8 × { "id": "<fixed>", "name": "<≤16>", "description": "<≤110>", "specialName": "<≤24>",
                     "titles": ["<≤12>", "<≤12>", "<≤12>"] } ],      // name prefixes, e.g. "Sir", "Professor"
  "personalities": [ 12 × { "id": "<UPPER_SNAKE, you choose>", "name": "<≤12>", "description": "<≤90>",
                     "statEffect": "<one of: ATK_UP, DEF_UP, HP_UP, SPD_UP, CRIT_UP, DODGE_UP, MAG_UP, RES_UP, ATK_DOWN_HP_UP, SPD_DOWN_DEF_UP, GLASS_CANNON, LUCKY>",
                     "surnames": ["<≤14>" × 6],
                     "barks": { "enter": ["<≤50>","<≤50>"], "hit": ["<≤50>","<≤50>"], "ko": ["<≤50>","<≤50>"] } } ],
  "firstNames": [ 60 × "<≤10, varied cultures, some delightfully ordinary like Kevin>" ],
  "champions": [ 3 × { "id": "<fixed>", "name": "<≤28 full name+title>", "classId": "<fixed>",
                       "intro": "<≤120 chars boss entrance line>", "defeat": "<≤90 chars>" } ] }
Class ids & roles: knight (front tank), mage (area magic), cleric (healer), rogue (fast, crits),
ranger (hits the back row), barbarian (huge attack, low defence), bard (speeds up the party), paladin (tank who self-heals).
Champion ids/classes: champion_paladin (paladin), champion_archmage (mage), champion_bard (bard).

A3. src/v04/content/gear.json — array of exactly 60 items (20 weapon, 20 armor, 20 trinket):
{ "id": "<snake_case unique>", "name": "<≤28>", "slot": "weapon|armor|trinket",
  "statProfile": "<one of: ATK, DEF, HP, MAG, RES, SPD, CRIT, CRITDMG, DODGE, ATK_SPD, HP_DEF, MAG_RES, GOLDFIND>",
  "description": "<≤110 chars, Disgaea-style absurd, deadpan>",
  "icon": { "sheet": "gear-weapons|gear-armor|gear-trinkets", "cell": <0-19> } }
Order matters: the Nth weapon uses cell N-1 of sheet gear-weapons, etc. Mix humble junk (Discount Wooden Sword,
Helm of Mild Concern) with grand nonsense (Spork of Destiny). Items are rarity-agnostic (rarity is rolled at drop).

A4. src/v04/content/cards.json — array of exactly 36 run-upgrade cards:
{ "id": "<snake_case>", "name": "<≤22>", "flavor": "<≤80>", "rarity": "common|rare|epic",
  "effect": { "type": "<one of the types below>", "stat": "<only for stat_pct>", "value": <integer percent> } }
Types: stat_pct (stat ∈ atk, def, hp, mag, res, spd, crit, critdmg, dodge; value 5-40),
heal_after_wave (10-40), revive_once (20-60), lifesteal (5-25), thorns (10-40), gold_pct (10-50),
souls_pct (10-50), double_strike_chance (5-25), shield_start (10-40), execute_below (8-20).
About 24 common, 9 rare, 3 epic; bigger values on rarer cards. Office-culture names ("Free Pizza Friday",
"Mandatory Fun Day", "Hazard Pay").

A5. src/v04/content/company.json — object:
{ "ranks": [ 12 × { "rank": 1-12, "title": "<≤22>", "description": "<≤90>", "promotionSpeech": "<≤160>" } ],
  "attributes": [ 5 × { "id": "might|grit|hustle|luck|sorcery", "name": "<keep: Might, Grit, Hustle, Luck, Sorcery>",
                         "description": "<≤90>" } ],
  "buildings": { "tavern": "<≤120 description>", "blacksmith": "<≤120>", "company": "<≤120>",
                 "blacksmithLocked": "<≤80, shown before rank 3>" } }
Rank 1 is an intern-level title and rank 12 is an absurd dark-overlord executive title; climb a corporate ladder in between.

A6. src/v04/content/floors.json — object:
{ "themes": [ 3 × { "id": "basement|crypt|vault", "name": "<≤24>", "description": "<≤100>" } ],
  "tavern": { "boardTitle": "<≤28>", "postings": ["<≤70>" × 8], "barkeepLines": ["<≤80>" × 8] },
  "loading": ["<≤90, tips or jokes>" × 15] }

=====================================================================
PART B — ART (30 images). Generate each as its own image.
=====================================================================
STYLE (include in every image prompt): "Layered papercraft diorama style: hand-cut cardstock shapes with slightly
irregular angled edges, visible stacked paper layers with small soft offset shadows, restrained cardstock grain,
flat warm colors, upper-left key light. Palette: parchment #F5E5C8, deep plum #362833, burgundy #77384A,
terracotta #B66B47, goblin green #687343, gold #E3AE50, ink #2C242B. Cute-but-capable chibi proportions
(head about 1/3 of height), big expressive faces, clean silhouette readable at 96 px. Absurd corporate details as
props (lanyards, name badges, clipboards, coffee mugs, neckties, hard hats). No text, no letters, no numbers,
no watermark, no border, no frame. Original design, not resembling any existing game."

CHARACTER RULES (B1-B3): 1024×1024 PNG with TRANSPARENT background; one full-body character, centered, standing
idle, side three-quarter view; feet on an invisible ground line at ~88% of image height; character ~70% of image
height; nothing touching the edges; no ground shadow beyond a small soft paper shadow under the feet.

B1. Monsters (8) — facing RIGHT. File: art-source/v04/monsters/<id>.png
  goblin_grunt: stocky green goblin in a too-big dented helmet and hi-vis vest, club with a price tag still on it.
  slime_intern: wobbly translucent teal slime wearing an intern lanyard and a tiny tie, holding a coffee mug.
  goblin_shaman: skinny goblin with a bone staff, feathered headdress over a cardigan, glowing purple orb.
  skeleton_clerk: polite skeleton in sleeve garters and visor, quill and ledger, a healing green glow on the quill.
  mimic_accountant: treasure-chest mimic with teeth and tongue, reading glasses, abacus, gold coins spilling.
  imp_marketing: small red imp with bat wings, slick hair, megaphone, holding a pitch-deck poster (no readable text).
  ogre_bouncer: huge grey-green ogre in a black security tee and earpiece, arms crossed, velvet-rope stanchion.
  spider_hr: purple spider wearing cat-eye glasses and a cardigan on two legs, clipboard and poison-dripping pen.

B2. Adventurer classes (8) — facing LEFT. File: art-source/v04/adventurers/<id>.png
  knight: armoured human knight with a big kite shield and slightly bent sword, earnest and nervous.
  mage: robed mage with a starry hat and spellbook, sparks at fingertips, smug.
  cleric: cheerful cleric in white-and-gold vestments with a mace and a holy symbol, healing glow.
  rogue: hooded rogue with twin daggers, coin purse bulging, sneaky grin.
  ranger: elven ranger with a longbow and quiver, leaf cloak, squinting.
  barbarian: huge barbarian with a giant axe, fur cape, very confident, no shirt but a tiny belt pouch.
  bard: flamboyant bard with a lute and a feathered cap, mid-song.
  paladin: shining paladin in plate with a hammer and a glowing aura, very sincere.

B3. Champions (3) — facing LEFT, grander, with a subtle gold glow. File: art-source/v04/adventurers/<id>.png
  champion_paladin: "Dame Terribly Professional" — towering paladin with a briefcase-shaped shield and a perfect bun.
  champion_archmage: ancient archmage with a floating clipboard of spells and an enormous beard.
  champion_bard: superstar bard with a double-neck lute and a cape covered in fan letters (no readable text).

B4. Battle backgrounds (3) — 1536×1024 PNG, OPAQUE, landscape. Side-on dungeon room stage with a clear empty
floor band across the lower 40% where fighters stand (no characters in the image), darker edges, focal light in
the middle. File: art-source/v04/backgrounds/battle_<theme>.png
  battle_basement: damp stone basement with pipes, crates, goblin bunting, a "hazard" cone.
  battle_crypt: candlelit crypt with coffins used as filing cabinets, cobwebs, green ghost-light.
  battle_vault: treasure vault with coin piles, a giant safe door, velvet ropes, gold light.

B5. Building backgrounds (3) — 1024×1536 PNG, OPAQUE, portrait, interior scene with the top 35% calm enough to
put a title over it, no characters except as described. File: art-source/v04/backgrounds/<id>.png
  bg_tavern: cozy dungeon tavern with a "now hiring" cork board (blank notes), barrels, a goblin barkeep behind the bar.
  bg_blacksmith: dwarf-goblin forge with anvil, glowing furnace, racks of absurd weapons, sparks.
  bg_company: dungeon corporate office: org-chart wall (blank boxes), throne-like office chair, filing cabinets, potted mushroom.

ICON SHEET RULES (B6-B8): TRANSPARENT background, a STRICT uniform grid, one centered icon per cell with ~12% padding,
no grid lines, no text, each icon a single object at three-quarter view, consistent scale and light across the sheet.

B6. Gear icon sheets (3) — 1024×1536 PNG = 4 columns × 6 rows of 256×256 cells; cells 0-19 used, cells 20-23 left
empty. Cell order is left-to-right, then top-to-bottom, matching gear.json: cell 0 = the 1st weapon/armor/trinket in
your JSON for that slot. Files: art-source/v04/icons/gear-weapons.png, gear-armor.png, gear-trinkets.png

B7. UI icon sheet — 1024×1024 PNG = 4×4 cells of 256×256. Cells in order:
  0 gold coin stack · 1 glowing blue soul wisp · 2 Might (flexing bicep with a tie) · 3 Grit (dented shield)
  4 Hustle (winged sneaker) · 5 Luck (four-leaf clover with a coin) · 6 Sorcery (sparking spellbook)
  7 crew (three tiny monster heads) · 8 tavern (beer mug) · 9 blacksmith (anvil and hammer) · 10 floor (dungeon stairs down)
  11 upgrade card (glowing card) · 12 treasure chest · 13 promotion (gold briefcase with a star) · 14 lock (padlock) · 15 speed (hourglass with wings)
File: art-source/v04/icons/ui.png

B8. Rank badge sheet — 1024×1024 PNG = 4×4 cells, cells 0-11 used (12 corporate rank badges from humble intern
lanyard to an absurd obsidian-and-gold overlord crest; each grander than the last; no text), cells 12-15 empty.
File: art-source/v04/icons/ranks.png

=====================================================================
DELIVERY
=====================================================================
- Commit (or zip) exactly: src/v04/content/{monsters,adventurers,gear,cards,company,floors}.json and
  art-source/v04/{monsters,adventurers,backgrounds,icons}/*.png with the file names above. PNG is fine; WebP q90 also fine.
- Add art-source/v04/NOTES.md listing anything you could not match (sizes, transparency, grid) so Claude can adapt.
- Validate that every JSON file parses and every id listed above exists exactly once.
- Do not edit any other file (Claude owns engine, UI, numbers and integration).
````

---

## Claude's work (in parallel)
1. `src/v04/engine`: seeded team-battle simulation with an event log, floors and waves, party generation and scaling, upgrade cards, company attributes and ranks with cost curves, souls fine-tuning, monster XP and levels, tavern hiring, gear drops, levels and merges, versioned saves.
2. `tests/v04-*.test.ts`: determinism and bounds, cost curves, rank gating, merges, saves, content validation (ChatGPT's JSON), and the economy simulator against the design 8.4 pacing targets.
3. `src/v04/ui`: portrait app (Floor/battle, card pick, Crew and gear, Company attributes and promotion ceremony, Blacksmith, Tavern), with punchy hit animation, damage numbers, abbreviated big numbers, sound effects and a haptics toggle.
4. Placeholder art from the existing atlases and placeholder text until ChatGPT's files land; then slice the icon sheets, convert to WebP, wire everything by ID and re-run validation.
5. Publish v0.4 to GitHub Pages; ledger and work logs; a browser playtest at phone size.

## Merge plan
1. Claude's branch carries the engine/UI with placeholders. ChatGPT's branch carries only content and art.
2. Claude merges `codex/v04-content-art`, runs the content validator, slices and converts the art, and fixes any ID or size mismatches.
3. Full test suite, browser playtest, then publish. Tommy reviews the live build.
