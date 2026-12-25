# 57 — Seven new dungeons: the company climbs from the car park to the penthouse (queue item 15)

**Status:** approved by Tommy, 2026-12-25 (all seven dungeons: "Approve dungeons 3 to 7", after ND-1 and ND-2 were already GO). **Author:** Claude (Creative Director sub-agent). Charter:
[doc 51](51_CREATIVE_DIRECTION.md). Board shapes: [doc 53 §4](53_BOARD_REDESIGN.md). Battle scenes:
[doc 56](56_BATTLE_SCENES.md). The names, Lords and lines are **draft** copy for the copy pass ([doc 55](55_COPY_PASS.md))
and the narrative owner; ability ideas carry no numbers (the lead and the simulator set them).

**Why.** Tommy: *"at least 10-15 different dungeons"*. Today the HQ has six themes that repeat every six dungeons
(`themeFor`, `src/v04/engine/data05.ts`), so a player sees Basement II at D7, about two hours in, plus the two Divisions
after a buyout. This doc adds **seven HQ dungeons**, for **13 HQ themes and 15 dungeons in all**, so a player meets a
new dungeon at every clear up to D13 before anything repeats.

## 1. The idea: climbing the company

The six originals are the old building (Basement, Crypt Annex, Vault, Sewer, Foundry, Tower). The seven new ones are the
rest of the company's tower block, in the order a career climbs it: down to the car park, up through the call centre,
IT, HR, Marketing and Legal, to the Executive Floor. Each one is a department every office worker knows, run by
demons, invaded by heroes with a grievance. Cycle position 13 ends at the top; the next cycle starts again in the
Basement with "II".

