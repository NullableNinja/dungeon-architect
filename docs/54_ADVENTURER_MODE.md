# 54 · Competitor Analysis: the adventurer's side of the dungeon

**Change:** `20261225-claude-adventurer-001` · **Base:** local `v1-int` at `882a6cb` (0.11.0) · **Author:** Claude (game designer-engineer sub-agent) · **Status:** proposal. No shipping code was changed. This is a new mode, so it is a material gameplay change and needs Tommy's approval. Every copy line is a functional draft for the narrative owner.

**Prototype:** [docs/proposals/adventurer-mode/index.html](proposals/adventurer-mode/index.html) (open the file; no build). **Balance model:** [tools/sim/proposals/siteVisit.ts](../tools/sim/proposals/siteVisit.ts), which runs the real battle engine. **Results:** [sim/study.json](proposals/adventurer-mode/sim/study.json).

**Tommy's ask (verbatim):** "you watch the adventurer walk through like 30 days, and it does the rolling just like it does in rogue legend for the things you gain, and you end up rolling for random treasures and enemies and elites … follow an adventurer as they go through the dungeon and watch their rolls, maybe even help tweak the character's build as you're going through the dungeon and ultimately the goal is to get as far as you can as the adventurer, it's basically telling the story from the adventurer's standpoint".

---

## 1. Summary

- **Name:** **Competitor Analysis**. That is the department name in HQ › Company. One run is a **Site Visit**, a day is a **business day** and the end screen is the **Field Report**.
  - Not "Mystery Shopper": *The Mystery Shoppers* is already one of the eight Nemesis party names (`nemesis.ts`).
- **The twist:** your company hires one of the heroes in your Case Files, a hero you have already beaten. You send them for 30 business days through a *rival* company's dungeon, "to see how the competition does it". You watch them walk it from the hero's side: the rooms, the rolls, the fights.
- **The loop:**
  1. Every morning the contractor rolls a d20, and the face decides the day: a fight, Lost Property (treasure), the Break Room, Procurement (a shop), a Mystery or an elite ambush.
  2. Elites stand on days 10 and 20, and the rival's Lord waits on day 30.
  3. Every promotion (level-up) deals 3 skill cards and you keep one. These are the game's own eight run skills and its run cards, and the build is yours to tweak.
  4. Past day 30 the visit goes into Overtime, which is endless.
  5. The goal is the furthest day. The Field Report pays gold, souls and, with a Travel Voucher, chests, an Exit Interview referral and intel on your Nemesis.
- **The numbers** come from the model on the real battle engine, 480 visits per row:
  - **A first visit with Auto-pick:** 97% pass the day-10 elite and 88% the day-20 elite. 26% beat the day-30 boss and 10% reach day 45.
  - **Length:** about 6.2 min at 1× and 2.5 min at 4×.
  - **Pay:** about 1.13 RE of gold (1 RE = the first-raid pot of your frontier dungeon; an average raid attempt pays 0.98 RE), which is 0.18 raid-pots a minute at 1× (a raid pays 0.20) and 0.46 at 4× (a raid pays 0.79). The mode is a fair side dish and never the best gold.
- **Build matters:** a contractor that takes only passive cards beats the boss **3%** of the time. One with a mixed build beats it **24–26%** of the time.
- **Effort:** about 15–20 engineering days in four phases (§9). The battle engine is reused unchanged.

---

## 2. Research: what the reference games do, and what I verified

Web search and fetch were available. Sources are store listings, reviews and fan guides; nothing was played hands-on. Facts marked **verified** were read on the cited page. Anything else is an inference, and it is labelled as one.