| # | id | Name | One line | Accent | Lord (joins the Board) | Supervisor |
|---|---|---|---|---|---|---|
| 7 | `parking` | **Level B13** | The car park under the car park. Nobody has found their car since the Bronze Age. | hazard mustard `#EAAA25` on concrete grey | **Warden Clampjaw**, Director of Parking Enforcement | Gristle Ticketwhistle, Bay Attendant |
| 8 | `callcentre` | **The Hold Line** | Customer Experience. Your call is important to us. It has been important to us for six hundred years. | sky `#5FB8E8` | **Duchess Queuella Holdwell**, Director of Customer Experience | Barry Headsett, Team Leader, Inbound |
| 9 | `servers` | **The Server Pits** | IT Support, cooled by a lava loop. Have you tried turning the dungeon off and on again? | phosphor green `#3FBF6F` on basalt | **Lord Rootkit Vexbyte**, Chief Technology Officer | Ticket Gremlin #404, Helpdesk Lead |
| 10 | `hr` | **Inhuman Resources** | Complaints, onboarding and mandatory training, in that order. | rose `#D86A8A` | **Madame Grievance Thornquill**, Chief People Officer | Doris Formwell, Onboarding Coordinator |
| 11 | `marketing` | **The Brand Pit** | Where Hell rebrands itself as "a warm place". Focus groups meet in the brimstone room. | plum `#7B4799` with ember neon | **Vicereine Spinwell Glossmaw**, Chief Brand Officer | Kip Hashtagg, Social Media Imp |
| 12 | `legal` | **Hall of Litigation** | The fine print lives here. So do the lawyers, which is worse. | ink navy `#23304B` with wax red | **Archbarrister Clauseworth Hexwrit**, General Counsel | Paralegal Mumsby Quillfeather, Clerk of Appeals |
| 13 | `executive` | **The Executive Floor** | The penthouse. A view of the lava lake, a putting green, and a door marked Private. | gold `#EAAA25` with glass sky | **Lord Tarquin Gilt-Hornsby**, Vice President of Synergy (the Chairman's nephew) | Ms Pennywhistle Sharpe, Executive Assistant |

## 2. The seven dungeons

Each entry: the biome, the board landmark (doc 53 §8 B2), the board shape per visit (doc 53 §4.1 shapes: run family on
B's following-camera road, loop family on A's diorama, per Tommy's §7.1 answer), the Lord (directors.json fields), the
supervisor (dungeons.json fields) and the hero parties.

### 2.1 Level B13 (`parking`)

- **Biome:** a concrete multi-storey car park under the company, painted bays and hazard stripes, ticket machines,
  abandoned shopping carts, a lift that only goes down. Floor: oil-stained concrete with faded bay lines. Accent hazard
  mustard on grey.
- **Landmark:** **the Ticket Barrier**: a striped barrier arm and a ticket machine with a glowing slot.
- **Shape:** 1st visit (D7) **switchbacks + ladders** (the ramps, ladders as the stairwells); 2nd (D20) **long run
  downwards** (a descent to the lowest level); 3rd+ (D33) **lanes** (parking aisles).
- **Lord: Warden Clampjaw**, Director of Parking Enforcement. Bio idea: has clamped every vehicle in Hell, including two
  hearses and a chariot; joined the Board for the reserved space. *Aura idea* "Zero Tolerance": heroes who stop on a
  trap tile take extra trap damage (trap family). *Ability idea* "Clamped": one hero cannot act for a short time (the
  strongest, by attack). Join line: "You cleared B13. I'll take a board seat, and a reserved space beside it. Mine."
- **Supervisor:** Gristle Ticketwhistle, Bay Attendant. Line: "Pay at the machine. The machine is also a mimic."
- **Heroes:** lost drivers looking for their cars, a rally team, a valet guild who "will park your dungeon for you".
  Story party idea: *The Valet Brotherhood*: "We'll take it from here. Keys, please."

### 2.2 The Hold Line (`callcentre`)

- **Biome:** an endless call centre of cubicles and headsets, ringing phones, hold-music notes drifting in the air,
  queue-number displays (blank). Floor: blue-grey office carpet tiles with a cable trench. Accent sky.
- **Landmark:** **the Switchboard**: a giant brass-and-paper switchboard with patch cables in loops and glowing jacks.
- **Shape:** 1st (D8) **lanes** (three call queues with transfer switches); 2nd (D21) **twin loops** (on hold, and
  transferred); 3rd+ (D34) **long run + braids**.
- **Lord: Duchess Queuella Holdwell**, Director of Customer Experience. Bio idea: invented the hold queue, then the hold
  music, then the survey about the hold music. *Aura idea* "Please Hold": heroes start each fight slowed (a speed
  debuff, the counterpart of the Tower's freeze). *Ability idea* "Transferring You Now": moves one hero to the back of
  the line and resets its action timer. Join line: "Thank you for clearing the Hold Line. Your board seat is
  number 4,112 in the queue. Just kidding. Sit."
- **Supervisor:** Barry Headsett, Team Leader, Inbound. Line: "Calls are recorded for training purposes. Mine."
- **Heroes:** furious customers with complaints, a mystery-shopper party, a choir of bards who only speak to the manager.
  Story party idea: *The Escalation Committee*: "We would like to speak to whoever is in charge of the darkness."

### 2.3 The Server Pits (`servers`)

- **Biome:** rows of paper server racks with blinking paper lights, cable trays, a lava cooling loop in glass pipes,
  tickets on spikes, rubber ducks for debugging. Floor: raised perforated floor tiles over a glowing cable void. Accent
  phosphor green on basalt.
- **Landmark:** **the Mainframe**: a wardrobe-sized machine of reels and blinking lights, wired to the lava loop.
- **Shape:** 1st (D9) **loop round the mainframe**; 2nd (D22) **lanes** (server aisles); 3rd+ (D35) **twin loops**
  (two data centres and a hub).
- **Lord: Lord Rootkit Vexbyte**, Chief Technology Officer. Bio idea: has not been seen in daylight since the last
  outage; communicates only by ticket. *Aura idea* "Firewall": gremlins (`gremlin_it`) and kobolds hit harder (a type
  aura, like the Basement's goblins). *Ability idea* "Have You Tried Turning It Off": removes every buff from every hero.
  Join line: "Ticket closed: Server Pits cleared. New ticket opened: board seat. Priority: mine."
- **Supervisor:** Ticket Gremlin #404, Helpdesk Lead (draft name; the copy pass may change it). Line: "It works on my
  machine."
- **Heroes:** penetration testers, a party of ethical hackers, a mage who insists it is a "user error". Story party
  idea: *The Patch Notes*: "We're here to fix your dungeon. Permanently."

### 2.4 Inhuman Resources (`hr`)

- **Biome:** a beige-and-rose office of interview rooms, filing cabinets of complaints, training-video televisions with
  blank screens, team-building posters (blank), a trust-fall platform. Floor: rose carpet with a stain-resistant
  pattern. Accent rose.
- **Landmark:** **the Complaints Box**: a giant suggestion box with a slot that glows ember, overflowing with forms.
- **Shape:** 1st (D10) **loop round the complaints box**; 2nd (D23) **twin loops** (the complaint and the appeal);
  3rd+ (D36) **switchbacks + ladders**.
- **Lord: Madame Grievance Thornquill**, Chief People Officer. Bio idea: has a file on everyone, including the files.
  *Aura idea* "Mandatory Training": spiders (`spider_hr`) and cultists (`cultist_compliance_officer`) defend better.
  *Ability idea* "Disciplinary Hearing": the hero with the highest attack is suspended (cannot act) for a short time.
  Join line: "Cleared, and properly documented. I accept the board seat pending a reference check on you."
- **Supervisor:** Doris Formwell, Onboarding Coordinator. Line: "Welcome aboard. Sign here, here, and in blood here."
- **Heroes:** whistleblowers, a union of knights, paladins filing a grievance against darkness itself. Story party idea:
  *The Grievance Procedure*: "We've followed every step. This is step nine: storming the office."

### 2.5 The Brand Pit (`marketing`)

- **Biome:** an ad agency in a lava cave: billboards with blank faces, neon-paper signs (no letters), focus-group
  mirrors, mascot costumes on hooks, mood boards. Floor: polished ember-black tiles reflecting neon. Accent plum with
  ember neon.
- **Landmark:** **the Hype Engine**: a giant brass megaphone tower on a stage, spotlights crossing above it.
- **Shape:** 1st (D11) **long run + branches** (a parade route through the billboards); 2nd (D24) **loop round the
  Hype Engine**; 3rd+ (D37) **lanes**.
- **Lord: Vicereine Spinwell Glossmaw**, Chief Brand Officer. Bio idea: rebranded the Lake of Fire as a "thermal
  wellness destination". *Aura idea* "Brand Awareness": imps (`imp_marketing`) and succubi (`succubus_sales_rep`) hit
  harder. *Ability idea* "Rebrand": turns one buff on every hero into the matching debuff. Join line: "Brand Pit
  cleared? Let's call it a strategic pivot. I'll take the seat and the corner of the logo."
- **Supervisor:** Kip Hashtagg, Social Media Imp. Line: "Smile. You're content now."
- **Heroes:** influencers streaming a dungeon crawl, a bard collective with a sponsorship, rival agency creatives.
  Story party idea: *The Rebrand Squad*: "Your dungeon tested poorly with our focus group of heroes."

### 2.6 Hall of Litigation (`legal`)

- **Biome:** a courtroom crossed with a law library: dark wood panels, towers of contracts tied with red ribbon, wax
  seals, a judge's bench, scales, quills. Floor: navy-and-cream checked marble. Accent ink navy with wax red.
- **Landmark:** **the Infernal Contract**: a giant scroll unrolled down a lectern, sealed with a red horned seal, a
  quill in a skull inkwell.
- **Shape:** 1st (D12) **long run + braids** (the corridor of appeals); 2nd (D25) **switchbacks + ladders** (appeal
  ladders); 3rd+ (D38) **twin loops**.
- **Lord: Archbarrister Clauseworth Hexwrit**, General Counsel. Bio idea: wrote the contract every soul signs, then a
  contract for the contract. *Aura idea* "Binding Terms": heroes heal less (the heal counterpart of the Crypt's damage
  over time). *Ability idea* "Fine Print": the next heal on each hero damages instead. Join line: "I accept the seat,
  subject to clauses one through four hundred. You've already agreed to them."
- **Supervisor:** Paralegal Mumsby Quillfeather, Clerk of Appeals. Line: "Objection noted, filed and lost."
- **Heroes:** paladins with a class-action lawsuit, a rogue who is "technically an auditor", an inquisition with a
  subpoena. Story party idea: *Class Action*: "We represent everyone you ever trapped. All of them."

### 2.7 The Executive Floor (`executive`)

- **Biome:** a penthouse above Hell: glass walls over the lava lake, a putting green, a cocktail bar, leather armchairs,
  portraits of past executives (blank faces in frames), a private lift. Floor: gold-veined black marble and a putting
  green carpet. Accent gold with glass sky.
- **Landmark:** **the Corner Office**: a giant desk on a dais before the window, a globe bar, a nameplate (blank).
- **Shape:** 1st (D13) **long run upwards** (the private lift climb, the finale of the first cycle); 2nd (D26) **loop
  round the Corner Office**; 3rd+ (D39) **long run + braids**.
- **Lord: Lord Tarquin Gilt-Hornsby**, Vice President of Synergy, the Chairman's nephew. Bio idea: was given the
  Executive Floor for his birthday; has never read a memo; is somehow very good at golf. *Aura idea* "Synergy": the
  crew's archdemons, dragons and hydras (`archdemon_vp`, `dragon_cfo`, `hydra_board_member`) gain a share of each other's
  attack. *Ability idea* "Delegation": copies the crew's last-used special ability. Join line: "Uncle said I had to join
  the Board if anyone ever cleared my floor. Is there a snack budget?"
- **Supervisor:** Ms Pennywhistle Sharpe, Executive Assistant (the one who actually runs it). Line: "He's in a meeting.
  He is always in a meeting."
- **Heroes:** a shareholder delegation, "corporate raiders" with grappling hooks, a party of knights with an
  appointment. Story party idea: *The Hostile Bid* (not "Hostile Takeover": that is the uber-boss event name in doc
  53): "We're here to acquire your company. And by acquire, we mean loot."

## 3. Where they slot into `themeFor` (the lead's change)

- **The cycle:** `THEME_IDS` becomes the 13 themes in the order of §1 (`basement`, `crypt`, `vault`, `sewer`, `foundry`,
  `tower`, `parking`, `callcentre`, `servers`, `hr`, `marketing`, `legal`, `executive`). `themeFor(n)` keeps its formula,
  so D7 becomes Level B13 and Basement II arrives at D14. `dungeonName` then numbers "II" from D14 and "III" from D27.
- **Existing dungeons keep their stored theme.** `DungeonState.theme` is saved at creation (`dungeon.ts`), and
  `saveGuard.ts` keeps it when it is one of `THEME_IDS`. A company already past D7 keeps its Basement II and so on; its
  next new dungeon takes the new cycle from its own number.
- **Code that should read the stored theme instead of `themeFor(n)`:** `heroes.ts` (the party's theme flavour) and any
  other `themeFor` caller on an existing dungeon. The lead audits them.
- **Depth table (doc 53 §4.2) with a 13-theme cycle:** 1st visit D1–D13, 2nd D14–D26, 3rd+ D27+. The original six keep
  their doc 53 shapes per visit; the new seven use §2's.
- **The Board of Directors** has six seats today ("6 of 6", the doc 48 A5 seating chart draws six chairs, doc 50
  envelopes). Thirteen Lords need a rule: a bigger boardroom (13 chairs), or six seats with Lords rotating in. That is
  Tommy's call; the art for either is small (a longer seating chart, or a "waiting room" bench).
- **Divisions** (Postal, Kitchen) are unchanged. 13 HQ themes + 2 Divisions = 15 dungeons.
- **Balance:** themes are cosmetic apart from the Lord's aura and ability, which need the doc 44 guards and a simulator
  pass (the lead and Codex). Monster type auras (§2.3, §2.4, §2.5, §2.7) use existing types only.

## 4. The art each new dungeon needs

Per dungeon, in the existing library formats (doc 51 art rules; characters per doc 51 §9):

| # | Asset | Spec | Files |
|---|---|---|---|
| 1 | Board kit | doc 53 §8 B1–B6 in `art-source/board-library/<id>/`: floor, landmark, three boss façades, four slabs, 12 dressing props, 8 decals, with the §2 fill-ins | 6 files |
| 2 | Tile atlas | `art-source/biome-library/<id>/tiles.webp`, 1024×1024, 4×4 cells of 256, the existing order: start, minion_room, trap, vault, campfire, shrine, build, card_shrine, memo, corridor, mini, mid, final, path, corner, prop; match `art-source/biome-library/crypt/tiles.webp` | 1 sheet (16 cells) |
| 3 | Battle scenes | doc 56: `art-source/biome-library/stages/<id>-<kind>-v1..4.webp`, 1536×1024, all four variants new; the places in §5 | 16 files |
| 4 | Lord | `art-source/director-library/v1/<id>.webp` 1024×512 (idle, action, 512 px cells, facing right) and `v1/portrait_<id>.webp` 256×256 bust, matching `src/v04/art/v05/directors/crypt.webp`; no white edge (Claude bakes it) | 2 files |
| 5 | Supervisor | `art-source/director-library/v1/supervisor_<id>.webp` 256×256 bust in the house style (doc 51 §9.3); a monster species from the existing roster | 1 file |
| 6 | Text (draft JSON, not in `src/`) | `art-source/director-library/v1/<id>.json`: the dungeons.json theme entry (`id`, `name`, `description`, `lordName`, `managerName`, `managerTitle`, `managerLine`) and the directors.json entry (`id`, `title`, `bio`, `auraName`, `auraFlavor`, `abilityName`, `abilityFlavor`, `lines` with `join`, `tenure`, `levelUp`, `seated`, `enter`, `ability`, `ko`, two each), from §2 | 1 file |

**Per dungeon: 27 files. Seven dungeons: 189 files.**

## 5. The 16 battle places per new dungeon (doc 56 format)

Cameras: v1 straight, v2 straight (another wall), v3 three-quarter, v4 deep. Every `boss_final` shows the glowing heart.

| id | battle v1–v4 | boss_mini v1–v4 | boss_mid v1–v4 | boss_final v1–v4 |
|---|---|---|---|---|
| parking | Bay 13B; the Trolley Graveyard; the Stairwell Landing; the Endless Ramp | the Pay Machine; the Attendant's Booth; the Lost Ticket Office; the Valet Stand | the Barrier Gate; the Car Wash; the Clamp Pound; the Loading Bay | the Ticket Barrier (landmark); the Lowest Level; the Lift Shaft; the Reserved Space |
| callcentre | the Cubicle Farm; the Headset Wall; the Break-Out Booths; the Endless Aisle | the Team Leader's Desk; the Quality Monitoring Booth; the Script Library; the Survey Kiosk | the Escalation Suite; the Training Room; the Hold Music Studio; the Wallboard Hall | the Switchboard (landmark); the Hold Queue; the Complaints Furnace; the Call Recording Archive |
| servers | the Rack Aisle; the Cable Tray Crawl; the Cooling Loop; the Cold Aisle | the Helpdesk; the Ticket Spike Wall; the Patch Bench; the Backup Tape Cage | the Network Core; the Firewall; the Lava Chiller; the Server Cathedral | the Mainframe (landmark); the Data Lake; the Root Directory; the Blue Screen Chamber (a blank, glowing paper screen) |
| hr | the Interview Room; the Training Video Lounge; the Complaints Filing; the Onboarding Corridor | the Reception Desk; the Exit Interview Booth; the Benefits Counter; the Wellness Corner | the Disciplinary Hearing; the Team-Building Hall; the Policy Library; the Trust Fall Platform | the Complaints Box (landmark); the Personnel Archive; the Mandatory Fun Ballroom; the Performance Review Throne |
| marketing | the Mood Board Studio; the Mascot Costume Room; the Print Shop; the Billboard Alley | the Social Media Desk; the Focus Group Mirror; the Swag Cupboard; the Jingle Booth | the Pitch Room; the Photo Studio; the Neon Workshop; the Launch Stage | the Hype Engine (landmark); the Campaign War Room; the Red Carpet; the Brand Shrine |
| legal | the Law Library; the Contract Stacks; the Deposition Room; the Corridor of Appeals | the Clerk's Counter; the Notary Desk; the Evidence Locker; the Witness Stand | the Courtroom; the Jury Box; the Sealing Room; the Archive of Precedent | the Infernal Contract (landmark); the Supreme Bench; the Signing Chamber; the Vault of Fine Print |
| executive | the Open-Plan Lounge; the Golf Simulator; the Wine Cellar; the Glass Corridor | the Assistant's Desk; the Cocktail Bar; the Private Lift; the Trophy Cabinet | the Boardroom; the Putting Green; the Helipad Lobby (a dragon pad); the Portrait Gallery | the Corner Office (landmark); the Penthouse Terrace over the lava lake; the Chairman's Study; the Bonus Pool |

The detailed one-line briefs follow doc 56's block format; the delivery writes them into the batch's prompt from this
table and §2's biome text.

## 6. ChatGPT batch plan

| Batch | Dungeon | Files | Status | Branch |
|---|---|---:|---|---|
| ND-1 | Level B13 (`parking`) | 27 | **GO (pilot)** | `codex/dungeon-parking` |
| ND-2 | The Hold Line (`callcentre`) | 27 | **GO (pilot)** | `codex/dungeon-callcentre` |
| ND-3 | The Server Pits (`servers`) | 27 | HOLD until Tommy approves the list | `codex/dungeon-servers` |
| ND-4 | Inhuman Resources (`hr`) | 27 | HOLD | `codex/dungeon-hr` |
| ND-5 | The Brand Pit (`marketing`) | 27 | HOLD | `codex/dungeon-marketing` |
| ND-6 | Hall of Litigation (`legal`) | 27 | HOLD | `codex/dungeon-legal` |
| ND-7 | The Executive Floor (`executive`) | 27 | HOLD | `codex/dungeon-executive` |

- **Order inside a batch:** the battle scenes first (they reuse doc 56's validator), then the board kit (doc 53's
  validator), the tile atlas (match `art-source/biome-library/manifest.json`'s tile sheet format and append its 16
  entries), the Lord and supervisor (append to `art-source/director-library/manifest.json` as a `v1` sheet), then the
  JSON.
- **Prerequisites:** doc 56 SC-1 (it creates the stage manifest and validator) and doc 53 BR-1 (the board-library
  validator). If ND-1 starts before them, create those files exactly as docs 56 and 53 specify.
- **Validators:** `python3 -I art-source/biome-library/stages/validate.py --biome <id>`,
  `python3 -I art-source/board-library/validate.py`, the existing `art-source/biome-library/validate.py` and
  `art-source/director-library/validate.py`, all printing `PASS:`.

**Session prompt for ND batches** (paste with doc 56's session prompt for the scenes, and doc 53's master style for the
kit):

````text
You are producing a NEW dungeon for "Dungeon Architect" (docs/57_NEW_DUNGEONS.md §2 and §5 for <id>). Follow
docs/51_CREATIVE_DIRECTION.md (charter; characters per §9), docs/53_BOARD_REDESIGN.md §8 (board kit B1-B6, with this
dungeon's fill-ins from doc 57 §2), docs/56_BATTLE_SCENES.md (the 16 scenes: all four variants of all four kinds are
new; places from doc 57 §5, one line each in doc 56's block format; v1 and v2 straight, v3 three-quarter, v4 deep; every
boss_final shows the glowing heart), and doc 57 §4 for the tile atlas, the Lord (1024x512 idle|action facing right plus
a 256 bust), the supervisor bust and the draft JSON. Papercraft, infernal office, NO text or numbers in any image.
DELIVER on branch codex/dungeon-<id>: the 27 files of doc 57 §4 with their manifest entries; every validator named in
doc 57 §6 prints PASS:. Append a PROJECT_LEDGER.md entry (change ID 20261225-codex-dungeon-<id>-001) and its work log;
python3 scripts/check_ledger.py --staged must exit 0. Do not touch src/**. Commit, push, open the PR.
````

## 7. The Lords' own mechanics and the new loot pools (built, change 20261225-claude-lords-001)

Tommy, 2026-12-25: *"Yes, give the Lords their own abilities and loot pools"*. Until this change the seven Lords borrowed
the original six's mechanics and their dungeons drew the old six-theme cycle's loot. Numbers live in
`src/v04/engine/battle.ts` `LORD_TUNING` (types in `LORD_KINDS`); "× power" is the Director's aura power (R-081: +2% a
level, ×2 against a party it counters). The ability is the Lord's special, every third of its own actions, when it
fronts the final boss.

| Lord | Aura (every battle in its dungeon) | Ability (Dungeon Heart) |
|---|---|---|
| Warden Clampjaw | **Zero Tolerance**: statuses a hero carries in from a trap tile hit 1 + 50% × power as hard (DoT damage, freeze and shock turns; the Operations-node `statusPower` rule) | **Clamped**: hits the hardest-hitting hero (attack or magic) and stuns it for 1 turn, every special |
| Duchess Queuella Holdwell | **Please Hold**: every hero starts the fight 300 × power gauge behind (a turn is 1000; at most 1000) | **Transferring You Now**: the hero next to act goes to the back of the line and its gauge restarts |
| Lord Rootkit Vexbyte | **Firewall**: `gremlin_it` and `kobold_trap_technician` +20% × power attack and magic | **Turned Off and On Again**: every hero loses its shield and its turn progress |
| Madame Grievance Thornquill | **Mandatory Training**: `spider_hr` and `cultist_compliance_officer` +30% × power defence and resistance | **Disciplinary Hearing**: once a fight, the hardest-hitting hero is stunned for 3 turns |
| Vicereine Spinwell Glossmaw | **Brand Awareness**: `imp_marketing` and `succubus_sales_rep` +20% × power attack and magic | **Rebrand**: a hero's shield becomes Shock; a hero without one is Weakened (3 actions) |
| Archbarrister Clauseworth Hexwrit | **Binding Terms**: heals on heroes −30% × power (at most −60%) | **Fine Print**: each hero's next heal damages it by the heal's amount instead |
| Lord Tarquin Gilt-Hornsby | **Synergy**: with 2+ of `archdemon_vp`, `dragon_cfo`, `hydra_board_member` in the fight, each adds 15% × power (at most 50%) of the others' attack and magic | **Delegation**: repeats the last special a crew member used (a plain hit before any) |

**Seating.** The recommendation (the Directors screen's "Seat …" button, the threat read's best Director and the
simulator's player) counts a type-aura Lord (Firewall, Mandatory Training, Brand Awareness, Synergy) as having no aura
in a dungeon whose posted staff hold none of its types (Synergy: fewer than two), so it no longer seats Rootkit over a
useful Lord just because he counters the party (`directors.ts` `typeAuraIdle`). The original six rank as before.

**Loot.** `src/v04/content/lootPools.json` names eight favourites per slot (weight ×3) for each new theme, chosen from
the existing catalogue for its fiction (Level B13: hi-vis vest, hard hat, whistle, rubber stamp; the Server Pits:
desk fan, oversight goggles, Wand of Oh No; the Executive Floor: power suit, cufflinks, letter opener, pension piggy).
The slot's other items follow at ×1, so a pool is 20 per slot like the original six's. A dungeon *stored* with a new
theme draws its own pool for hero drops, its supervisor's gear and chests at that frontier (`heroes.ts` `lootTheme`).
Every dungeon of an original theme, every pre-doc-57 save's dungeon (stored on the old cycle), divisions and callers
with no stored theme keep the pool they always had. A party's stats come from the old cycle's pool in every theme (the
same draw picks the stat item and the carried item), so difficulty does not move with the theme.

**Measured** (realistic simulator, 48 seeds × 32 h, frontier raids only; this change against the borrowed mechanics on
the same new loot): every dungeon D7–D23 within 4.6 points of the borrowed run and within 4.6 points of its neighbours'
mean (largest: D11). In paired raids with each Lord seated, Clampjaw +3, Hexwrit +4 and the rest within ±2.5 of no
Director against the simulated crews (which rarely hold the type auras' monsters); Hexwrit had been a wall on the
Crypt's borrowed aura (89% against 69% with nobody). The full tables are in the work log.