| Topic | Capybara Go! (Habby) | Rogue Legend (PocketHaven) | Others |
|---|---|---|---|
| **Run structure** | **Verified:** a chapter is **60 days** (theriagames beginner guide; m-s-y review). You tap "Next Day". In Chapter 1 the strong enemies stand on **day 25 and day 40**, and the boss on **day 60** (m-s-y). A loss sends you back to day 1. Tommy's screenshots show the track: battles on 9 and 10, a "?" on 12 and a boss skull further on. | **Verified:** a stage is **30 dice rolls, then a boss** (m-s-y Rogue Legend review). The tiles are battle, shop, slot or roulette mini-games, stat up and stat down, and a devil deal (max HP for a stronger skill). The local screenshots show a "Round 1/30" pill. | Soda Dungeon 2, **verified** (store listing): optional auto-combat, scripted behaviour, offline Battle Credits. Heroll, **verified** only as a dice-board roguelike with a village to rebuild, pets and gear. Card Guardians: run structure **not verified** (listing text only). |
| **Event odds and pacing** | **Verified:** chance encounters (a wheel, a skeleton) show their **% success** before you commit, and guides say they pay off "90% of the time". An Angel offers 2 abilities, or an ability and a heal. A Demon gives an ability for **max HP**. Fight-or-flee battles exist, and a guide says fight "80% of the time". The exact event odds are **not published**. | The tile mix is visible on the board. Exact odds are **not published**. Shop and start tiles stop the piece (**verified**). | — |
| **Build loop** | **Verified:** each level-up offers **1 of 3** skills. Skill refresh opens from Chapter 2. Elites drop Golden Chests with Mythic skills and bosses drop skill chests. Some common skills **evolve** from copies. Synergy families are basic-attack, rage and round-based skills, and combo or poison-lightning pairs. Only one "Immortal" (angel or demon) skill per run. | **Verified:** win a fight, level up, then pick **1 of 3**. Rarity labels (Common, Legendary) show on the cards. A review complains that a random pick late in a level "can screw your build". | Archero and Survivor.io (desk research in doc 17): evolutions at max level. |
| **Session length** | Not stated in minutes. Reviews say "a few spare minutes" (**verified** wording). | Not stated. "Short play for gaps in the day, such as on a train" (**verified**). | — |
| **Auto-play and watching** | Fights are **automatic** (**verified**). Advancing a day is a tap. A Play Store reviewer **asks for an auto button** (**verified**), so a full auto-advance is not standard there. | Fights are automatic and skills fire on their own (**verified**). **4× speed sits behind a paid VIP card** (30 days, 1,100 yen; **verified**). | Soda Dungeon: auto is the point, and offline credits pay for absence. |
| **Energy** | **Verified:** "every attempt costs 5 stamina". Gems buy more. | **Verified:** a run costs **5 stamina with a cap of 30** (6 runs in a row). Reviews complain about energy and paywalls. | — |
| **Meta progression** | **Verified:** a chapter win pays a large gold sum (the m-s-y screenshot shows 2,071 gold after 60 days). Gold buys talents (ATK first, then HP, then DEF; 240 gold a card early on), plus gear, pets and mounts. Idle rewards accrue later. | **Verified:** gold is **kept after a loss** and spent on stats before the retry. Losing to the boss opens the chest shop and talents. Gear comes from chests, then pets and mounts, then lobby patrols that earn while away. | Soda Dungeon 2: a reset keeps town buildings (**verified**, old guide). |

**What we take (mechanics only):**
- a day track with a few fixed beats you can see ahead;
- a visible-odds choice on mystery days;
- 1-of-3 level-ups with evolutions;
- elites and a boss as walls;
- a run that is short enough for a bus ride;
- meta progress that makes the next visit go further.

**What we refuse:**
- energy, paid speed and paid rerolls;
- "a loss sends you to day 1 and costs stamina";
- any reward that expires.

No names, art, text or look are copied. The scene, cards and HUD are our papercraft and use our own art.

**Sources** (retrieved 2026-12-25):
- [theriagames beginner guide](https://theriagames.com/capybara-go/guides/beginners)
- [theriagames skills guide](https://theriagames.com/capybara-go/guides/ultimate-guide-to-capybara-go-skills)
- [m-s-y Capybara Go review](https://m-s-y.com/en/app/review/capybara-go/)
- [m-s-y Rogue Legend review (Japanese)](https://m-s-y.com/app/review/rogue-legend/)
- [Pocket Gamer Capybara Go guide](https://www.pocketgamer.com/capybara-go/guide/)
- [Soda Dungeon 2 on the App Store](https://apps.apple.com/app/soda-dungeon-2/id1454882086)
- [Heroll on the App Store](https://apps.apple.com/us/app/heroll-roguelike-rpg/id6737821799)
- local notes in the session scratchpad (`redesign/roguelegend-site/NOTES.md`), and [doc 17](17_MOBILE_ROGUELITE_CASE_STUDIES.md) for the earlier desk research.

---

## 3. The run

### 3.1 Structure

| Days | What happens |
|---|---|
| **1** | Onboarding: a free pick of 1 of 3, and one Red Tape token. |
| 2–9, 11–19, 21–28 | The **morning roll** (d20, §3.2). |
| **10** | **Elite:** a Middle Manager (the next monster tier at ×2.4 HP and ×1.2 hit) with one aide. Pays XP, a pick and +0.12 RE. |
| **20** | **Elite:** a Head of Department, the same shape one tier up. With a voucher it also pays a Supply Crate. |
| **29** | **Break Room**, always: a 60% heal before the boss. |
| **30** | **Boss:** the rival's Lord, the theme Director's art (×6 HP, ×1.45 hit) with one aide. Pays +0.4 RE, a heal of 50%, a pick and, with a voucher, a Rare chest and an Exit Interview referral. |
| **31+** | **Overtime** (endless). The day table continues: elites on 40 and 50, a second Lord on 60 (+0.6 RE), and so on every 30 days. Foes grow ×1.052 a day all the way. The pay per day rises to 0.035 RE. |

- **Losing:** the contractor is sent home that day, and the Field Report pays everything earned up to then. Nothing is taken back: no stamina, no lost gold, no "back to day 1" penalty beyond the visit ending.
- **Chapters** are the six theme dungeons in order: Basement, Crypt, Vault, Sewer, Foundry, Tower.
  - Beating the day-30 Lord of chapter *k* opens chapter *k*+1, where foes are ×1.4 and one monster tier higher.
  - The best day per chapter is kept on the department's page ("Personal best: Crypt, day 47").

### 3.2 The morning roll (d20) and its odds

| Face | Day | Share | What happens |
|---|---|---|---|
| 1–8 | **Department encounter** | 40% | 1 foe on days 1–5, 1–2 on days 6–14, then 2–3. Foes come from the theme's tier, with a 25% chance of the next tier. |
| 9–11 | **Lost Property** | 15% | A chest: 55% a skill pick, 25% a 20% heal, 20% petty cash. |
| 12–13 | **Break Room** | 10% | Heal 35%. |
| 14–15 | **Procurement** | 10% | Spend petty cash: an espresso (heal 40%, 30 cash) or a training course (a pick, 45 cash). |
| 16–19 | **Mystery** | 20% | See §3.3. |
| 20 | **Elite ambush** | 5% | A roaming elite (×2.2 HP). Pays XP and a pick. |

- **Per 30 days:** 25 rolled days give about 10 encounters, 3.75 chests, 2.5 Break Rooms, 2.5 shops, 5 mysteries and 1.25 ambushes. With the fixed days that is **about 14 fights a visit**; the model measured 14.5.
- **Red Tape**, the main game's own token, bends a roll by one: 8 → 9 turns a fight into Lost Property. The contractor starts with 1 and gains 1 every 10 days.
  - The −1 / Keep / +1 buttons appear under the die and name the day you would get. Auto never spends it.
  - This is the "watch their rolls" moment: you see the number land and can lean on it.
- **Pacing guard:** the day before an elite or the boss is never an encounter (day 29 is fixed). A new contractor can always see the next elite or boss on the day track.

### 3.3 Mystery events

Every mystery shows its odds before you commit.

| Event | Share of mysteries | Choice |
|---|---|---|
| **The Suggestion Box** | 30% | Post a suggestion: 65% it gets read (a free pick), 35% it gets read aloud at the all-hands (−8% HP). Or walk past. |
| **The Wellness Coordinator** | 25% | Heal 40%, or a skill pick. |
| **The Non-compete Clause** (the devil deal) | 15% | Sign: a new active skill at **level 3** for **−12% max HP**, for the rest of the visit. Auto-pick declines; the balance model's player signs when it has a free active slot and over 50% HP. |
| **Rival contractors** (your Nemesis) | 15% | Your Nemesis party (`nemesisIdentity`) is auditing the same dungeon. Share notes (+20 XP) or race them (if you beat the day-30 Lord, they "lost the race", and their next intro line says so). |
| **The water-cooler rumour** | 15% | +10 XP and +20 petty cash, plus one line of gossip about the rival. |

---

## 4. Skills, synergies and build tweaking

### 4.1 Where the skills come from

Nothing new is needed in the battle engine:
- **8 active skills:** the game's own run skills (`SKILLS`, `content05.ts`). Each has levels 1–5, is **evolved at level 5** (Inferno, Storm Front, Glacier, Toxic Workplace, Extinction Event, Thousand Cuts, Mandatory Reading, Hazard Pay Stars), and fires on the engine's cadence (`every`).
- **17 passive cards:** taken from the game's 36 run cards (`cards.json`), with the same names and the same `BattleMods` fields.
- **8 class signatures:** one per hero class, offered only to that class.

Rules:
- At most **4 active skills**. Passives are unlimited, up to each card's copy cap.
- Rarity weights are common 70, rare 24 and epic 6, and actives are weighted ×1.4.
- **Two "Revise and resubmit" rerolls** per visit. There is no paid reroll, ever.

| # | Skill | Kind | Department | Effect (per copy or level) | Engine hook |
|---|---|---|---|---|---|
| 1 | Throwing Stars | active | Paperwork | 2+ hits at 35%; evolved, they Bleed | `fireSkill` |
| 2 | Paper Cut | active | Paperwork | 4 cuts at 15% with Bleed; evolved, 7 cuts | `fireSkill` |
| 3 | Arcane Memo | active | Paperwork | 100%, ignores 30% defence and all resistance; evolved, lowers the target's attack | `fireSkill` |
| 4 | Fireball | active | Facilities | 110% and Burn; evolved, splashes the rest | `fireSkill` |
| 5 | Ice Shard | active | Facilities | 80%, may Freeze; evolved, Glacier freezes all once | `fireSkill` |
| 6 | Meteor (rare) | active | Facilities | every 6th action, 120% to all; evolved, also Freezes | `fireSkill` |
| 7 | Poison Cloud | active | Compliance | poisons all; evolved, the poison stacks | `fireSkill` |
| 8 | Chain Lightning | active | Compliance | jumps 2+ times and Shocks; evolved, ignores armour | `fireSkill` |
| 9 | Mandatory Fun Day | passive (5) | — | +12% attack and magic | stats |
| 10 | Office Snack Stash | passive (5) | — | +15% max HP | stats |
| 11 | Ergonomic Workshop | passive (5) | — | +15% defence and resistance | stats |
| 12 | Espresso Policy | passive (3) | — | +10% speed | stats |
| 13 | Peer Review | passive (4) | — | +6 crit | stats |
| 14 | Flexible Hours | passive (4) | — | +5 dodge | stats |
| 15 | Constructive Feedback | passive (3) | — | +20 crit damage | stats |
| 16 | Free Pizza Friday | passive (3) | — | heal 10% after every fight | mode |
| 17 | Blood Donation | passive (3) | — | 8% lifesteal | `mods.lifesteal` |
| 18 | Office Thistles | passive (3) | — | 15% thorns | `mods.thorns` |
| 19 | Safety Briefing | passive (3) | — | a 15% shield at the start of a fight | `mods.shieldStart` |
| 20 | Team Building | passive (3) | — | 10% chance of a second swing | `mods.doubleStrike` |
| 21 | Hazard Pay | passive (2) | — | +25% petty cash | mode |
| 22 | Termination Notice (rare) | passive (1) | — | foes under 12% HP are let go | `mods.executeBelow` |
| 23 | Severance Package (rare) | passive (1) | — | once a visit, get back up at 40% | `mods.reviveCharges` |
| 24 | Cross-Departmental Training (rare) | passive (2) | — | +20% skill damage | `mods.skillPower` |
| 25 | Hostile Takeover (epic) | passive (1) | — | +30% attack, −10% max HP | stats |
| 26–33 | **Class signatures** (rare, 1 each) | passive | — | Knight *Shield Wall Policy* (+20% start shield, +15% DEF) · Paladin *Moral High Ground* (heal 12% after a fight, +15% RES) · Rogue *Creative Accounting* (+10 crit, +10% double strike) · Ranger *Remote Work* (+8 dodge, +12% ATK) · Barbarian *Rage Quit* (10% lifesteal, +10% ATK) · Mage *Reply All* (+25% skill damage) · Cleric *Duty of Care* (heal 15% after a fight, +10% HP) · Bard *Networking Event* (+20% petty cash, +15% ATK and MAG) | stats and mods |
| — | Non-compete Clause | pact | — | a Lv 3 active for −12% max HP (Mystery only) | stats |

### 4.2 Synergies

**Already in the battle engine** (`battle.ts`):
- **Shatter:** Ice Shard on a Burning foe consumes the Burn for +50% of the hit (Fireball with Ice Shard).
- **Conductive:** Chain Lightning jumps once more off a Poisoned or Frozen foe (Poison Cloud or Ice Shard with Chain Lightning).
- **Paper trail:** a skill crit doubles the foe's Bleed (Paper Cut or Throwing Stars with Peer Review and Constructive Feedback).
- **Office politics:** lifesteal with thorns: the contractor heals on the way in and hurts on the way out.

**Mode rule: departments.** Two active skills of one department give +10% skill damage, and three give +25% (`mods.skillPower`). The prototype shows the count beside the build row ("Facilities x2: +10% skills").

**Evolution:** the fifth copy of an active evolves it. The level-up card says "Lv 4 → 5 EVOLVES".

### 4.3 Build tweaking (how the player steers)

- **Pick 1 of 3** at every promotion, chest, elite, boss and Suggestion Box: about **18 picks a visit** (the model measured 17.75), so there is a choice every ~20 s at 1×.
- **Auto-pick** takes the highlighted card after **2.2 s**, and a gold bar counts down. Tap any card first to overrule it.
  - Auto aims for two actives levelled towards evolution, then sustain.
  - Auto-pick off waits for you.
- **Revise and resubmit** (2 a visit), **Red Tape** on a roll, the **Procurement** purchase and the **Mystery** risk.
- **Between visits:**
  - **Pick the contractor:** three applicants a day from your Case Files, each a class with a different solo kit.
  - **Seniority:** each contractor keeps it (§6.3).
  - **Pin one card** (from seniority 3): that card is in the first hand of every visit.

**Evidence that the build matters** (§8): passives-only beats the boss 3%, a random build 24%, Auto-pick 26%. Auto-pick reaches day 20 88% of the time against random's 76%. Auto is competent, not optimal. Two policies that a person beats easily (random, actives-first) land within 2 points of it, so a thinking player should do better. That is untested with people.

### 4.4 The contractor: the eight hero classes, solo

The contractor is built exactly like a **solo raiding hero at Dungeon 1**: `CLASSES` base stats × `heroBase` × `heroHpMult` × `sizeMult[1]` for HP and armour, and × √`sizeMult[1]` for hits. That is `heroes.ts`'s own formula. Each level adds 7%.

A hero class was designed for a party, so each gets a **solo contract rate** (HP, hit), tuned in the model:
- knight and paladin 1 / 1
- cleric 1.2 / 1.1
- rogue 0.95 / 1
- ranger 1.35 / 1.1
- barbarian 1.15 / 1
- mage 1.55 / 1.05
- bard 1.45 / 1.9

The bard's party special (`haste_party`, "a power ballad") has no one to speed up when alone, so on a Site Visit the bard uses the existing `weaken` special. This is a data choice on the `Combatant`, not an engine change.

---

## 5. Controls and the screen

The prototype is 390×844, in the [prototype](proposals/adventurer-mode/index.html), with screenshots in the session scratchpad.

- **The scene** takes about half the screen. The contractor walks right through the rival's rooms, which are our stage art with a hanging department sign each: Reception, Facilities, Mailroom, Accounts Payable, Break Room, Compliance, Records, Corner Office.
  - Rooms join at a paper door frame, and the world scrolls 270 px a day.
  - Foes walk in from the right. Fights play in the scene, with HP bars and numbers, floating damage, crits, skill names, the engine's fx sheets and the skill art flying.
- **The day track** (top): `DAY 7/30`, the last day, today, the next three and "…" to the next elite or boss.
  - Fixed days show their icon ahead. Rolled days show "?" until the die lands.
- **The stat strip:** level and XP bar, HP bar with numbers, ATK, DEF.
- **Field notes:** a lined-paper story box with the last four lines in hand lettering. It is `aria-live`.
- **The build row:** active and passive icons with level badges, and the department line.
- **The controls row:**
  - **Auto** (on: days advance by themselves and choices auto-take after a visible pause; off: you tap **Next day**);
  - **1× / 2× / 4×**, free, with no gate;
  - the big **Next day** button, which reads "Auto…" while Auto plays.
- **The menu:** reduced motion, the **10-day demo** (plays every beat unattended: a fight, Lost Property, a level-up, a Mystery, an elite with a golden chest, Procurement, the Break Room and the boss), and a new 30-day visit.
- **Rules followed:**
  - every target ≥ 44 px and every text ≥ 12 px (the prototype audits both at runtime: 0 failures);
  - no emoji;
  - reduced motion drops the tumble, walking bob, lunges, shakes, projectiles and flying numbers, leaving short fades;
  - keyboard: Space next day, 1–3 pick, A auto.
- **Leaving mid-visit** is free: every day is a save point (§9.3), and the visit resumes where it stopped.

---

## 6. Rewards back into the main game

### 6.1 The unit

Every gold reward is paid in **raid-equivalents (RE)**: 1 RE = `raidPot(frontier, 1)`, the first-raid pot of your deepest uncleared Headquarters dungeon. This keeps the mode the same size against the main game at any depth. It cannot run away (MARCUS-01, -15) and it never goes stale. At Dungeon 6, 1 RE = 1,443 gold.

### 6.2 The Field Report

| Reward | Every visit | With a Travel Voucher (§7) |
|---|---|---|
| Expense claim (gold) | 0.025 RE a day to day 30, 0.035 RE a day after; +0.12 RE an elite; +0.4 RE the first Lord, +0.6 RE each later one | — |
| Souls | 0.15 × the frontier's soul rate per foe (≈ one raid's souls a visit) | — |
| Contractor seniority | days survived (§6.3) | — |
| Supply Crate (Treasury) | — | reaching day 20 (beating the second elite) |
| Rare chest | — | beating the day-30 Lord (once a visit) |
| Exit Interview referral | — | beating the day-30 Lord: a free hire voucher (`recruitVouchers`, the existing cap of 3) |
| Intel on your Nemesis | — | reaching day 20: the Nemesis's next visit **loses its counter** (the trap it countered deals full damage again) |
| Case File stamp | the contractor's card gets a "Field Report" stamp and its best day | — |

**Measured** (first visit, Auto-pick): **1.13 RE** of gold in 6.18 min at 1× (0.18 RE/min) or 2.45 min at 4× (0.46 RE/min). At seniority 10: 1.79 RE (0.22 and 0.54 RE/min).

**A main-game raid at the frontier** (same unit): an average slot (raid 4) at the doc 44 frontier band (70% wins) pays 0.98 RE an attempt. That is 0.20 RE/min at the 5-minute design length and 0.79 RE/min at 4× (Priya measured ~75 s).

**The mode pays 90% of a raid's gold rate at 1× and 58% at 4×.** It is never the better gold, so it does not pull players out of the main loop. The Supply Crate (worth 1.6 RE, `treasury.ts`) is the voucher's main gold. Three vouchers a day add at most 3 crates and up to 3 Rare chests (40 gems each; expected 0.8–1.6 a day at a 26–53% boss rate).

**For Tommy:** the Rare chest is the most generous item here. A Supply Crate instead keeps gems where they are.

### 6.3 Meta progression (what makes the next visit go further)

- **Seniority** (per contractor, shown on their Case File): level *n* needs 15 × *n* cumulative days. It gives +3% to every stat a level, up to level 10 (+30%). That is about 9 visits to seniority 5 and about 33 to seniority 10.
  - From seniority 3, pin one card.
  - From seniority 6, a third Revise and resubmit.
- **Chapters** (§3.1): the next theme opens when its Lord falls.
- **Measured** (the same 480 visits a row):
  - seniority 0: 26% beat the boss;
  - seniority 5: 42%;
  - seniority 10: 53%, and 17% beat the day-60 Lord;
  - chapter 2 at seniority 10: 25%, which is the first visit again, so each chapter starts as a fair wall.
- **The main game does not make the contractor stronger.** No crew power, gear or gold flows in. This is deliberate: it keeps the mode's balance independent of the main economy and its exponential numbers, and it stops the mode from becoming a reason to grind raids.

---

## 7. Rollout, limits and ethics

### 7.1 Unlock

A new `FeatureId` `'site_visits'` (name "Competitor Analysis", `where: 'company'`) would be added to `FEATURE_UNLOCKS` in `src/v04/engine/unlocks.ts`, with the rule:

```ts
{ id: 'site_visits', name: 'Competitor Analysis', rule: { kind: 'wins', dungeon: 4, wins: 3 }, where: 'company',
  line: 'Head Office wants to know how the competition does it. Send a hero from your Case Files on a 30-day Site Visit.' }
```

- **Why the 3rd win in Dungeon 4:** raid 3 of D4 is the Nemesis's first visit (doc 50), so the memo can say "Return the favour".
- By estimate it lands at about **4.2 h** (D3 clears at 3.6 h and D4 at 5.7 h, doc 44), inside the longest dead zone of the game: D3 → D4, 124–141 min (doc 44 §3, MARCUS-10).
- Case Files (the contractor pool) has been open since the D2 clear. It uses the existing `wins` rule kind, so no new rule kind is needed.
- `usedBefore`: `!!c.siteVisit || !!c.siteVisits`.

### 7.2 Limits

**No energy.** Visits are unlimited and always free to start.

**Travel Vouchers** decide only the chests, the referral and the intel (§6.2):
- one arrives every 8 h and at most 3 are held;
- while the tray is full the clock stops, and the next arrives 8 h after you spend one;
- a voucher never expires;
- it is spent when a visit **ends**, and only if that visit earned a voucher reward;
- a visit sent home on day 8 keeps the voucher.

This is the Board Meeting pattern that doc 50 §2.3 already checked against Priya's rules.

### 7.3 Priya's five rules (docs/audits/2026-12-24-priya-retention.md §6)

| Rule | How the mode meets it |
|---|---|
| 1. Nothing expires that you've earned | Vouchers, a visit in progress, chests and seniority never expire. |
| 2. Nothing is lost for being away | A visit in progress waits on its day. The voucher clock stops when the tray is full. Supervisors earn as usual while you visit. |
| 3. Every timer waits for you | The only timer is the voucher clock, and it waits. |
| 4. No reward is gated on other people | All solo. The Nemesis is the game's own NPC party. |
| 5. The game tells you when it's a good time to stop | The Field Report is a hard stop: the next visit is never auto-started, and the report says "Good place to stop: the next voucher arrives in 6 h". |

Also:
- speed is never sold or gated (Rogue Legend's 4× is a paid VIP card);
- rerolls are never sold;
- Auto never signs the Non-compete Clause or spends Red Tape;
- losing costs nothing.

### 7.4 Our dungeons and the Nemesis

- **Our dungeons:**
  - the chapters are our six themes in order;
  - the rooms are our stage art, the foes are our 32 monster types by tier, and the bosses are the six theme Lords' art, playing the rival's Lords;
  - phase 4 (optional) adds **Benchmarking**: the rival has copied your deepest floor plan, so your own tile mix tilts the day table (more traps in your layout means more Facilities hazards).
- **The Nemesis:**
  - they appear as **Rival contractors** on a mystery day (share notes or race them);
  - from chapter 2 the day-20 elite is **your Nemesis**, auditing the same dungeon: three heroes from `nemesisIdentity`, built by `generateRaidParty` with their cast, fighting your contractor;
  - reaching day 20 files **Intel**, which strips their counter at the next main-game visit. That is the one rule touch on doc 50, and it needs Tommy's approval.

---

## 8. Simulation: days reached and reward value

**Model:** [tools/sim/proposals/siteVisit.ts](../tools/sim/proposals/siteVisit.ts).
- It calls the **real** `simulateBattle` with the real `CLASSES`, `MONSTERS` (× `crewStatMult`), `SKILLS` (levels and evolutions), `CLASS_RESIST` and `createRng`.
- The day table, levelling, picks, chests, shop and mysteries are the proposal (§3–4).
- Each row is 8 classes × 60 seeds = 480 visits.

**Run:**

```sh
SITE_VISIT=1 SITE_VISIT_POLICIES=1 SITE_VISIT_SEEDS=60 SITE_VISIT_OUT=docs/proposals/adventurer-mode/sim \
  npx vitest run --config tools/sim/vitest.config.ts tools/sim/proposals/siteVisit.sim.ts
```

The run takes about 16 s, and two runs produce byte-identical JSON. The always-on test checks that one visit replays byte for byte from its seed.

**Where visits end:**

| Policy (chapter 1) | p10 | median | p90 | Pass day 10 | Pass day 20 | **Beat the day-30 boss** | Reach day 45 | Beat the day-60 Lord |
|---|---|---|---|---|---|---|---|---|
| Auto-pick, seniority 0 (a first visit) | 19 | 30 | 46 | 97.1% | 87.7% | **25.6%** | 10.2% | 1.0% |
| Random picks | 17 | 30 | 44 | 94.4% | 75.6% | 23.5% | 8.8% | 1.9% |
| Actives first | 18 | 30 | 43 | 96.9% | 81.0% | 25.2% | 7.9% | 3.1% |
| Passives only | 10 | 21 | 30 | 83.3% | 50.6% | **3.1%** | 0.8% | 0 |
| Auto-pick, seniority 5 | 26 | 30 | 56 | 99.0% | 96.0% | 41.9% | 25.8% | 5.2% |
| Auto-pick, seniority 10 | 30 | 39 | 60 | 99.0% | 99.0% | 52.7% | 42.3% | 17.3% |
| Auto-pick, seniority 10, chapter 2 | 19 | 30 | 46 | 98.8% | 84.6% | 25.0% | 10.2% | 3.5% |

"Median 30" means half the visits end at the Lord. The day reached is the day the contractor is sent home.

**Distribution, a first visit** (share of visits that end in each band):

| Band | Days 1–9 | Day 10 (elite) | 11–19 | Day 20 (elite) | 21–29 | **Day 30 (the Lord)** | 31–59 | Day 60 |
|---|---|---|---|---|---|---|---|---|
| Auto-pick | 0.2% | 2.7% | 7.3% | 2.1% | 21.3% | **40.8%** | 23.3% | 2.3% |

The Lord is the wall, which is what Tommy's references do. About one visit in four gets past him, and seniority doubles that.

**By class** (first visit, beat the boss):

| Knight | Paladin | Cleric | Rogue | Ranger | Barbarian | Mage | Bard |
|---|---|---|---|---|---|---|---|
| 28% | 32% | 23% | 35% | 28% | 18% | 18% | 22% |

The spread is 18–35%; with no solo contract rates it was 0–40% (§4.4). At seniority 10 the tanks lag: knight 33% and paladin 43%, against 57–72% for the others. They have sustain but not the damage to keep up with Overtime's growth. That needs a later pass.

**Per visit:**

| | Level reached | Fights | Picks | Gold (RE) | Minutes at 1× / 4× | RE a minute at 1× / 4× |
|---|---|---|---|---|---|---|
| First visit | 7.8 | 14.5 | 17.8 | 1.13 | 6.2 / 2.5 | 0.18 / 0.46 |
| Seniority 10 | 10.3 | 19.9 | 24.6 | 1.79 | 8.2 / 3.3 | 0.22 / 0.54 |
| **A main-game raid** | — | — | — | 0.98 an attempt | 5 / 1.25 | **0.20 / 0.79** |

**Timing model:** 3.4 s to walk and roll a day at 1× (1.1 s at 4×), 1.2 s plus 0.42 s per battle action (÷4 at 4×), 3.5 s per pick (2.5 s at 4×, because picks don't speed up), and 2–3 s per non-fight event.

**Limits of the model:**
- Bots are not people. The fun, a person's pick quality and whether 6 minutes feels right are for Tommy's playtest.
- The prototype's battle is a stand-in (§9.1). These numbers come from the real engine.
- Souls, chests and intel are not in the RE figure.
- The main-raid side uses design times and the doc 44 win band, not a fresh measurement.

---

## 9. Engineering plan

### 9.1 What is reused

| Piece | Reuse |
|---|---|
| **Battle** (`battle.ts` `simulateBattle`) | **100%, unchanged.** The contractor is the `crew` side (one `Combatant`) and the rival's monsters are the `enemy` side. `BattleMods` already carries every effect the skills need: `lifesteal`, `thorns`, `doubleStrike`, `shieldStart`, `executeBelow`, `reviveCharges`, `skills` with levels and evolution, and `skillPower`. Monster specials (heal, poison, charm, raise, counter…) work on the enemy side as they are. Not used: `director`, `stance`, `incidents` and `suddenDeath` (a fight still ends by the 120-action cap). |
| Battle **text** | The event *kinds*, amounts and actors are reused. The strings are written from the crew's side ("An adventurer barges in!", "Shift saved!"), so the mode needs its own narration table keyed on the event kind. That is UI only. |
| Heroes, monsters, skills, cards | `CLASSES`, `CLASS_RESIST`, `MONSTERS` (all 32 by tier), `SKILLS` and their text, `cards.json` (17 of 36), `pickAppearance`, `CONTENT.adventurers` (names and titles). |
| Case Files, Exit Interview, Nemesis, Treasury, rollout | The contractor pool, the `recruitVouchers` cap, `nemesisIdentity` and its state, `CHESTS`, `FEATURE_UNLOCKS` and its `wins` rule. |
| Art | `stages/`, `characters/` (2-frame sheets), `monsters/`, `directors/`, `effects/`, `fx/`, `ui/`, `theme/`. **No new art is needed for an MVP.** Walking is a puppet bob, as in the prototype. Wanted later (a doc 48 candidate): a walk frame per class, a room-door divider, and day-track icons drawn as a set. |
| RNG and saves | `createRng(seed, stream)`, the optional-field and repair pattern of `nemesis` and `boardMeeting`. |

### 9.2 New modules

| File | What | Size |
|---|---|---|
| `src/v04/engine/siteVisit.ts` | `startVisit(c, applicant)`, `rollDay(c, nudge)`, `resolveDay(c)`, `chooseOffer(c, i)`, `reroll(c)`, `chooseEvent(c, i)`, `fileReport(c)`. Pure functions on `CompanyState`, like `raid.ts`. Contractor combatant and foe builders. | ~600 lines |
| `src/v04/engine/siteVisitData.ts` | `VISIT` tuning, the d20 table, mystery events, skill cards (a view over `SKILLS` and `cards.json`), solo contract rates, rewards. | ~250 |
| `src/v04/engine/siteVisitText.ts` | Notes, event, mystery and report copy, and the battle narration by event kind. | ~200 |
| `src/v04/ui/siteVisit/` | `SiteVisitScreen` (scene, day track, HUD, notes, build row, controls), `SideScrollBattle` (plays a `BattleResult` event list in the scene), `SkillPickSheet`, `ChestSheet`, `ShopSheet`, `MysterySheet`, `FieldReport`, `ApplicantsSheet`, `siteVisit.css`. | ~1,400 |
| `tests/v1-site-visit*.test.ts(x)` | Engine: determinism, the day table and odds, rewards, the voucher clock, the unlock, save repair. UI: jsdom, 44 px and 12 px, reduced motion. | ~500 |
| `tools/sim/proposals/siteVisit.ts` | Becomes `tools/sim/siteVisit.ts` with guards (first-visit boss 20–35%, class spread ≤ 20 points, RE/min ≤ the raid's). | exists |

### 9.3 Determinism and saves

- **Streams:**
  - each day draws from `createRng(visit.seed, 'sv-day:' + day)`;
  - offers from `'sv-offer:' + day + ':' + n` (n counts rerolls);
  - the battle seed is `` `${visit.seed}:d${day}` ``.
  - A day's outcome therefore depends only on the seed, the day and the choices so far, never on animation timing or speed.
  - The visit seed is `createRng(c.seed, 'sv-visit:' + visitsStarted)`, so applicants and visits never shift any main-game stream.
- **Replay:** a golden test stores (seed, choices) and expects the same Field Report byte for byte. The model already checks this for one visit.
- **Save:** both fields are optional, with a repair on load like `repairNemesis`. Absent means never visited. The in-progress state is under 2 KB. Golden saves round-trip.
  - `siteVisit?: SiteVisitState` holds the visit in progress: seed, contractor (Case File id, class, name, look), chapter, day, hp, level, xp, owned, rerolls, redTape, cash, kinds and the pending offer or choice.
  - `siteVisits?: { vouchers, voucherAt, best: Record<chapter, day>, seniority: Record<caseId, days>, pinned?, reports }` holds the department.
- **One screen at a time:** a visit and a raid never run at once. The main game's idle and offline rules see a visiting player as active (`lastActive`). Leaving a visit mid-day rewinds to that day's morning, so a fight can't be re-rolled by quitting: the stream is fixed.

### 9.4 Phases and effort

| Phase | Scope | Effort |
|---|---|---|
| **P1 engine** | `siteVisit*.ts`, combatant builders, rewards, unlock, save fields, engine tests, model to guards | 4–5 days |
| **P2 UI MVP** | screen, day track, d20 and Red Tape, side-scroll battle player, pick, chest, shop and mystery sheets, report, Auto and speed, reduced motion | 6–8 days |
| **P3 tie-ins** | applicants from Case Files, seniority, chapters, Travel Vouchers, the Nemesis mystery, the day-20 elite and Intel, Exit Interview | 3–4 days |
| **P4 polish** | narration pass (narrative owner), sound (the roll rattle, `win`/`lose` stingers), walk frames if commissioned, Benchmarking (optional) | 2–3 days |
| QA (Codex, if assigned) | replay and economy simulators, contract review, phone smoke | 2 days |

**Total: about 15–20 engineering days** plus QA. P1 and P2 together make a playable vertical slice for Tommy's playtest.

---

## 10. Decisions for Tommy

1. **The mode itself**, its name (Competitor Analysis / Site Visit) and the twist (a Case Files hero audits a rival).
2. **The numbers:** 30 days, elites on 10 and 20, the Lord on 30, Overtime after; the d20 table (§3.2); first-visit boss rate about 25%.
3. **Rewards:** gold at about 90% (1×) and 58% (4×) of a raid's rate; Travel Vouchers (1 every 8 h, hold 3); a **Rare chest or a Supply Crate** for the Lord.
4. **The unlock:** the 3rd win in Dungeon 4.
5. **The Nemesis touch:** Intel removes the Nemesis's counter for one visit (a doc 50 rule change).
6. **Narrative:** the rival company's name ("Brimstone Solutions" in the prototype is a placeholder), the Lords as the rival's Lords, and the copy are all for the narrative owner.


## 11. Tommy's decision (2026-12-25)

Tommy, on the prototype: "BEAUTIFUL! This is EXACTLY what I'm looking for ... yes! I want this! Please do some research
and develop it as grandly as possible. I want this to be a full thing for us."

Lead calls on §10 under Tommy's delegation:
- The mode is approved, named **Competitor Analysis** (a run is a **Site Visit**, the end screen the **Field Report**).
- The d20 table as designed (fight 40%, treasure 15%, Break Room 10%, shop 10%, mystery 20%, elite ambush 5%).
- Beating the day-30 Lord pays a **Supply Crate** (gems stay scarce).
- Unlock at the 3rd win in D4; field intel can remove the Nemesis's counter for its next visit (amends doc 50).
- Scope: grow it into a full mode (doc 54 v2, the grand design), built in phases; the core loop above ships first.

## 12. v2: the grand design (2026-12-25)

The v2 design is in [doc 58](58_COMPETITOR_ANALYSIS_V2.md), with a vertical-slice prototype at
[docs/proposals/adventurer-mode-v2/](proposals/adventurer-mode-v2/index.html) and the campaign model at
[tools/sim/proposals/siteVisitV2.ts](../tools/sim/proposals/siteVisitV2.ts). It extends the core above and replaces none of it:
eight rival firms as chapters, a Field Agent roster with a paper doll, 77 cards with Mergers, 91 events, elites with traits
and CEOs in phases, the Intelligence Division, Overtime milestones, Market Research briefs and the UX pass. **Every rule of
this doc that v2 changes is listed in doc 58 §1.2 (C1–C11)**; the rest of §1–§11 stands. Status: proposal for Tommy.
