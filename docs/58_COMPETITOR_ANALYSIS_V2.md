# 58 · Competitor Analysis v2: the grand design

**Change:** `20261225-claude-adventurer-v2-001` · **Base:** `claude/focused-ptolemy-0g8hln` at `db38f4c` · **Author:** Claude (principal game designer sub-agent) · **Status:** proposal for Tommy and the lead. No shipping code was changed. Every name and line here is a functional **draft** for the narrative owner ([doc 10](10_NARRATIVE_AND_SCRIPT.md), [doc 55](55_COPY_PASS.md)).

**Builds on:** [doc 54](54_ADVENTURER_MODE.md) (v1, approved in §11). A core-loop team is building v1 now: the 30-day run, the d20 day table, 1-of-3 cards, the battle engine, rewards and Travel Vouchers. **v2 extends that core and replaces none of it.**
- Every change to a v1 rule is marked **[V1 CHANGE]** where it appears.
- All of them are listed together in §1.2.

**Bound by:** [doc 51](51_CREATIVE_DIRECTION.md) (the charter), Priya's ethics rules ([audit §6](audits/2026-12-24-priya-retention.md)), [doc 50](50_RIVALS_AND_BOARD_MEETINGS.md) (the Nemesis, Board Meetings), [doc 53](53_BOARD_REDESIGN.md) (the boards), [doc 56](56_BATTLE_SCENES.md) (battle scenes) and [doc 57](57_NEW_DUNGEONS.md) (seven new dungeons; §3.1). Doc 57 and Tommy's character pick (P-B Mascot, `20261225-claude-character-pick-001`) landed on the branch while this was written; both are reflected here.

**Evidence:**
- **Prototype:** [docs/proposals/adventurer-mode-v2/index.html](proposals/adventurer-mode-v2/index.html). Open the file; there is no build step. The v1 folder is untouched.
- **Balance model:** [tools/sim/proposals/siteVisitV2.ts](../tools/sim/proposals/siteVisitV2.ts), which wraps the v1 model on the real battle engine.
- **Results:** [sim/study.json](proposals/adventurer-mode-v2/sim/study.json).

Tommy, on the v1 prototype: *"BEAUTIFUL! This is EXACTLY what I'm looking for ... Please do some research and develop it as grandly as possible. I want this to be a full thing for us."*

Contents:
1. Summary, and the v1 changes in one list
2. Research
3. Rival companies and the campaign
4. The day, richer
5. The Field Agent roster
6. The build system: 77 cards
7. The event library: 91 events
8. Elites and CEOs
9. Meta progression: the Intelligence Division
10. Rewards and pay rules
11. Overtime and the personal-best board
12. Market Research briefs
13. UX
14. The balance plan and the simulator
15. The art list for ChatGPT
16. The engineering plan
17. Ethics and the charter review
18. Decisions for Tommy

---

## 1. Summary

**What v2 adds to the approved Site Visit:**

- **A campaign of eight rival firms on a Competitor Map** (§3). Each firm has:
  - its own two premises (biomes), drawn from our 15 dungeons;
  - a CEO who waits on day 30, plus two elites;
  - a personality and five signature events.
- The campaign climbs from **Brimstone Solutions** in the basement to **Infernal Holdings**, the parent group, on the Executive Floor.
- **The story is told from the agent's side:** a field diary, a leaked memo at mid-visit, the CEO's last words and a running espionage thread.
- **Field Agents** (§5) are the heroes from your Case Files and Exit Interviews, kept on a roster. Each agent has:
  - a class and a personal perk from their personality;
  - Seniority, which v1 already has;
  - Training Records (permanent upgrades);
  - a four-slot **Field Kit paper doll**, plus a **Chaperone** from your own crew in a fake moustache;
  - a page in the **Agent Album**.
- **The build** (§6) grows to **77 cards**:
  - 12 actives, 37 passives, 16 class signatures, 4 pacts and 8 **Mergers** (an evolved active plus its catalyst passive);
  - six policy sets, rerolls, **Shred** (banish), pins and a visible Epic pity meter.
- **91 day events** (§7): 40 general, 40 rival signatures, 6 rare and 5 **secret rooms**. A secret room opens on a **Bullseye**, when the d20 shows the day's own number.
- **22 elites with traits and 8 CEOs** (§8). Each CEO fights in two or three phases, built from chained fights on the unchanged engine, with a boardroom rule.
- **The Intelligence Division** (§9), the between-visit upgrade tree:
  - 24 nodes in four branches;
  - bought with **Intel**, never gold;
  - capped at +15% stats.
  - One branch acts at HQ: board-shape blueprints for Renovate, trophies, information and Nemesis intel. None of it is gold.
- **Endless Overtime** (§11): milestone stamps every 10 days, and a **local-only** personal-best board (the Hall of Records). Optional **Contract Terms** raise the difficulty for more Intel.
- **Daily and weekly Market Research briefs** (§12). They are optional, wait in a tray that stops filling when full, and never expire.
- **UX** (§13): Watch mode, Auto-pick presets, free 1×/2×/4×, **skip to the next choice**, the Field Report timeline and best moment, and a 1080×1350 share card.

**The numbers** (§14; 480 visits a row on the real battle engine):
- **The campaign curve is flat by design.** A player arriving with the meta expected for that chapter beats the CEO **18–29%** of the time on a first try in **every one** of the eight chapters (v1's first visit: 26%).
- **The full meta** beats the first CEO 65% of the time, and the final CEO only **30%**.
- **Gold never beats a raid.** With the v2 cap the mode pays **0.11–0.16 RE a minute at 1×** and **0.26–0.39 at 4×**, against a raid's **0.20 and 0.79**.
  - Without the cap, v1's seniority-10 player already paid 0.22 at 1×, above a raid. That is why the cap exists.
- **The whole tree takes about 41 visits** (~58 Intel a visit), roughly 4 hours of visits at 1×.

**Effort:** about **35–45 engineering days** after the v1 core loop, in seven phases (§16), plus QA. The battle engine needs only three small, optional additions, all in phase P7.

### 1.2 Every v1 rule that v2 changes

| # | v1 rule (doc 54) | v2 | Why | Where |
|---|---|---|---|---|
| C1 | Chapters are the six theme dungeons in order; ×1.4 foes and +1 monster tier per chapter | **Eight rival firms** in a fixed order; ×1.08 foes per chapter, +1 tier every 4 chapters | Eight chapters at ×1.4 would make chapter 8 ×10.5; the meta could never keep up. The sim tunes the new step so every chapter starts as a fair wall (§14) | §3.3 |
| C2 | Gold: 0.025 RE a day (0.035 in Overtime), +0.12 an elite, +0.4 / +0.6 a Lord, uncapped | **The expense claim is capped at 1.25 RE a visit.** Overtime days past the cap pay Intel | Uncapped, v1's seniority-10 visit already paid 0.22 RE/min at 1× against a raid's 0.20 | §10.2 |
| C3 | The Mystery band (20%) is five events | The band deals from a **pool**: the rival's signatures 40%, the general pool 57%, rare 3% with pity. The d20 table itself is unchanged | Variety (Tommy: diversity); Slay the Spire's once-per-run pools | §4.2 |
| C4 | The day-30 boss is "the rival's Lord" (a theme Director's art) | The day-30 boss is **the rival's CEO**, fought in phases | Each rival needs a face; our Lords sit on our own Board | §8.3 |
| C5 | From chapter 2 the day-20 elite is your Nemesis | The day-20 elite is the rival's own. **The Nemesis takes day 20 once a chapter**, on the first visit after it has visited you in the main game | Each rival keeps its elites, and the Nemesis still turns up | §8.4 |
| C6 | 2 Revise and resubmit a visit (+1 at seniority 6); no banish | Plus **1 Shred** (banish) a visit. The Intelligence Division, sets and events add more | Control over the build (charter B6) | §6.5 |
| C7 | The contractor is a fresh applicant from Case Files | Applicants are **recruited onto a roster**. The v1 applicant offer stays as the recruit screen | A collection and a reason to return to an agent | §5.1 |
| C8 | Meta: seniority only; "the main game does not make the contractor stronger" | Adds the Intelligence Division (+15% stats at most), Field Kit (+15% at most) and Training Records. **The main game still makes no agent stronger** | A between-run loop, as in Capybara Go!, Archero and Rogue Legend | §9 |
| C9 | Field notes in hand lettering (Patrick Hand) | Field notes in **Nunito**. Hand lettering only for titles and numbers | Charter T4 (a Must) | §13 |
| C10 | Auto: on or off, plus a 1/2/4 segment row | **One mode chip** with a pop-over (Auto, Watch, speed, Auto-pick preset) and a skip-to-choice button | Charter M5 | §13 |
| C11 | Days 2–28 except 10, 20 are rolled | **Day 15 is fixed: Lost Property** ("the leaked memo"), one rolled day fewer | A guaranteed midpoint treasure and story beat (Slay the Spire) | §3.2 |

The rest of v1 holds as approved:
- the d20 table (40/15/10/10/20/5);
- elites on days 10 and 20, the boss on 30, Overtime after;
- Red Tape;
- the RE unit;
- Travel Vouchers (1 every 8 h, hold 3) and what they pay, including the Supply Crate for the day-30 win;
- the unlock at the 3rd win in D4;
- the Nemesis intel rule;
- no energy;
- losing costs nothing.

---

## 2. Research: what the reference games do

Web search and fetch were used, retrieved 2026-12-25. Nothing was played hands-on.
- **Verified** means read on the cited page.
- **Reported** means a guide or review says it, and I did not confirm it elsewhere.
- **Not found** means I looked and could not find it.
- v1's research (doc 54 §2) still stands; this section adds to it.

### 2.1 By game

| Game | Structure and pacing | Events | Build | Meta and collection | Praised / hated |
|---|---|---|---|---|---|
| **Capybara Go!** (Habby) | **Verified (doc 54):** 60-day chapters; strong foes on days 25 and 40, the boss on 60; 5 stamina a try. **Reported** (theriagames, via search summaries; the pages were not fetched): a daily **Tower Challenge**, 10 floors rising to a floor-10 boss, run on vouchers made every 6 min and holding 10; an **Arena** (PvP) open 00:00–16:00 UTC with six ranks | **Verified:** a Forest Sprite trades HP or attack for a skill choice; a Demon Pact pays max HP for a Legendary; a "Dark Knight" gives class-change Mythics (theriagames skills guide). Odds shown before a gamble (doc 54) | **Verified:** 1 of 3 on level-up. Rarities Common → Legendary → Mythic → Immortal. **Some Commons evolve from copies** and **some Legendaries form by combining Commons**. Only one Immortal (angel or demon) a run. Elites drop a Golden Chest of 3 Mythics. Synergy families: basic attack, combo, counter, lifesteal, crit, rage, freeze, poison + lightning | **Verified (pets):** eggs, 7 rarities; a pet levels with food plus copies; **every 5 levels an upgrade adds 3–5% hero stats even when the pet is not deployed**; 1 deployment slot, more at summon levels 4 and 9; rerolling pet passives costs Spirit Stones. **Reported:** mounts and artifacts as further gear | **Reported:** praised for being easy to play with lots to do; criticised for heavy monetisation and a big edge for payers in competitive modes (m-s-y, an aggregator). I could not verify the energy complaints for this game |
| **Rogue Legend** (PocketHaven) | **Verified (doc 54):** a stage is 30 dice rolls, then a boss; 5 stamina, cap 30 | **Verified (doc 54):** board tiles for battle, shop, slot, roulette, stat up and down, and a devil deal | **Verified (doc 54):** 1 of 3 after a fight, rarity labels | **Reported (store listing, via search):** lobby gear, mounts, talents, pets that fight beside you. The owner's screenshots: an icon-first pets grid with an **owned-pets bonus bar**, and a gear **paper doll** with six slots and one power number | **Reported:** "pay to win: yes" (game-solver); an App Store user wants **no energy**. 4× speed sits behind a paid VIP card (doc 54) |
| **Archero / Archero 2** (Habby) | **Reported:** chapters of waves with an angel between them. Archero 2: 1 of 3 on level-up; set spawns (Valkyrie, a free skill; Angel, a small stat or heal) | **Reported:** the **devil** pays max HP (20% in the original) for strong skills; the **angel** offers two good choices; Archero 2 offers a roulette or a devil after a boss | **Reported:** hero abilities evolve; gear sets | **Reported:** coin talents raise stats for good, which lets players push past walls | **Reported:** a tight core loop, simple controls, fresh runs. **Hated:** energy (the most common complaint), uneven difficulty spikes, losses to bad luck with weak upgrades. One reviewer asks for more chapters with a gentler curve |
| **Slay the Spire** (MegaCrit) | **Verified:** acts end in a boss; the whole act map is visible from the start, with branches; a Treasure Room is **guaranteed at the halfway point** of Acts 1–3; there is **always a Rest Site before the boss**. Easy-pool fights first (3 in Act 1, 2 later) | **Verified:** "?" rooms are mostly events, with lower odds of a fight, shop or chest, and **"any time a specific encounter is not seen, its spawn chance increases"** (anti-streak pity). Act events appear once per act; shrines once per act; one-time events once per run. Events carry **eligibility conditions** (35 gold, HP ≤ 50%, owns a curse) | **Verified:** an elite never appears twice in a row and always pays a relic; a Rest Site is heal 30% **or** upgrade a card | Ascension ramps (reported). **Reported:** an analysis argues the map biases against feel-bad streaks without lying to the player | Praised as risk and reward at every scale (medium analysis, reported) |
| **Loop Hero** (Four Quarters) | **Reported (reviews agree):** the hero walks a loop by himself; you place cards that become tiles | **Reported:** **tile combinations transform**, for example 10 rocks and mountains make a goblin camp (Niche Gamer); reviewers love working out vague interactions | Cards placed from a 7–12 card deck (reported) | **Reported:** resources build a camp between runs. **Retreat at camp keeps 100%, elsewhere 60%, death 30%** (several guides agree; Wikipedia's summary gives 40% fewer away from camp; one guide words the 100% condition differently) | **Reported:** praised for the feeling of constant upgrading; not for those wanting a traditional roguelite |
| **Soda Dungeon 2** (Armor Games) | **Reported (Steam, MobileSyrup):** a tavern recruits the party; the dungeon goes deep, with bosses; a Wizard lets you skip earlier levels | — | — | **Verified (doc 54, store listing):** auto mode, Battle Credits pay for absence. **Reported:** a whole **town to upgrade**; upgrading the tavern brings better adventurers | **Reported:** Steam "Very Positive"; a reviewer says the ads are not intrusive |
| **Legend of Mushroom** (Joy Nice) | Idle waves | — | Classes with MMO-style skills | **Reported:** pets ("Pals"), mounts with their own skills and relics; **owning more pets and skills adds HP, ATK and DEF** to base stats; gacha draws | No independent review found |
| **Card Guardians** | **Reported (store listing, via search):** choose a hero, build a battle deck, kingdoms each ending in a boss | Not found | Cards added to the deck as you advance | Not found | **Reported (gamebrain):** grind, frequent ads, bugs, thin deck customisation, card-draw luck |

### 2.2 Patterns we take, in our voice

| Pattern (the reference) | Ours | § |
|---|---|---|
| A chapter map with a face per chapter (Capybara Go!, Card Guardians kingdoms) | The **Competitor Map**: eight rival firms, a dossier each, three dossier stars | 3 |
| Rare skills formed by combining Commons (Capybara Go!); tiles that transform (Loop Hero) | **Mergers and Acquisitions**: an evolved active plus its catalyst becomes a new card | 6.3 |
| One-off pools, eligibility and anti-streak pity (Slay the Spire) | The event pool: once per visit, conditions, visible pity | 4.2, 7.1 |
| A guaranteed midpoint treasure and a rest before the boss (Slay the Spire) | Day 15 is always Lost Property; day 29 stays the Break Room (v1) | 4.1 |
| An HP-for-power deal (Archero's devil, Capybara Go!'s Demon Pact) | **Pacts**, with odds shown. Auto never signs one (v1 rule) | 6.4 |
| Passive collection bonuses that apply even when not deployed (Capybara Go! pets, Legend of Mushroom) | The **Agent Album** bonus, **capped at +5%** | 5.6 |
| A gear paper doll with one power number (Rogue Legend) | The **Field Kit** paper doll on the agent's file | 5.4 |
| Pets that fight beside you (Rogue Legend, Capybara Go!) | The **Chaperone**: one of your own crew, in disguise, with a mode-defined skill | 5.5 |
| Talents that push past a wall (Archero) | The **Intelligence Division** | 9 |
| A daily climb with a boss (Capybara Go!'s Tower Challenge) | **Market Research** daily and weekly briefs, but no vouchers and no reset | 12 |
| Ascension (Slay the Spire) | **Contract Terms**: optional difficulty clauses for more Intel | 11.3 |
| Keeping your takings when you choose to leave (Loop Hero's retreat) | Leaving mid-visit keeps everything earned so far, at no penalty (v1; no 60% / 30% rule) | 10 |

### 2.3 What we refuse

These were praised or common in the references, and all are refused:
- **energy and stamina**, and vouchers that cap daily tries (Capybara Go!'s Tower Challenge);
- **PvP arenas and ranked ladders**;
- gacha pulls for agents or pets;
- **paid speed**, paid rerolls and paid revives;
- rewards that are time-limited;
- **"pay to win" edges in any mode**;
- **a loss that takes resources** (Loop Hero's 30% on death).

The reviews say what they hate: energy, monetisation, difficulty walls, bad-luck losses. Our answers:
- no energy and nothing for sale;
- a flat campaign curve (§14);
- visible pity on rare cards and events;
- the Auto-pick presets, so the build never feels random.

### 2.4 Sources

- **Capybara Go!:** [theriagames skills guide](https://theriagames.com/capybara-go/guides/ultimate-guide-to-capybara-go-skills), [theriagames pets](https://theriagames.com/capybara-go/guides/pet), [theriagames Tower Challenge](https://theriagames.com/capybara-go/guides/tower-challenge), [theriagames Arena](https://theriagames.com/capybara-go/guides/arena), [theriagames equipment](https://theriagames.com/capybara-go/guides/equipment), [m-s-y review](https://m-s-y.com/en/app/review/capybara-go/).
- **Slay the Spire:** [map locations](https://slaythespire.wiki.gg/wiki/Map_Location), [events](https://slaythespire.wiki.gg/wiki/Event), [design analysis (medium)](https://medium.com/@xuejunwang/slay-the-spire-a-great-combination-of-randomness-and-strategy-3a4134fb502a).
- **Archero:** [Android Authority](https://www.androidauthority.com/archero-guide-heroes-abilities-1086651), [LevelWinner](https://www.levelwinner.com/archero-beginners-guide-tips-cheats-strategies/), [m-s-y review](https://m-s-y.com/en/app/review/archero/), [GamingOnPhone Archero 2](https://gamingonphone.com/reviews/archero-2-game-review).
- **Loop Hero:** [PC Gamer combos](https://pcgamer.com/loop-hero-combos-cards-tile), [Niche Gamer review](https://nichegamer.com/reviews/loop-hero-review), [Wikipedia](https://en.wikipedia.org/wiki/Loop_Hero), [gamertweak on death](https://gamertweak.com/what-happens-when-you-die-loop-hero).
- **Soda Dungeon 2:** [Steam](https://store.steampowered.com/app/946050), [MobileSyrup review](https://mobilesyrup.com/2020/07/05/soda-dunegon-2-review/).
- **Legend of Mushroom:** [alucare guide](https://www.alucare.fr/en/legend-of-mushroom-lampe-familiers-et-montures/), [theriagames](https://theriagames.com/legend-of-mushroom/guides/beginner).
- **Card Guardians:** [App Store](https://apps.apple.com/gb/app/id1566663161), [gamebrain](https://gamebrain.co/game/card-guardians-rogue-deck-rpg).
- **Rogue Legend:** [App Store](https://apps.apple.com/us/app/6754965520), [game-solver](https://game-solver.com/rogue-legend-roguelike-rpg/), the owner's screenshots (session scratchpad `redesign/roguelegend-site/NOTES.md`).

**Not verified:**
- Capybara Go!'s exact copy counts for evolutions and its seasonal event list (no source named Carnival or Homestead content);
- Card Guardians' map and events;
- Legend of Mushroom's chests;
- any game's exact event odds.

---

## 3. Rival companies and the campaign

### 3.1 The eight rival firms

Every rival is a demon company in the same city, running its own dungeons. **Each rival's two premises are two of our 15 dungeon biomes.**
- The six HQ originals and the two Divisions are live today.
- The seven new HQ dungeons are doc 57's (merged on this branch; its art batches ND-1 and ND-2 are GO, the rest HOLD).
- Until a doc-57 biome's art lands, the rival that uses it plays its first biome for all 30 days (§3.2): Brimstone, Ossuary, Slagworks and Spire, and Pandemonium and Infernal Holdings fall back to an existing biome until their art arrives.

Names, CEOs and lines are **drafts**. None reuses a Nemesis party name, a doc 57 Lord or a real company.

| Ch | Rival (draft) | Premises: days 1–15 / 16–30 | CEO, the day-30 boss (draft) | Personality | Signature event types | The sim's lean |
|---|---|---|---|---|---|---|
| 1 | **Brimstone Solutions**, facilities management | Basement / Level B13 (`parking`, doc 57) | **Mortimer Coalbrook**, CEO | Penny-pinching: everything is out of order, on purpose | Out of order, budget cuts, pay-and-display | baseline |
| 2 | **Undertow Logistics**, pipes and post | Sewer / Postal sorting floor | **Delphine Draynwater**, Managing Director | Efficient and overworked; blame flows downhill | Wrong deliveries, signatures, sluice gates | foes +5% HP, −4% hit |
| 3 | **Ossuary & Quill LLP**, records and litigation | Crypt Annex / Hall of Litigation (`legal`) | **Sir Ambrose Quillbone KC**, Senior Partner | Pedantic and litigious | Cease and desist, the fine print, discovery | tougher elites |
| 4 | **Gildmaw Capital**, a vault and a members' club | Vault / Hell's Kitchen | **Lady Aurelia Gildmaw**, Chair | Greedy and opulent; a fee for everything | Tasting menus, compound interest, dress codes | a tougher CEO |
| 5 | **Slagworks Industries**, hardware and IT | Foundry / The Server Pits (`servers`) | **Ingot Vexhammer**, Founder and CTO | Move fast and melt things | Reboots, firmware updates, helpdesk tickets | hits harder, less HP |
| 6 | **Spire Strategy Group**, consultants | Tower / The Brand Pit (`marketing`) | **Prudence Highclere**, Managing Partner | Jargon; reframes your defeat as a learning | Synergy workshops, rebrands, frameworks | tougher ambushes |
| 7 | **Pandemonium People Services**, outsourced HR and support | The Hold Line (`callcentre`) / Inhuman Resources (`hr`) | **Hollis Waitwell**, Chief Customer Officer | Scripted; your call is important | Please hold, surveys, disciplinaries | foes grow faster |
| 8 | **Infernal Holdings**, the parent group | The Executive Floor (`executive`), all 30 days | **The Chairman** (unnamed; the narrative owner decides) | Smooth and all-knowing; owns every firm on the map | Board packs, the bonus pool, the nephew | tougher CEO and elites |

**Optional twist (canon, for the narrative owner):** Infernal Holdings owns every rival on the map, and possibly your own company. Doc 57 already names "the Chairman's nephew" on the Executive Floor. If the twist is not wanted, chapter 8 is simply the biggest firm in the city.

### 3.2 A chapter

- **One chapter is one rival.** Its Site Visit is the v1 30-day visit:
  - days 1–15 in the first premises, 16–30 in the second;
  - the rival's two elites on days 10 and 20;
  - the CEO on day 30;
  - Overtime after, in the CEO's own floor (§11).
- **Day 15 is always Lost Property** ("the leaked memo"; Slay the Spire's midpoint chest) **[V1 CHANGE C11]**. The day before an elite or the CEO is never a fight (v1's pacing guard).
- **Dossier stars** (three per rival, 24 in all; Capybara Go!'s chapter stars):
  1. beat the CEO;
  2. reach day 45 in Overtime;
  3. a rival-specific brief, for example "beat the CEO with a Merger in the build" (Undertow) or "with a Bard" (Spire).
  - Stars pay Intel once and a stamp on the map pin.
- **Opening:** beating a rival's CEO opens the next pin. Any open rival can be visited again at any time; nothing locks behind a re-clear.
- **Biomes not yet built** (doc 57's art pending): the rival plays its first premises for all 30 days, and its second is added when the art lands. Pandemonium and Infernal Holdings, whose premises are all doc-57 biomes, borrow the Postal floor and the Vault until then. No rule depends on it.

### 3.3 Rising difficulty **[V1 CHANGE C1]**

- **v1:** ×1.4 and +1 monster tier a chapter.
- **v2:**
  - foes ×**1.08** per chapter (chapter 8 is ×1.71);
  - the tier rises one step every **4** chapters (chapters 1–4 start at tier 0, 5–8 at tier 1; the in-visit tier still rises every 12 days);
  - each rival leans one way (§3.1 table).
- **The target:** a player who arrives with the expected meta (+7% a chapter, §14.1) beats the CEO 20–30% of the time on the first try, in every chapter. That is v1's first-visit feel, kept for the whole campaign.
- **Measured:** 18–29% (§14).

### 3.4 Story beats, told from the agent's side

Each chapter has four beats: a **briefing memo** (day 1), the **leaked memo** (day 15), the **CEO's exit line** (day 30) and the **Field Report finding** (one line).
- The voice is wry corporate espionage, from inside the rival's building, in the agent's diary (field notes).
- The agent is a pompous visitor (charter V5) who finds the rival both absurd and alarmingly like us.

Draft lines, one example each:

| Ch | Briefing (day 1) | Leaked memo (day 15) | CEO's exit line | Finding |
|---|---|---|---|---|
| 1 | "Brimstone runs four dungeons on the budget of one. Find out how." | "Memo: all lightbulbs are now decorative." | "Who approved this visit? Find out, then fire them. Then fire the lights." | "Their savings are real. So are the cave-ins." |
| 2 | "Undertow delivers anything anywhere. Ask them where our parcels went." | "Memo: blame is to be routed via the sluice." | "Sign here. And here. And... you've signed for your own defeat. Oh. Mine." | "Their post arrives. Recommend: do not tell our post room." |
| 3 | "Ossuary & Quill sued us twice last quarter. Bring a pen." | "Memo: visitors may be billed in six-minute increments." | "Objection overruled. By you. Unprecedented. I shall cite it." | "Every room has a lawyer. Several rooms are lawyers." |
| 4 | "Gildmaw has a vault under a restaurant. Order the soup; check the vault." | "Memo: the soup is now a financial product." | "Put it on my tab. I don't have a tab. I have a bank." | "Starters from 400 gold. Mains are a mortgage." |
| 5 | "Slagworks ships updates daily. Find out what they break." | "Memo: rollback is not an option, it is a lifestyle." | "Have you tried turning me off and on again? Don't." | "Their servers run hot. Their staff run hotter." |
| 6 | "Spire charges us for advice. Find out whether they take their own." | "Memo: 'failure' is now 'pre-success'." | "Let's take this offline. Permanently. In a framework." | "Four quadrants, no exit." |
| 7 | "Pandemonium handles everyone's complaints. File one." | "Memo: hold music to play during fights." | "Your call has been... ended. Thank you for calling." | "Average wait: six centuries. Recommend: no." |
| 8 | "Infernal Holdings owns them all. We have an appointment. Nobody has an appointment." | "Memo: the competition is a wholly owned subsidiary." | "You audited my whole portfolio. Impressive. You're hired. You were always hired." | "We are the competition. Please advise." |

The espionage thread ("someone is leaking our floor plans") resolves in chapter 8. Who is leaking them is left to the narrative owner; a draft suggests the photocopier.

### 3.5 The Competitor Map (the screen)

The map lives at HQ › Company › Competitor Analysis, on the **Map** tab of the mode's four tabs (Map, Agents, Intel Division, Briefs).
- **The art:** the game's own company map (`backgrounds/company_map.webp`), with a paper pin on each plate.
- **Each pin shows** the chapter, the rival's name, the CEO's stand-up, three stars, a lock or the CLEARED stamp, and a pulsing outline on the current pin.
- **Tapping a pin** opens the **dossier** bottom sheet: the CEO, the premises, the signature events, the elites, the CEO's phase hint, the three stars, the personal best, and one primary action, **Choose an agent**.
- A strip under the map shows the campaign's progress: rivals beaten and stars, as a filling bar.

---

## 4. The day, richer

### 4.1 The d20 stays

The v1 d20 table and fixed days are unchanged:

| Face | 1–8 | 9–11 | 12–13 | 14–15 | 16–19 | 20 |
|---|---|---|---|---|---|---|
| Day | Department encounter 40% | Lost Property 15% | Break Room 10% | Procurement 10% | Mystery 20% | Elite ambush 5% |

What v2 adds is **what each kind can be**:
- Lost Property has 6 variants;
- the Break Room has 5;
- Procurement has 5;
- the Mystery band draws from a pool of 70 (24 general + 40 rival + 6 rare);
- secret rooms come on a Bullseye.

Fights get the rival's room art and three to five scenes per room kind per biome (doc 56).

### 4.2 The Mystery pool **[V1 CHANGE C3]**

**The pool:**
- A Mystery day deals one event: **40%** the rival's five signatures, **57%** the 24 general mysteries (the five v1 mysteries are in it), **3%** rare.
- Each event is **once per visit**. When a share's events are used up, its weight moves to the general pool.
- **Pity:** each Mystery without a rare adds +1% to the rare share, which resets when one is seen (Slay the Spire's unseen-encounter rule). The Analysis branch shows the rare odds on the day track.
- **Eligibility:** each event has an optional condition, such as petty cash ≥ 30, HP ≤ 50%, owns an active, or has Red Tape. An event that fails its condition is skipped.

**The rules for every event:**
- the odds are on the card (v1);
- there is always a **walk-past** option with no cost (no negative-only events);
- Auto takes the safe or expected-value choice and never pays HP for power (v1).

### 4.3 Secret rooms: the Bullseye

- When the d20 shows **the day's own number** (day 6 rolls a 6), the chip says "Bullseye". Only days 2–20 can match a face, so about 0.8 Bullseyes come up in a visit (about 16 rolled days × 1/20).
- A hidden door appears in the room. Opening it costs **one Red Tape or a Keycard**. Keycards come from Lost Property 10% of the time and from two events.
- Behind it waits one of five secret rooms (§7.5). The day's own kind still happens after.
- **This is a watch-the-roll moment** (doc 54's "watch their rolls"): a number the player learns to hope for.

---

## 5. The Field Agent roster

### 5.1 Recruiting **[V1 CHANGE C7]**

- **Where agents come from:**
  - a beaten hero filed in **Case Files** can be offered a contract (v1's applicants, three a day, become the recruit screen);
  - an **Exit Interview referral** (v1's voucher reward) recruits a hero at Seniority 1;
  - **defectors** come from one rare event (R4).
- **The roster holds 16 agents**: 8 classes × 2 looks. A second copy of a class and look adds a Training Record point instead of a duplicate (§5.3).
- **Why a roster:** it gives the player someone to come back to ("Professor Mei is one visit from Seniority 6"), a collection, and builds that differ by agent.

### 5.2 Class and personal perk

The class keeps v1's solo kit (doc 54 §4.4). The **personal perk** comes from the hero's personality, the game's own 12 (`content/adventurers.json`; DEC-005). Perks are small, readable and mostly about events and information, not raw power:

| Personality | Perk (draft) |
|---|---|
| Reckless | Mystery gambles +10% success; Break Rooms heal −10% |
| Cautious | Sees one more day ahead on the track |
| Hearty | +8% max HP |
| Hyper | +10% speed on days 1–10 |
| Smug | Elites start at −5% HP ("they are intimidated") |
| Fidgety | +1 Revise and resubmit a visit |
| Bookish | Paperwork events +10% odds; Paperwork actives +5% |
| Stubborn | +10% defence below half HP |
| Lazy | Break Rooms heal +15%; −5% speed |
| Methodical | The first pick of a visit shows 4 cards |
| Dramatic | Boss intros heal 5%; +1 reroll |
| Greedy | +20% petty cash; vault and money events +10% |

### 5.3 Seniority and Training Records (permanent upgrades)

- **Seniority** (v1): +3% stats a level to 10, earned by days survived. At Seniority 3 you pin a card; at 6 you get a third reroll.
- **v2 adds milestones:**
  - Seniority 5 opens the class's **senior signature** card (§6.2);
  - Seniority 8 opens a second pin;
  - Seniority 10 gives the agent's polaroid a gold frame in the Album.
- **Training Records:** each agent has five permanent upgrades, bought with a point earned at every 2 Seniority levels or from a duplicate recruit:
  1. *Starting card*: begin each visit with one chosen common at Lv 1.
  2. *Field Kit slot upgrade*: one slot's item gains +1 level.
  3. *Red Tape*: +1 at the start of a visit.
  4. *Second wind*: once a visit, the first fall below 20% HP heals 10%.
  5. *Specialism*: one department counts one higher for this agent.
  - Each upgrade is small, and the agent's total stays inside the meta cap (§9.4).

### 5.4 The Field Kit paper doll **[V1 CHANGE C8]**

- **The screen:** the agent stands large in the middle of their personnel file (charter M8; Rogue Legend's gear screen). Four slots sit around them, **Weapon, Armour, Trinket, Commute**, with the **Chaperone** below. One big **Field rating** number goes under the agent.
- **Items** reuse the game's gear art (`gear/`: 48 weapon, armour and trinket types). Commute is a new small set: a folding broom, a hellhound bicycle, a company car, a bat cloak.
- **Where items come from:** Lost Property (the Stationery Cupboard), elites and CEOs, and secret rooms. They exist **only in this mode**. Your crew's gear never moves across, and agent gear never moves to the crew.
- **Rarities and merging:**
  - rarities run Common → Rare → Epic → Executive;
  - **merge three of one item into one of the next rarity**, the Blacksmith pattern;
  - an **"Auto-equip best"** and a **"Merge all"** button (charter M10).
- **The cap:** a whole Field Kit adds **at most +15%** stats. Items mostly add **effects** ("Break Rooms heal +10%", "+12% skill damage", "Commute: day 1 offers 4 cards") rather than raw stats.

### 5.5 The Chaperone (our "pet")

- **What it is:** one monster from **your own crew** tags along in a fake moustache and a visitor badge. It is a **Slime Intern "on work experience"** by default.
- **What it does:** it stands behind the agent, does not take hits, and fires **one small species skill** every 4th action. A Slime mops (a 4% heal), a Goblin trips the front foe (a 1-action stun), a Spider files paperwork (Bleed), an Imp markets (+10% attack for 2 actions).
- **The rule:** the skill's strength is **set by the mode**, by Chaperone level, which rises with visits it joins (1–10). Your crew member's level, gear and crew power do not count. This keeps v1's rule that the main game makes no agent stronger, while giving the player a reason to look at the Staff Yearbook.
- **The engine:** the Chaperone is a second crew `Combatant` with taunt off, targeted last, and very high defence and HP, so it cannot be the one to fall. That needs no change to the battle engine. If the lead prefers, it can be a scripted mode-side effect between actions instead.

### 5.6 The Agent Album (the collection)

- **The screen:** an icon-first polaroid grid (charter M7) of the 16 agents. Each polaroid shows the agent's Seniority, their best day per rival, the stars they earned and a frame by Seniority.
- **Completed pages:** a page per class (two looks), stamped CASE CLOSED when both are recruited.
- **Owned-agents bonus** (Rogue Legend's pattern): **+0.5% to every agent's stats for each recruited agent, at most +5%** in all, shown as a totals bar. It counts inside the meta cap.

---

## 6. The build system: 77 cards

### 6.1 The shape

| Group | Count | What's new in v2 |
|---|---|---|
| Actives (the run skills) | 12 | 8 v1 (`SKILLS`) + 4 new: Shredder, Coffee Spill, Hold Music, Audit Trail (engine phase P7) |
| Passives | 37 | 17 v1 + 20 new |
| Class signatures | 16 | 8 v1 + 8 **senior signatures** (from Seniority 5) |
| Pacts | 4 | Non-compete Clause (v1) + 3 |
| Mergers | 8 | new: an evolved active plus its catalyst |
| **Total** | **77** | |

**Rarities:**
- common, rare and epic (v1 weights 70 / 24 / 6);
- **Executive**: the elite and CEO golden chests only, "Rare or better";
- pact and merger, which are never dealt at random.

Department synergy is v1's: two actives of one department give +10% skill damage, three give +25%. With 12 actives the departments are even at **4 each**: Paperwork, Facilities and Compliance.

### 6.2 The card list

**Actives.** 1–8 are v1's (doc 54 §4.1), unchanged: Throwing Stars, Paper Cut, Arcane Memo, Fireball, Ice Shard, Meteor, Poison Cloud, Chain Lightning. The new four:

| # | Card | Dept | Effect (draft) | Evolves at Lv 5 into | Engine |
|---|---|---|---|---|---|
| 9 | Shredder | Paperwork | Every 4th action: 6 shreds at 12%, each with a 20% chance to Bleed | **Cross-Cut**: shreds every foe | new `SkillId`; reuses Paper Cut's multi-hit |
| 10 | Coffee Spill | Facilities | Every 3rd action: 70% to the front foe and Burn; on a Frozen foe, Shatters | **Scalding Rebrew**: Burn stacks | new `SkillId`; reuses Fireball's Burn |
| 11 | Hold Music | Compliance | Every 4th action: every foe's turn gauge −300 | **On Hold Forever**: also Weakens | new `SkillId`; reuses the gauge shift (`walkout`) |
| 12 | Audit Trail | Compliance | Marks the strongest foe: it takes +25% damage for 3 actions | **Full Audit**: the mark jumps on a KO | new `SkillId` and a `marked` status |

**Passives.** 1–17 are v1's (doc 54 §4.1 #9–25). The new 20, all mode-side or existing `BattleMods`:

| # | Card | Rarity | Set | Effect (draft) | Hook |
|---|---|---|---|---|---|
| 18 | Expense Account | common | Admin | Procurement −20% | mode |
| 19 | Open-Door Policy | common | — | Mystery success +10% | mode |
| 20 | Business Class | common | Wellness | Heal 2% each day you walk | mode |
| 21 | Corner Office Plant | common | Health & Safety | +8% max HP, +4% defence | stats |
| 22 | Lanyard of Authority | rare | — | +15% attack on elite and CEO days | mode (stats per fight) |
| 23 | Hot Desk | common | Flexible Working | +15% attack in the first fight after a Break Room | mode |
| 24 | Overtime Approved | rare | — | +2% attack per Overtime day (stacks) | mode |
| 25 | Morale Officer | common | — | +1% attack per level reached this visit | mode |
| 26 | Whistleblower | common | Office Politics | 25% thorns against elites and CEOs | `mods.thorns` per fight |
| 27 | Paper Shield | common | Health & Safety | +10% start shield, +10% resistance | `mods.shieldStart`, stats |
| 28 | Second Opinion | common | — | +3 crit, +3 dodge | stats |
| 29 | Team Lunch | common | Wellness | Heal 6% after a fight; +10 petty cash | mode |
| 30 | Inbox Zero | rare | — | The first active of each fight fires one action earlier | engine (P7, optional) |
| 31 | Golden Handshake | rare | — | Needs Severance Package: the revive is at 60% | `mods.reviveHpPct` |
| 32 | Synergy Consultant | rare | — | A department pair counts as a trio (+25%) | mode |
| 33 | Performance Bonus | rare | Admin | +25% Intel from this visit (no power; Auto ranks it low) | mode |
| 34 | Red Tape Dispenser | rare | Admin | +1 Red Tape now and every 10 days | mode |
| 35 | Middle Management | epic | — | +20% to all stats; no more rerolls this visit | stats |
| 36 | Burnout Culture | epic | Flexible Working | +40% speed; lose 3% HP every day | stats, mode |
| 37 | Unpaid Intern | rare | — | The Chaperone's skill fires twice as often | mode |

**Senior signatures** (from Seniority 5, one per class; the v1 signatures stay):

| Class | Card | Effect (draft) |
|---|---|---|
| Knight | Health and Safety Officer | +15% start shield, 10% thorns |
| Paladin | Ethics Committee | +12% defence and resistance; heal 8% after a fight |
| Rogue | Off the Books | Foes under 15% HP are let go; +5 crit |
| Ranger | Field Trip | +10% speed, +8 dodge |
| Barbarian | Performance Improvement Plan | +25% attack below half HP (engine P7, or mode-side per fight) |
| Mage | Thought Leadership | A fifth active slot |
| Cleric | Occupational Health | Break Rooms heal +25%; 6% lifesteal |
| Bard | Viral Post | Petty cash ×1.5; +10% skill damage |

**Pacts.** Odds and costs are shown. **Auto never signs one** (v1):

| Card | Deal (draft) |
|---|---|
| Non-compete Clause (v1) | A new active at Lv 3 for −12% max HP |
| Golden Parachute | A revive at 40% for −15% max HP |
| Exclusivity Deal | +35% skill damage; no passives offered for 5 days |
| Zero-Hours Contract | +25% attack; Break Rooms heal half |

### 6.3 Mergers and Acquisitions (the synergy evolution)

**The rule:**
- When you own an **evolved active (Lv 5)** and its **catalyst** passive, the next promotion hand always includes the **Merger proposal**. It takes one of the three slots and is marked "Merger".
- Taking it files a new card that replaces the evolved active. The catalyst **stays** and keeps its own effect.
- The Logistics branch's *Merger Clearance* node opens proposals at Lv 4.
- The prototype shows the whole moment: the proposal card, the two cards sliding together, the APPROVED stamp, the new build icon and the merged skill's own damage label in battle.

| Merger | = evolved active | + catalyst | Effect (draft) | Hook |
|---|---|---|---|---|
| **Burnout** | Inferno (Fireball) | Espresso Policy | Inferno fires every 2nd action; its Burn stacks twice | cadence override (P7, small) |
| **Cold Shoulder** | Glacier (Ice Shard) | Ergonomic Workshop | Frozen foes take +30% from everything | `shatter` extended |
| **Static Office** | Storm Front (Chain Lightning) | Office Thistles | Thorns also Shock | mods + status |
| **Toxic Positivity** | Toxic Workplace (Poison Cloud) | Blood Donation | Heal 3% per poison tick on a foe | lifesteal on DoT |
| **Paper Trail** | Thousand Cuts (Paper Cut) | Peer Review | Every crit adds a Bleed stack | the existing paper-trail synergy, amplified |
| **Star Performer** | Hazard Pay Stars (Throwing Stars) | Team Building | Stars double-strike | `doubleStrike` on skills |
| **Policy Update** | Mandatory Reading (Arcane Memo) | Cross-Departmental Training | The memo hits every foe | target all |
| **Restructuring** | Extinction Event (Meteor) | Constructive Feedback | Meteor always crits | crit on skill |

The four new actives get their Mergers in a later content pass.

### 6.4 Policy sets

Passives carry a **set tag**. Owning 2, 3 or 4 of a set gives its bonus. The build row shows the best active set beside the department line ("Wellness Programme: +5% max HP").

| Set | Members | 2 | 3 | 4 |
|---|---|---|---|---|
| Wellness Programme | Free Pizza Friday, Office Snack Stash, Team Lunch, Business Class | +5% max HP | +5% heal after a fight | once a visit, a full heal at 20% HP |
| Health and Safety | Safety Briefing, Ergonomic Workshop, Paper Shield, Corner Office Plant | +10% start shield | the first hit of each fight is blocked | +10% defence |
| Performance Culture | Mandatory Fun Day, Peer Review, Constructive Feedback, Hostile Takeover | +5 crit | +15 crit damage | crits heal 2% |
| Flexible Working | Espresso Policy, Flexible Hours, Hot Desk, Burnout Culture | +5 dodge | +10% speed | the first action of each fight is free |
| Office Politics | Blood Donation, Office Thistles, Whistleblower, Team Building | +4% lifesteal | +10% thorns | double strike +5% |
| Admin | Hazard Pay, Expense Account, Red Tape Dispenser, Performance Bonus | Procurement +1 item | +1 reroll | +1 Shred |

### 6.5 Control: rerolls, Shred, pins, pity, Auto-pick **[V1 CHANGE C6]**

- **Revise and resubmit** (v1): 2 a visit, +1 at Seniority 6, +1 from *Extra Draft* (Intel) and +1 from Fidgety or Dramatic.
- **Shred** (banish, new): 1 a visit, +1 from *Shredder Access*, +1 from the Admin set.
  - Shred the right-most card of a hand (in the prototype), or long-press any card in the shipped UI. It leaves the pool for the visit and the hand redeals.
- **Pins** (v1): one pin from Seniority 3, a second from Seniority 8 or *Second Pin*. A pinned card is in the first hand of a visit.
- **Epic pity, visible:** "next Epic in 4 picks at most". The epic weight doubles every pick without one and resets on an Epic.
- **Auto-pick presets** (in the mode pop-over): **Balanced** (v1's greedy policy), **Damage** (actives and attack first) and **Survival** (sustain first).
  - **Auto never** takes a pact, spends Red Tape or opens a secret room (v1).
  - It **does** take Merger proposals: they never cost anything.

---

## 7. The event library: 91 events

### 7.1 The format

- Each event is **data** (§16): an id, the kinds it can appear on, an optional rival, an optional condition, and two or three **choices**.
  - A choice has a label, odds (if any) and an outcome op list: `heal`, `damage`, `cash`, `xp`, `pick`, `pickRare`, `kit`, `redTape`, `reroll`, `shred`, `intel`, `fight`, `revealDays`, `buff` with days, `setNextKind`.
- A walk-past choice is always there.
- **Perks** show on the choice that they change ("Bookish +10%").
- All copy is draft.

### 7.2 General events (40)

**Lost Property (6):**

| # | Event | Set-up (draft) | Choices → outcomes |
|---|---|---|---|
| L1 | Unclaimed Chest (v1) | "Unclaimed since the last reorg." | Open → 55% a pick, 25% heal 20%, 20% +40 cash |
| L2 | The Locked Filing Cabinet | "Locked. Labelled 'NOT the good stapler'." | Force it → −5% HP, a Rare pick · Red Tape → a Rare pick · Leave |
| L3 | Somebody's Lunch | "A labelled sandwich. The label is a threat." | Eat it → heal 30%; 30% the owner finds you (a tier+1 fight) · Leave a note → +10 XP |
| L4 | The Stationery Cupboard | "Unlocked since the last audit." | Take 1 of 3 Field Kit items (prototype day 4) |
| L5 | The Lost Badge | "A badge with a better job title than yours." | Wear it → next Mystery +15% · Hand it in → +30 cash |
| L6 | The Mimic in Accounts | "This chest is breathing." | Fight it (an elite-lite Mimic Accountant) → a golden chest · Back away slowly |

**Break Room (5):**

| # | Event | Set-up (draft) | Choices → outcomes |
|---|---|---|---|
| B1 | Birthday Cake (v1) | "Someone's birthday. Nobody knows whose." | Heal 35% |
| B2 | The Nap Pod | "Booked solid, except now." | Nap → heal 50%, −1 Red Tape · Power nap → heal 25% |
| B3 | The Coffee Machine | "Two buttons, both lies." | Espresso → +10% speed for 3 fights · Decaf → heal 35% |
| B4 | Water Cooler Gossip | "Two sorters, one rumour." | Heal 20% and reveal the next 3 days' kinds (prototype day 8) |
| B5 | Mandatory Wellness Seminar | "Attendance is voluntary and recorded." | Attend → heal 35% · Skip → +1 reroll |

**Procurement (5):**

| # | Event | Set-up (draft) | Choices → outcomes |
|---|---|---|---|
| P1 | The Vending Machine (v1) | "Takes petty cash and complaints." | Espresso (30) heal 40% · Training course (45) a pick · Walk past |
| P2 | The Supply Catalogue | "Next-day delivery, last century." | Buy a common (40), a rare (60) or an epic (90) card · Walk past |
| P3 | The Surplus Auction | "Lot 7: a crate. Contents: yes." | Bid 35 → 50% a Rare pick, 50% two common picks · Pass |
| P4 | The Rival's Gift Shop | "Branded everything." | Buy a Field Kit item (60) · Sell one passive copy (+40) · Leave |
| P5 | Petty Cash Audit (needs cash ≥ 50) | "Please justify every coin." | Comply → −20 cash, +1 reroll · Appeal → Red Tape, no loss · Walk out → the next shop is 50% off |

**Mystery, general (24):**

| # | Event | Set-up (draft) | Choices → outcomes |
|---|---|---|---|
| M1 | The Suggestion Box (v1) | "65% of suggestions are read." | Post → 65% a pick, 35% −8% HP · Walk past |
| M2 | The Wellness Coordinator (v1) | "Here to help, legally." | Heal 40% · A pick |
| M3 | The Non-compete Clause (v1, pact) | "Sign here for power." | Sign → a Lv 3 active, −12% max HP · Decline |
| M4 | Rival Contractors (v1, the Nemesis) | "Your Nemesis is auditing the same building." | Share notes → +20 XP · Race them (the v1 rule) |
| M5 | The Water-Cooler Rumour (v1) | "Gossip about the CEO." | +10 XP, +20 cash, a line about the CEO |
| M6 | The Photocopier Jam | "It's jammed. It's always jammed." | Fix it → 60% +1 Red Tape, 40% −6% HP · Kick it → 30% a pick |
| M7 | The Fire Drill | "This is a drill. Probably." | Evacuate → +10 XP, safe · Loot the desks → 70% +40 cash, 30% −10% HP |
| M8 | The Trust Fall | "Team building, mandatory." | Fall → 75% +1 Office Snack Stash copy, 25% −8% HP · Opt out |
| M9 | Bring Your Pet to Work Day | "A hellhound wants a pat." | Pat it → the Chaperone +1 level this visit · Walk on |
| M10 | The Lift | "It only goes to the floor you need. Suspicious." | Take it → tomorrow is a Break Room · The stairs → +15 XP |
| M11 | The Leaver's Card | "A rival employee is leaving. Sign the card." | Sign → +8 Intel and a line of gossip · Take their stapler → a common Field Kit item |
| M12 | Hot Desking | "Swap desks, swap luck." | Trade one passive for a random Rare passive · Keep |
| M13 | The Office Raffle | "10 petty cash a ticket." | Buy → 15% an Epic pick, 85% a lollipop (+2% HP) · No |
| M14 | Casual Friday | "Dress down, guard down." | +15% speed, −10% defence for 5 days · No |
| M15 | The Printer Prophecy | "It prints tomorrow." | Read it → reveal the next 5 days' kinds |
| M16 | The Lost Intern | "An intern, lost since induction." | Escort them → +30 XP · Point and leave |
| M17 | The Self-Assessment | "Rate yourself honestly." | Pick a stat → 60% +10%, 40% −5% for the visit · Skip |
| M18 | Two Doors | "One says Authorised Personnel. One says Fire Exit." | Authorised → an elite-lite fight, a Rare pick · Fire Exit → heal 20% |
| M19 | The Out-of-Office Reply | "Tomorrow's foes are on leave." | Pay 20 cash → the next fight day becomes a Break Room · Ignore |
| M20 | The Haunted Spreadsheet | "Cell B13 screams." | Debug → −5% HP, 50% a pick (Bookish and Methodical +10%) · Close it |
| M21 | The All-Hands | "Attendance is compulsory." | Attend → +20 XP · Sneak out → Red Tape, +1 reroll |
| M22 | Coffee With the Competition | "A rival manager wants to 'compare notes'." | Compare → +1 reroll; the next elite +5% HP · Decline |
| M23 | The Ergonomic Assessment | "Your chair is a hazard." | Replace it → +1 Ergonomic Workshop copy · Sell it → +25 cash |
| M24 | The Shredding Bin | "Confidential. Very." | Shred a passive copy → +1 Shred, +25 cash · Leave |

### 7.3 Rival signature events (8 × 5 = 40)

| Rival | # | Event | Choices → outcomes (draft) |
|---|---|---|---|
| **Brimstone** | BR1 | Out of Order | Feel your way → 60% +25 cash, 40% an ambush-lite fight · Report it → +10 XP |
| | BR2 | Budget Cuts | Accept → Break Rooms heal 25% for 5 days, +30 cash · Bribe the caretaker (30) → no cut |
| | BR3 | Pay and Display | Pay 15 → +1 Red Tape · Risk the clamp → 70% nothing, 30% −10% HP and −10% speed for 3 days |
| | BR4 | The Boiler Inspection | Tighten the valve → 65% +1 Facilities level or a Facilities pick, 35% −8% HP · Leave |
| | BR5 | Lost Car Keys | Help → +20 XP and a Commute item · Ignore |
| **Undertow** | UN1 | Wrong Delivery (prototype day 3) | Open → 50% a Rare pick (Bookish +10%), else a Slime fight · Return to sender → +15 cash · Leave it |
| | UN2 | Signed For | Sign → +1 level to an active, −5% max HP (pact-lite) · Refuse |
| | UN3 | The Sluice Gate | Open it → the next fight is washed out, −1 day of pay · Leave |
| | UN4 | Next-Day Delivery | Pay 20 → tomorrow you roll twice and keep either · No |
| | UN5 | The Dead Letter Office | Read one → +5 Intel and gossip · Burn it → heal 10% |
| **Ossuary & Quill** | OQ1 | Cease and Desist | Comply → one active suspended for 3 days, +40 cash · Contest → Red Tape · Fight the bailiff |
| | OQ2 | The Fine Print | Sign the waiver → a Rare pick; Break Rooms −10% this visit · Read it first → +10 XP |
| | OQ3 | Discovery | Request documents → 50% reveal the CEO's phase 2, 50% −5% HP · Decline |
| | OQ4 | The Records Room | File a claim → a chest; 30% a Skeleton Clerk objects (a fight) · Leave |
| | OQ5 | Billable Hours | Retain counsel (50) → the next elite starts at −20% HP · Decline |
| **Gildmaw** | GC1 | The Tasting Menu | Three courses (10 cash each) → heal 15% each · Just the bread → heal 5% |
| | GC2 | Compound Interest | Invest all petty cash → ×1.5 on day 20 if you reach it · Keep it |
| | GC3 | The Vault Tour | Crack the safe → 45% an Epic pick (Greedy +10%), 55% the alarm (an elite-lite fight) · Admire it |
| | GC4 | The Dress Code | Borrow a jacket → a common Armour item · Argue → Red Tape |
| | GC5 | Members Only | A day pass (40) → the next 3 Procurements at half price · No |
| **Slagworks** | SW1 | Have You Tried Turning It Off? | Reboot → lose temporary buffs, heal 40% · No |
| | SW2 | Forge a Copy | Copy one passive you own (+1 copy) for −6% max HP · No |
| | SW3 | The Helpdesk Ticket | Log it → a free pick in 5 days · Escalate → Red Tape, the pick now |
| | SW4 | Molten Overtime | A double shift → tomorrow is two fights at ×2 XP · No |
| | SW5 | The Firmware Update | Install → 60% +1 level to a random active, 40% −10% speed for 3 days · Postpone |
| **Spire** | SS1 | The Synergy Workshop | Attend → one department counts one higher for 5 days · Skip → +10 XP |
| | SS2 | The Rebrand | Reroll one owned passive into another of its rarity · No |
| | SS3 | The Focus Group | Show your build → +1 reroll and Auto-pick's top suggestion shown for the visit · Refuse |
| | SS4 | Blue-Sky Thinking | Climb to the roof → 50% an Epic pick, 50% −10% HP · Stay inside |
| | SS5 | The Framework | Pick a quadrant: +ATK −DEF · +DEF −SPD · +HP −ATK (15%/10% each, the rest of the visit) · Decline |
| **Pandemonium** | PP1 | Please Hold | Hold → heal 30%, lose the day's pay · Hang up → +15 XP |
| | PP2 | The Satisfaction Survey | Rate 1 → the next fight is angrier (+10% foe attack, ×2 XP) · Rate 5 → +20 cash |
| | PP3 | The Mandatory Module | Complete → +1 copy of a passive you own, −5% HP · Skip → Red Tape |
| | PP4 | The Disciplinary | Attend → −20 cash · Ignore → the next elite +10% attack · Red Tape → dismissed |
| | PP5 | Transferring You Now | Choose tomorrow's kind: a fight, a chest or a Break Room |
| **Infernal Holdings** | IH1 | The Golf Simulator | Play a round → roll a d20: 12+ an Epic pick, else −8% HP · Watch |
| | IH2 | The Bonus Pool | Swim → +60 cash, −10% speed for 3 days · No |
| | IH3 | The Board Pack | Steal it → +20 Intel; tomorrow is an elite ambush · Leave it |
| | IH4 | The Nephew | Befriend him → the Chaperone +1 level this visit (he chatters) · Decline |
| | IH5 | The Synergy Review | Accept → every department counts one higher for the visit; rerolls gone · Decline |

### 7.4 Rare events (6)

- **When:** 3% of Mysteries, with +1% pity per Mystery without one.
- **Pace:** at most one a visit.
- Each pays an Album stamp the first time.

| # | Event | What happens (draft) |
|---|---|---|
| R1 | Head Office on the Line | Your own boss calls: choose 1 of 2 **Executive** cards |
| R2 | The Golden Stapler | A legendary Trinket: +1 copy to every passive you pick for the rest of the visit, up to the caps |
| R3 | The Time Clock | Clock yesterday back: replay yesterday with a new roll (once) |
| R4 | The Defector | A rival employee wants out. Recruit them: a new agent look joins the roster, a Headhunting Album entry |
| R5 | The Doppelganger | Your Nemesis's member in your clothes: fight a mirror of your build for a Rare chest |
| R6 | The Office Party | Everyone's at the punch bowl: no fights for 3 days, and Break Rooms heal 50% |

### 7.5 Secret rooms (5, on a Bullseye)

| # | Room | Inside (draft) |
|---|---|---|
| S1 | The Server Closet | A Merger proposal now, if any evolved active has a catalyst; else a Rare pick |
| S2 | The Supply Bunker | Three Field Kit items, take one (Rare or better) |
| S3 | The Executive Washroom | A full heal and +1 Revise and resubmit (prototype day 6) |
| S4 | The Archive of Rejected Ideas | Pick 1 of 3 from the rarest cards you have never taken |
| S5 | The Rival's War Room | +30 Intel, and the CEO's phases and rule are shown from now on |

**Count: 40 general + 40 rival + 6 rare + 5 secret = 91.**

---

## 8. Elites and CEOs

### 8.1 How an elite is built (no engine change)

An elite is a monster of the visit's tier +1 with:
- v1's ×2.4 HP and ×1.2 hit;
- one **trait**, an existing monster `special` from `battle.ts` (shield_self, double_strike, counter, drain, regrow, stun_attacker, opening_crit, rage, weaken, poison, heal_ally, aoe_magic, raise, charm, gaze, scream, howl, cleanse, multi);
- one aide.

The intro card names the trait in one line, so the player knows what to expect (charter V8).

### 8.2 The 22 elites (draft names; monster types are the roster's)

| Rival | Day 10 | Day 20 |
|---|---|---|
| Brimstone | **Head Caretaker** (Ogre Bouncer) · *Locked Up*: shield_self | **Chief Clamper** (Brimstone Golem Doorman) · *Clamped*: stun_attacker |
| Undertow | **Night Courier** (Hellhound Courier) · *Double delivery*: double_strike (prototype) | **Sorting Supervisor** (Gargoyle Night Guard) · *Return to sender*: counter |
| Ossuary & Quill | **The Notary** (Mummy Records Clerk) · *Witnessed*: heal_ally | **Junior Partner** (Wraith Auditor) · *Billable*: drain |
| Gildmaw | **The Sommelier** (Succubus Sales Rep) · *Pairing*: charm | **Head of Private Wealth** (Lich Accountant) · *Compound*: regrow |
| Slagworks | **Senior Engineer** (Gremlin IT) · *Hotfix*: opening_crit | **Foundry Foreman** (Minotaur Middle Manager) · *Crunch*: rage |
| Spire | **Associate Consultant** (Wisp Consultant) · *Reframe*: weaken | **Brand Director** (Djinn Concierge) · *Rebrand*: cleanse |
| Pandemonium | **Team Leader, Inbound** (Banshee Receptionist) · *Please hold*: scream | **HR Business Partner** (Spider HR) · *Policy*: poison |
| Infernal Holdings | **The Chairman's Nephew** (Werewolf Night Lead) · *Entitled*: howl | **Company Secretary** (Beholder Auditor) · *Minutes*: gaze |

**Six roaming ambush elites** (face 20, any rival, ×2.2 HP; v1's ambush):
- **The Auditor** (Wraith Auditor, counter)
- **The Mystery Mimic** (Mimic Accountant, drain)
- **Health and Safety** (Cultist Compliance Officer, aoe_magic)
- **The Recruiter** (Succubus Sales Rep, charm)
- **The Reorg** (Plague Doctor, poison)
- **The Night Shift** (Werewolf Night Lead, double_strike)

**16 + 6 = 22.**

### 8.3 The CEOs: phases from chained fights **[V1 CHANGE C4]**

- **How phases work:** a CEO fight is **two (or three) `simulateBattle` calls back to back**, with HP carried over between them as v1 already does across days.
  1. Phase 1 runs until the CEO drops to 50% HP. The mode ends the fight at the threshold with a `maxHp` slice, or the lead adds a `phaseAt` stop; the HP slice needs no engine change.
  2. The phase card shows, and the CEO's `special` switches.
- **The boardroom rule** is a fight-wide modifier, from existing `BattleMods` or the existing Workplace Incidents (`incidents: true`, which run by side). Applying incidents to the agent's side needs a check by the lead (§16 risk).
- **The CEO's art** is new and ordered in §15 (AV-6). The prototype uses roster stand-ins.

| Rival | CEO (draft) | Phase 1 | Phase 2 (at 50%) | Boardroom rule | Aide |
|---|---|---|---|---|---|
| Brimstone | Mortimer Coalbrook | *Cost Control*: shield_self | *Redundancy Round*: rage | *Lights off*: no crits for the first 6 actions (`power_cut`) | Goblin Grunt |
| Undertow | Delphine Draynwater | *Express*: double_strike | *Backflow*: poison on every hit | the aide returns once (`raise` on the aide) | Slime Intern |
| Ossuary & Quill | Sir Ambrose Quillbone KC | *Objection*: counter | *Precedent*: raise | Workplace Incidents on (`audit`) | Skeleton Clerk |
| Gildmaw | Lady Aurelia Gildmaw | *Hoard*: hoard (grows stronger) | *Margin Call*: drain | petty cash pays 5 per hit taken (mode) | Mimic Accountant |
| Slagworks | Ingot Vexhammer | *Hot Patch*: aoe_magic | *Rollback*: self_heal once, then opening_crit | the agent's first skill is delayed one action | Gremlin IT |
| Spire | Prudence Highclere | *Reframe*: weaken | *Paradigm Shift*: gaze | department bonuses off (mode) | Wisp Consultant |
| Pandemonium | Hollis Waitwell | *Please Hold*: scream | *Escalation*: multi | the agent −15% speed | Spider HR |
| Infernal Holdings | The Chairman | *Delegation*: two past CEOs fight first as aides | *Hostile Takeover*: rage, and copies your top active (engine P7) | Workplace Incidents on | — |

- **The second CEO in Overtime** (day 60, v1's "second Lord") is the rival's **Acting CEO**: the same CEO art with a red sash (an art overlay), a new phase 1 and +30% stats.
- **The wall's shape:** first-visit CEO rates are 18–29% (§14), which is the doc 54 wall.

### 8.4 The Nemesis in v2 **[V1 CHANGE C5]**

- **When:** the rival's day-20 elite is the default. The Nemesis takes day 20 **once a chapter**, on the first visit after it has visited you in the main game (doc 50).
- **How it fights:** the three heroes from `nemesisIdentity` (doc 54 §7.4).
- **The v1 intel rule is unchanged:** reaching day 20 with a voucher strips their counter at their next main-game visit.

---

## 9. Meta progression: the Intelligence Division

### 9.1 Intel, the mode's currency

| Source | Intel |
|---|---|
| A day survived (to day 30 and beyond) | 1 |
| An elite | 6 |
| A CEO | 25 |
| An Overtime milestone (every 10 days past 30) | 10 |
| A dossier star (once) | 20 |
| A Market Research brief | 15–60 |
| Expense days past the gold cap (§10.2) | 1 a day, in place of the gold |

- **Measured:** about **58 Intel a campaign visit** (53–65 by chapter), and 123 on a strong full-meta Overtime visit.
- **Intel is never bought, never expires, and cannot be turned into gold.** It is spent only in the tree.

### 9.2 The tree: 24 nodes, about 2,400 Intel

| Branch | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| **Field Operations** (power, at most +15% in all) | Fitness Allowance: +3% HP (60) | Self-Defence Course: +3% ATK (90) | Hard Hat Policy: +3% DEF/RES (120) | Field Rations: Break Rooms +10% (160) | Hazard Allowance: +3% all (220) | Combat Pay: +3% speed (300) |
| **Analysis** (information) | Floor Plans: see 5 days ahead (was 3) (80) | Odds Sheet: Mystery choices show their expected result (100) | Foe Dossier: tomorrow's foes before you roll (140) | Pattern Recognition: +1 Red Tape at the start (180) | Leaked Org Chart: CEO phases from day 1 (220) | Second Opinion: once a visit, roll the d20 again (300) |
| **Logistics** (build control) | Extra Draft: +1 reroll (80) | Shredder Access: +1 Shred (110) | Supply Contract: Procurement +1 item (140) | Preferred Supplier: Field Kit one rarity better, 1 in 5 (180) | Second Pin (240) | Merger Clearance: proposals at Lv 4 (300) |
| **Liaison (HQ)** (acts in the main game; no gold) | Benchmark Report (70) | Trophy Wall (60) | Market Intelligence (140) | Industrial Espionage (200) | Headhunting (160) | Annual Review (90) |

Each branch is bought top-down. The tree is a blueprint sheet with four columns (the prototype's Intel Division tab).

**As built (P9, `20261225-claude-ca-v2-p9-001`):** the costs above add up to 3,740, not 2,400. The shipped engine pays 61.5 Intel a visit (71.4 with a first visit's stars), so every cost ships at the table's × 0.785: **2,935 Intel, about 41 visits**. Interpretations, all draft: Floor Plans makes two more rolled days known on the track; Foe Dossier names the next fight the track can show; Supply Contract makes the first Procurement item of a visit free; Headhunting puts a defector's look on the HQ › Company wall (Case Files pages pay gems, so it never adds a card there); each rival's Renovate shape comes from its own premises (`RIVAL_SHAPES`).

### 9.3 What Intel buys in the main game (the Liaison branch)

| Node | In the main game | Why it is not gold |
|---|---|---|
| **Benchmark Report** | Each rival beaten unlocks its **floor-plan shape** for doc 53's "Renovate the floor plan" (player-driven board shapes, Tommy's §7.1 answer) before its natural depth | A layout choice, not income |
| **Trophy Wall** | Rival logos as trophies on HQ › Company's wall, beside the Nemesis trophy (doc 50) | Looks only |
| **Market Intelligence** | Home's "Next party" chip shows the next raid party's classes one raid earlier | Information. Codex to confirm it moves no win rate past the doc 44 bands |
| **Industrial Espionage** | Once a chapter, file the v1 Nemesis intel (strip their counter) **without a voucher** | v1's own reward, more reachable. Moves the Nemesis win rate a little; doc 50 bands checked by Codex |
| **Headhunting** | Rival defectors' looks join your Case Files as hero looks | Looks only |
| **Annual Review** | A framed Competitor Analysis certificate in HQ › Company with your best day per rival | Looks only |

**How visits feed the company:**
- gold (RE, capped) and souls, as in v1;
- Supply Crates and the rest of the Travel Voucher rewards, as in v1;
- Case File stamps, as in v1;
- Nemesis intel, as in v1;
- board shapes, trophies and looks, through Liaison.

### 9.4 The meta cap

An agent's total stat bonus from outside the visit is **at most +60%**:

| Source | Cap |
|---|---|
| Seniority (v1) | +30% |
| Intelligence Division | +15% |
| Field Kit | +15% |
| Album | +5%, counted inside the Field Kit's 15% headroom by design: Field Kit items are mostly effects |
| Training Records | count inside Seniority's line |

- **What the full meta does:** it beats the first CEO 65% of the time and the last 30% (§14). The campaign end stays a challenge; the early chapters become comfortable for a returning player.
- **The game says so:** the Intel Division footer reads "Intel makes agents go further, never makes the mode pay more gold than a raid".

---

## 10. Rewards and pay rules

### 10.1 What is unchanged

Everything in doc 54 §6.2 and §7.2 holds:
- Travel Vouchers (1 every 8 h, hold 3, spent only on a visit that earned a voucher reward, never expire);
- the Supply Crate at day 20 and for the CEO;
- the Exit Interview referral;
- Nemesis intel;
- souls;
- seniority;
- the Case File stamp.

### 10.2 The expense-claim cap **[V1 CHANGE C2]**

- **The rule:** gold from a visit is capped at **1.25 RE**. Past the cap, each Overtime day pays 1 Intel instead, and the Field Report says so ("Accounts capped the claim at 1,804 gold; the rest is filed as Intel").
- **The evidence:**
  - v1's seniority-10 visit earned 1.79 RE in 8.2 min, which is 0.22 RE a minute at 1×, above a raid's 0.20.
  - With the cap, every v2 row pays 0.11–0.16 RE a minute at 1× and 0.26–0.39 at 4× (a raid: 0.20 and 0.79; §14).
- **Leaving mid-visit** keeps everything earned so far (v1). There is no Loop Hero-style 60% / 30% split.

---

## 11. Overtime and the personal-best board

### 11.1 Overtime (v1, extended)

Past day 30 the visit goes on in the CEO's own floor. The day table is unchanged and foes grow ×1.052 a day.

| Day | Milestone stamp (draft name) | Pays |
|---|---|---|
| 40 | Overtime Approved | 10 Intel, a stamp in the Album |
| 50 | Time and a Half | 10 Intel |
| 60 | **The Acting CEO** (a boss) | 25 Intel, a Supply Crate with a voucher (v1's second Lord) |
| 70 | Double Time | 10 Intel |
| 80 | Working Weekends | 10 Intel |
| 90 | **Employee of the Century** (the Acting CEO again, +30%) | 25 Intel, a gold-frame polaroid |
| every 10 after | "Still Here" | 10 Intel |

**Measured:** with the full meta, 44% beat the day-60 Acting CEO and 7% reach day 90 (§14).

### 11.2 The Hall of Records (local only)

- **The binder:** best day per rival, per agent class and per agent; your best ever; the longest Overtime.
- **The ghost pin:** a sky "Your best: 47" pin rides the day track, so the only comparison is with **yourself**.
- **Nothing else:** no global ranking, no friends list, no upload.
- **Sharing:** a new best offers the share card (§13.6) once. It is the player's choice, as in Priya's PRIYA-17.

### 11.3 Contract Terms (optional difficulty)

- **What:** once a rival's CEO is beaten, its dossier offers **Contract Terms**, up to five clauses chosen per visit, each shown with its effect. Slay the Spire's Ascension pattern, opt-in.
  - Example clauses: "No Break Room before the CEO", "Foes +10%", "One fewer reroll", "Elites bring two aides", "Mysteries cost 5% HP to open".
- **What they pay:** each clause adds **+10% Intel** for the visit and a star on the Hall of Records line. They never add gold.

---

## 12. Market Research briefs (daily and weekly)

- **Daily briefs:** one arrives each morning. **The tray holds 3; while it is full, no new brief is dealt**, so nothing is missed (Priya rules 2 and 3).
  - Each brief is a small target: "Reach day 8 at Undertow", "Pick 3 Paperwork cards in one visit", "Win a fight with a Merger in the build".
  - Each pays 15–25 Intel and sometimes a stamp.
- **Weekly: the Industry Report.** One arrives each Monday, and the tray holds 2.
  - It is a **fixed seed** for the week: the same agent, the same rival, the same days for everyone.
  - The target is "reach day 20", for 60 Intel and an Album polaroid.
  - It is **local only, with no leaderboard.** Two friends can compare share cards if they want (Priya's PRIYA-18 pattern).
- **They never expire.** A brief in the tray stays until done; a finished brief's reward waits until claimed. There is no streak and no "missed" count.
- **Rotation:** the brief pool rotates. A cosmetic stamp missed this week returns in a later rotation (Priya PRIYA-09's rule).

---

## 13. UX

### 13.1 The screens

| Screen | Pattern | Charter rules |
|---|---|---|
| Competitor Map (tab) | A full-bleed map with pins; the dossier as a bottom sheet | M6, M11 (the campaign bar) |
| Field Agents (tab) | The agent's file with the paper doll; an icon-first roster grid; the primary "Send Mei to Undertow" | M7, M8, M4 |
| The Site Visit | v1's scene, day track, stat strip, notes and build row; **one mode chip** + **Skip to the next choice** + the tomato **Next day** | M2, M4, M5 |
| Field Report (sheet) | The stamp, a day-by-day timeline, the **best moment**, rewards that count up, the stop cue, Share / Map / Spend Intel | M12, Priya rule 5 |
| Intelligence Division (tab) | A blueprint tree, four columns; a node opens a sheet with one buy button | M6, M11 |
| Market Research (tab) | A brief tray with progress bars | M11 |
| Hall of Records, Agent Album | Binders, polaroid grids | M7 |

### 13.2 Watch mode, Auto and Auto-pick

- **Auto** (v1): days advance by themselves, and choices take the gold-outlined pick after a visible countdown. Tap any card to overrule it.
- **Watch mode** (new): Auto plus hands-off pacing until the Field Report.
  - The camera holds and nothing asks for a tap.
  - **It never starts a second visit.** The Field Report is a hard stop (v1; Priya rule 5).
- **Auto-pick presets** live in the same pop-over (§6.5).
- **[V1 CHANGE C10]** The v1 row (Auto toggle plus a 1/2/4 segment) becomes **one chip** ("Auto · 2x"). It opens a pop-over with Auto, Watch, speed and the preset (charter M5).

### 13.3 Speed and skip to the next choice

- **1×, 2× and 4× stay free** (v1).
- **Skip to the next choice** (⏭, 52 px) plays at 12× until the next choice, elite or CEO intro, then drops back to the chosen speed.
- The outcome is identical: the sim streams are fixed per day (v1 §9.3), so speed never changes results.

### 13.4 Reduced motion

Every motion has a still version:
- **removed:** the tumble, walking bob, lunges, shakes, slide-up sheets, the merger slide, the pulsing pin, projectiles and fx;
- **instead:** numbers fade in place, the merger shows its result at once, and the stamp appears without the slam.

### 13.5 The Field Report

The report shows, in order:
1. the APPROVED or WRITTEN OFF stamp;
2. one finding line (the joke, charter V3);
3. **the timeline**: one chip per day, coloured by kind, with an elite in tomato and a secret room in sky;
4. **the best moment**: the biggest hit, with what landed it ("Burnout hit the Night Courier for 157");
5. the rewards, with counts that tick up;
6. the stop cue ("Good place to stop: the next Travel Voucher arrives in 6 h. Nothing here expires.");
7. the actions: Share card · Back to the map · **Spend Intel** (primary).

### 13.6 The share card

- **What it shows:** a kraft card with a polaroid of the agent in the rival's room, the rival's name, the day reached, the level, the elites beaten, and the build icons with the Merger first.
- **How it renders:** on the phone as a 1080×1350 PNG, through `navigator.share` with a download fallback (Priya's PRIYA-17).
- **Privacy:** it carries the company name the player chose and nothing else, with no tracking parameters.

### 13.7 Measured in the prototype

Runtime audit at 390×844, every screen and the whole demo:
- **0** targets under 44 px;
- **0** text under 12 px;
- **0** page or console errors.

**A known gap:** the Site Visit's scene is 384 px, 45% of the screen. That fails charter M1 (65%); v1 is the same.
- The fix proposed for the build: fold the field notes into a two-line ticker over the scene's bottom edge, with a tap to open the full diary as a sheet. That gives the scene about 66%.
- The prototype keeps v1's layout because Tommy approved it as is.

---

## 14. The balance plan and the simulator

### 14.1 The model

[tools/sim/proposals/siteVisitV2.ts](../tools/sim/proposals/siteVisitV2.ts) wraps the v1 model (`siteVisit.ts`), which drives the **real** `simulateBattle` with the real classes, monsters and skills. It adds:
- the eight rivals' leanings and the v2 chapter step and tier cadence;
- the expected meta per chapter, `metaAt(k) = min(60%, 7% × (k − 1))`, expressed as v1 seniority;
- the 1.25 RE cap and Intel income.

The v1 model gained two optional `Policy` fields, `tierOffset` and `chapterScale`. **The v1 study's JSON is byte-identical before and after.**

**Run:**

```sh
SITE_VISIT_V2=1 SITE_VISIT_SEEDS=60 SITE_VISIT_OUT=docs/proposals/adventurer-mode-v2/sim \
  npx vitest run --config tools/sim/vitest.config.ts tools/sim/proposals/siteVisitV2.sim.ts
```

- It takes about 14 s.
- Two runs give byte-identical JSON.
- The always-on test replays a v2 visit byte for byte.
- The study asserts the pay guard on every row.

### 14.2 Results (Auto-pick, first tries, 8 classes × 60 seeds = 480 visits a row)

| Row | Meta | Median day | p90 | Pass d10 | Pass d20 | **Beat the CEO** | Day 45 | Acting CEO (d60) | Day 90 | RE (raw → capped) | Min 1× / 4× | **RE/min 1× / 4×** | Intel |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ch1 Brimstone | 0% | 30 | 44 | 99.0% | 88.5% | **24.2%** | 9.2% | 1.0% | — | 1.12 → 0.96 | 6.2 / 2.5 | 0.16 / 0.39 | 59 |
| ch2 Undertow | 7% | 30 | 46 | 98.1% | 86.3% | **22.3%** | 11.3% | 1.5% | — | 1.11 → 0.93 | 6.2 / 2.4 | 0.15 / 0.38 | 58 |
| ch3 Ossuary & Quill | 14% | 30 | 45 | 96.5% | 82.9% | **22.5%** | 10.6% | 1.0% | — | 1.09 → 0.92 | 6.2 / 2.4 | 0.15 / 0.38 | 58 |
| ch4 Gildmaw | 21% | 30 | 43 | 97.7% | 81.7% | **20.8%** | 9.2% | 1.0% | — | 1.06 → 0.91 | 6.1 / 2.4 | 0.15 / 0.38 | 56 |
| ch5 Slagworks | 28% | 30 | 48 | 98.8% | 84.2% | **29.0%** | 12.7% | 5.4% | — | 1.21 → 0.96 | 6.6 / 2.6 | 0.15 / 0.37 | 65 |
| ch6 Spire | 35% | 30 | 48 | 98.8% | 85.2% | **23.5%** | 11.3% | 4.8% | — | 1.16 → 0.94 | 6.6 / 2.6 | 0.14 / 0.36 | 61 |
| ch7 Pandemonium | 42% | 30 | 39 | 97.7% | 77.5% | **18.1%** | 6.9% | 1.5% | — | 1.01 → 0.88 | 6.1 / 2.4 | 0.15 / 0.37 | 53 |
| ch8 Infernal Holdings | 49% | 30 | 45 | 95.6% | 79.6% | **22.9%** | 10.0% | 2.5% | — | 1.08 → 0.90 | 6.5 / 2.5 | 0.14 / 0.36 | 58 |
| ch1, full meta | 60% | 56 | 60 | 100% | 100% | **64.6%** | 61.9% | 44.2% | — | 2.26 → 1.15 | 9.2 / 3.7 | 0.13 / 0.31 | 123 |
| ch8, full meta | 60% | 30 | 52 | 97.7% | 87.9% | **30.4%** | 16.5% | 4.8% | — | 1.26 → 0.98 | 7.1 / 2.8 | 0.14 / 0.35 | 67 |
| ch1, full meta, Overtime to 90 | 60% | 56 | 87 | 100% | 100% | 64.6% | 61.9% | 44.2% | **7.3%** | 2.61 → 1.15 | 10.9 / 4.4 | 0.11 / 0.26 | 143 |
| **A main-game raid** (doc 54) | | | | | | | | | | 0.98 an attempt | 5 / 1.25 | **0.20 / 0.79** | |

**What this shows:**
- **A fair wall in every chapter.** First-try CEO rates are 18–29%. The cleaner first draft (×1.13 a chapter, a tier every 2) collapsed to 2.5% by chapter 8. ×1.06 with a tier every 3 drifted up to 39%. ×1.08 with a tier every 4 is the flat band.
- **The pay guard holds everywhere.** RE/min stays below a raid at both speeds in every row (the runner asserts it).
- **The meta has teeth but no runaway.** Full meta beats chapter 1 64.6% of the time and chapter 8 30.4%.
- **The tree takes about 41 visits** (2,400 Intel ÷ ~58), roughly 4.2 h of visits at 1×, or 2–3 weeks at two visits a day.

### 14.3 Open balance work (named, with owners)

| # | Finding | Next step | Owner |
|---|---|---|---|
| 1 | **The cleric lags in the campaign**: a 10% mean CEO rate across the 8 chapters (rogue 31%, ranger 30%, paladin 27%, knight 24%, barbarian 23%, bard 19%, mage 19%). v1's chapter 1 already had a wide spread at seniority 10 | Raise the cleric's solo contract rate (v1 `classKit` 1.2/1.1, try 1.35/1.2) and re-run **both** studies. It is a v1 knob, so the core-loop team decides | lead, core-loop team |
| 2 | Class spread 18–33 points per row, above v1's ≤ 20 target | as #1, plus the senior signatures (§6.2) once modelled | Codex sim |
| 3 | The 77 cards, Mergers, sets, Shred, the event library, the fixed day-15 Lost Property (C11), Field Kit effects, perks and the Chaperone are **not in the model** (it plays v1's cards and days) | Add them in P7–P9 with guards: a Merger build beats a random build by ≥ 8 points; no single card is in > 40% of winning builds; every event choice's expected value is within ±0.03 RE of walking past, except pacts | Codex sim |
| 4 | Contract Terms are not modelled | each clause −3 to −6 points of CEO rate at +10% Intel | Codex sim |
| 5 | The meta schedule (+7% a chapter) is an assumption about a player | check it against Intel income: at ~58 a visit and ~4 visits a chapter, ~230 Intel a chapter buys about 1.5 Field Ops nodes (+4.5%) plus seniority (~+3%), so +7% is about right | Codex sim |
| 6 | People, not bots | Tommy's playtest: does a chapter feel fair at ~25%? | Tommy |

**As built (queue item 25, `20261225-claude-autopick-001`):** row 3's card guard is **not met, and the runtime Auto is unchanged**. At 1,920 visits a row the shipped Auto reads 51.5% (Chain Lightning). Random builds read 50%. The best of the score-weighted, set-preference and per-visit-plan policies reads 41.8%, and 39–49% in chapters 2–8. A Competitor Analysis-only Chain Lightning nerf hands the top spot to Middle Management and Blood Donation (49.6%). Five cards carry a CEO-rate lift of 2–3×, so the fix is either a nerf package or a re-ruled guard; both are for Tommy. Study, tables and options: [AUTOPICK_STUDY.md](proposals/competitor-autopick/AUTOPICK_STUDY.md).

### 14.4 Guards for the shipped simulator (`tools/sim/siteVisit.ts` when promoted)

- **Every chapter:** first-try CEO rate 18–35% at its expected meta.
- **The full meta:** CEO rate ≤ 75% in chapter 1 and ≥ 20% in chapter 8.
- **Pay:** RE/min ≤ 90% of a raid's at 1× and ≤ 60% at 4×, for every row (measured: at most 80% and 49%).
- **Class spread:** ≤ 20 points.
- **Determinism:** a visit replays byte for byte from (seed, choices).
- **Auto:** never signs a pact, spends Red Tape or opens a secret room.

---

## 15. The art list for ChatGPT (house format: docs 48 and 53 §8)

**For ChatGPT / Codex:**
- Deliver in batches on branch `codex/competitor-art`, following AGENTS.md: a ledger entry, a work log and a validator PASS.
- Stay inside `art-source/competitor-library/**`, plus `PROJECT_LEDGER.md` and your work log.
- **Why:** v2 needs scrolling rival premises, Field Agents that walk, CEOs, event vignettes, card icons and the mode's own UI kit.
- **Look first at:**
  - `src/v04/art/v05/stages/*.webp` (the rooms the walk uses today);
  - `characters/`, `monsters/archdemon_vp_01.webp`, `directors/crypt.webp`, `gear/`, `ui/`;
  - `backgrounds/company_map.webp`;
  - the v2 prototype screenshots (session scratchpad `adventurer-v2/shots/`);
  - doc 51 §9 (the character bible).

**Batches:**
- **CA-1, pilot:** the UI kit (AV-7), Undertow's walk panels (AV-1 for sewer and postal), the Undertow CEO (AV-6) and the 8 Mergers' icons (AV-5, row 1).
- **CA-2:** the agents (AV-2, AV-3) in **P-B Mascot**, after the queue item 16 rollout so the agents and the raid heroes match.
- **CA-3 to CA-5:** the remaining biomes' panels, CEOs, elites' overlay and the event vignettes.

Deliver CA-1 first and wait for review.

### Standing rules (docs 48 and 53, plus the charter)

- **No text, letters or numerals in any image.** The one exception is a stamp's single word, in the ui-kit stamp style.
- Papercraft: cut cardstock, layered edges, soft contact shadows only where stated, restrained grain, light from the upper left. Not glossy, not pixel art, not photographic, not low-poly.
- **Palette anchors:** cream `#F8F1E3`, ink navy `#23304B`, ember `#D8401C`, teal `#23968B`, mustard `#EAAA25`, plum `#7B4799`, basalt `#3A2F2C`, lava `#FF8A2A`, kraft `#C89B6A`, manila `#E9CF8F`, sky `#5FB8E8`. Each biome adds its accent (doc 53 §8, doc 57 §1).
- **Characters** (agents, CEOs, busts) follow doc 51 §9:
  - about 2.5 heads; feet on y ≈ 225 of 256;
  - mitten hands, the monster face kit, gold ≤ 4%;
  - **delivered without a white edge**: Claude bakes the 9/256 die-cut edge.
- **Formats:** WebP, lossless with alpha for transparency, quality 82 with no alpha for opaque surfaces. Sheets keep a 12 px transparent margin per cell. Review on cream and on basalt.

### AV-1. Walk panels per rival biome (the scrolling walk)

| # | id | file | size (px) | alpha | tile | what it is | where Claude wires it |
|---|---|---|---|---|---|---|---|
| AV-1a | `<biome>_walk_1`…`_4` | `walk/<biome>_1.webp` … `_4.webp` | 1152×768 each | no | x (any panel's right edge joins any panel's left edge) | Four side-on room panels of the biome for the walk, camera straight, floor band from y 560 to 768, at the **same floor height and horizon** in all four. The left and right 48 px of every panel are the **same shared door jamb** (a pilaster in the biome's material), so any order joins. Props only behind the floor band. One hanging-sign bracket at top centre, blank | `SiteVisitScreen` world strip (the prototype's `.room`, which uses stages today) |
| AV-1b | `<biome>_door` | `walk/<biome>_door.webp` | 384×768 | yes | no | The doorway between rooms as a stand-up arch, open, the biome's material, matching the jamb | between days and on secret rooms |
| AV-1c | `<biome>_secret` | `walk/<biome>_secret.webp` | 1152×768 | no | x | The secret room variant: the same jamb, a hidden room (a washroom, a closet, a war room by biome), warm light | the Bullseye room |

- **Biomes:** the 15 of §3.1. Today's six themes, Postal and Kitchen have stages, so their panels are new. Doc 57's seven follow doc 57's batches.
- **Per biome:** 6 files. **15 biomes: 90 files.**
- **Coordinate with doc 56:** its battle scenes are the fight backdrops. These panels are the walk between them, and share their floor band.

### AV-2. Field Agent sprites: both treatments specified; **Tommy picked P-B Mascot**

| # | id | file | size (px) | alpha | tile | what it is | where Claude wires it |
|---|---|---|---|---|---|---|---|
| AV-2 | `agent_<class>_<look>` | `agents/<style>/<class>_<look>.webp` | 1024×256, 4 cells of 256 | yes | no | The agent facing right: cell 0 idle, cells 1–2 a **walk cycle** (contact and passing; the same scale and baseline), cell 3 action (the class's one verb). A visitor lanyard on every agent, blank badge | the walk, the fights, the paper doll (large), the roster |

- **Classes and looks:** 8 classes × looks `a`, `b`, the same identities as today's `characters/<class>_a|b`.
- **`<style>`** is `pa` or `pb`:
  - **P-A "House style"** (doc 51 §8.4): the monster face kit and mitten hands; ivory and cream cloth with ink navy leather; **one class accent** (the doc 51 §9.2 table); gold ≤ 3 accents.
  - **P-B "Mascot"**: rounder and squatter (head 45%); bigger eyes; broad flat shapes (about 110 pieces); loud class colour blocks.
- **Only the picked style is delivered:** 16 files. **Tommy picked P-B** (`20261225-claude-character-pick-001`), so CA-2 delivers `agents/pb/`, following the 18-atlas rollout's fixes (queue item 16: the cleric's cooler accent, the ranger's bow hand clear, readable action poses). The P-A spec stays for the record.
- **The prompt line to add:** "same identity as `characters/<class>_<look>_01.webp`; walking cells: alternate legs, a 6 px bob, the head stays level".

### AV-3. Agent busts and the Chaperone disguise

| # | id | file | size (px) | alpha | tile | what it is | where |
|---|---|---|---|---|---|---|---|
| AV-3a | `bust_<class>_<look>` | `agents/<style>/bust_<class>_<look>.webp` | 256×256 | yes | no | Head and shoulders, the agent's face kit, facing the card centre (doc 51 §9.3) | Album, dossier, share card |
| AV-3b | `chaperone_kit` | `kit/chaperone_kit.webp` | 1024×256, 4 cells | yes | no | Disguise overlays that sit on any monster's head and face: 0 a fake moustache and glasses, 1 a visitor lanyard (blank), 2 a trilby, 3 a clip-on tie | drawn over the crew sprite for the Chaperone |

16 busts + 1 kit = **17 files.**

### AV-4. Event illustrations (vignettes shared by event families)

| # | id | file | size (px) | alpha | tile | what it is | where |
|---|---|---|---|---|---|---|---|
| AV-4 | `event_<id>` | `events/<id>.webp` | 512×384 | no | no | A small papercraft scene in a polaroid window, no people's faces needed. 24 scenes: suggestion box, wellness desk, contract and quill (pacts), rival contractors' table, water cooler, photocopier, fire drill, trust fall, the lift, a leaver's card, raffle drum, printer, two doors, a haunted screen (blank), coffee with a rival, a parcel on a conveyor, a sluice wheel, a law library desk, a tasting table, a vault dial, a server rack with a ticket spike, a whiteboard 2×2 (blank), a headset desk, a golf simulator | the event sheet header (above the choices) |

**24 files.** Each rival's five signatures share its two biome scenes plus one of these.

### AV-5. Card icons

| # | id | file | size (px) | alpha | tile | what it is | where |
|---|---|---|---|---|---|---|---|
| AV-5 | `cards_<n>` | `cards/cards_<n>.webp` | 1024×512, 4×2 cells of 256 | yes | no | Card icons as die-cut stickers (the ui-kit emblem style). Row-major per sheet: **sheet 1** the 8 Mergers (each the evolved skill's fx in teal light plus its catalyst's emblem); **sheets 2–4** the 20 new passives and 4 pacts (§6.2, in table order); **sheet 5** the 8 senior signatures; **sheet 6** the 4 new actives and their 4 evolutions | card art in hands, the build row, the share card |

- **Total:** 6 sheets, 48 icons (44 needed; 4 spare cells left transparent).
- **Do not redraw** the 8 v1 actives (`effects/`) or the v1 passives' stat icons.

### AV-6. CEOs, elites and the Acting CEO

| # | id | file | size (px) | alpha | tile | what it is | where |
|---|---|---|---|---|---|---|---|
| AV-6a | `ceo_<rival>` | `ceos/<rival>.webp` | 1024×512, idle and action in 512 cells, facing left | yes | no | The rival's CEO, matching `directors/crypt.webp` in scale and finish; a demon executive in the rival's colours (§3.1) | the day-30 fight, the dossier, the map pin |
| AV-6b | `ceo_<rival>_bust` | `ceos/<rival>_bust.webp` | 256×256 | yes | no | Bust, facing the card centre | the map pin, the intro card |
| AV-6c | `elite_kit` | `kit/elite_kit.webp` | 1024×256, 4 cells | yes | no | Elite overlays worn by roster monsters: 0 a rosette with ribbons (blank), 1 a manager's lanyard, 2 a clipboard held high, 3 the **Acting CEO** red sash | over any monster sprite for elites and the day-60 boss |

8 CEOs × 2 + 1 kit = **17 files.** Elites use roster monsters plus the kit, so no new elite bodies are needed.

### AV-7. The mode's UI kit

| # | id | file | size (px) | alpha | tile | what it is | where |
|---|---|---|---|---|---|---|---|
| AV-7a | `rival_logos` | `ui/rival_logos.webp` | 1024×512, 4×2 cells | yes | no | Eight rival emblems as die-cut stickers, no letters: Brimstone a mop over a flame, Undertow a parcel on a wave, Ossuary & Quill a skull with a quill, Gildmaw a coin with a dragon tooth, Slagworks an anvil with a cable, Spire a tower over a chart line, Pandemonium a headset with horns, Infernal Holdings a crown on a briefcase | map pins, signs in the walk, the share card, trophies |
| AV-7b | `map_pin_kit` | `ui/map_pin_kit.webp` | 1024×256, 4 cells | yes | no | 0 a paper pin card (blank), 1 a brass push pin, 2 a padlock tag, 3 a red string end | the Competitor Map |
| AV-7c | `intel_icons` | `ui/intel_icons.webp` | 1024×256, 4 cells | yes | no | 0 the **Intel** folder (sky manila with a paperclip), 1 a Keycard, 2 a Shred (a shredder with a strip), 3 a Merger seal (two cards and a wax seal) | currency chip, rewards, the build row |
| AV-7d | `tree_nodes` | `ui/tree_nodes.webp` | 1024×1536, 4×6 cells of 256 | yes | no | 24 node emblems for the Intelligence Division in the talent-icon style (`company/talent_*`), one per §9.2 node in table order | the tree |
| AV-7e | `day_icons` | `ui/day_icons.webp` | 1024×512, 4×2 cells | yes | no | The day track's icons as one set: fight, Lost Property, Break Room, Procurement, Mystery, elite, CEO, secret door | the day track (today mixed stand-ins) |
| AV-7f | `report_kit` | `ui/report_kit.webp` | 1024×512 | yes | no | A kraft share-card frame with a polaroid window (transparent) and a washi strip; the Field Report header (manila with a rival-logo spot) | the share card, the Field Report |

**6 files.**

**AV totals:** 90 + 16 + 17 + 24 + 6 + 17 + 6 = **176 files.** CA-1 is about 30 of them.

### Manifest: `art-source/competitor-library/manifest.json`

```json
{ "schemaVersion": 1,
  "entries": [
    { "id": "sewer_walk_1", "file": "walk/sewer_1.webp", "kind": "surface", "width": 1152, "height": 768, "alpha": false, "tile": "x" },
    { "id": "agent_mage_a", "file": "agents/pa/mage_a.webp", "kind": "sprite", "width": 1024, "height": 256, "alpha": true, "tile": "none", "cells": 4 },
    { "id": "ceo_undertow", "file": "ceos/undertow.webp", "kind": "sprite", "width": 1024, "height": 512, "alpha": true, "tile": "none", "cells": 2 },
    { "id": "card_burnout", "file": "cards/cards_1.webp", "kind": "icon", "cell": 0, "x": 0, "y": 0, "width": 256, "height": 256, "alpha": true, "tile": "none" }
  ] }
```

- **One entry per id;** sheet cells get one entry each:
  - `cards_<n>` as `card_<card id>`;
  - `tree_nodes` as `node_<branch>_<1..6>`;
  - `day_icons` as `day_<kind>`;
  - `rival_logos` as `logo_<rival>`.
- **`kind`** is one of `surface`, `sprite`, `icon`, `kit`, `stand`.

### Validator: `art-source/competitor-library/validate.py`

Model it on `art-source/theme-library/validate.py`. Run it as `python3 -I art-source/competitor-library/validate.py`; it prints `PASS:` on success. It checks:
- the ids, files and sizes; the alpha mode; the 12 px cell margins;
- **every `<biome>_walk_*` panel's left 48 px matches every other panel's right 48 px** (mean absolute difference under 6/255), and the floor band starts within ±6 px of y 560;
- agent sprites: the lowest opaque row in every cell at y 225 ± 3, and no white rim (Claude bakes it);
- character files: the doc 51 §9.4 metrics (gold share ≤ 4%, fill height 0.72–0.76), using `docs/style/character-audit/scripts/`.

### Copy-paste prompts

**Master style** (paste first): use doc 53 §8's master style unchanged, plus this line:
> "Characters follow docs/51_CREATIVE_DIRECTION.md §9 and arrive without a white edge."

**AV-1 walk panel:**
> A side-on papercraft room for the {biome} of a rival demon company's offices, 1152×768, opaque. The camera is straight on. The floor band runs from y 560 to the bottom; the walls and props sit behind it. The left 48 px and right 48 px are the same {material} door jamb, so panels join in any order. A blank hanging-sign bracket at top centre. {biome dressing from doc 53 §8 or doc 57 §2}. No people, no text.

**AV-2 agent** (P-A or P-B):
> The {class} hero "{look}" as a Field Agent, facing right, a 1024×256 sheet of four 256 cells: idle, walk (contact), walk (passing), action ({verb}). The same identity as the attached `characters/{class}_{look}_01.webp`, redrawn in the {P-A house style | P-B mascot} from docs/51 §8.4. A blank visitor lanyard. Feet on y 225. No white outline; transparent background.

**AV-6 CEO:**
> {CEO}, the CEO of {rival}, a demon executive for a papercraft office-satire game. 1024×512: idle and action in two 512 cells, facing left, matching the attached `directors/crypt.webp` in scale and finish. {personality}. Colours: {rival accent}. No text, no white outline.

---

## 16. The engineering plan (after the v1 core loop, doc 54 P1–P4)

| Phase | Scope | Effort | Engine change |
|---|---|---|---|
| **P5 Campaign and rivals** | `siteVisitRivals.ts` (8 rivals, leanings, premises per day half, dossier stars); the Competitor Map tab and dossier sheet; CEO phases as chained fights; elite traits; the Nemesis day-20 rule; the C1 chapter step; save fields | 5–6 days | none |
| **P6 Event library** | the event schema (JSON in `src/v04/content/siteVisitEvents.json`), the op interpreter, conditions, once-per-visit, the pool weights and rare pity, Bullseye secret rooms and Keycards; 91 events; tests (every op, every event resolves, odds sum to 1, determinism) | 6–7 days | none |
| **P7 Build v2** | 77 cards as data, sets, Merger proposals and the merge scene, Shred, the second pin, the Epic pity meter, Auto-pick presets; **engine:** 4 new `SkillId`s, a `marked` status and a per-skill cadence override in `BattleMods.skills` (the three optional additions) | 7–9 days | small, optional |
| **P8 Field Agents** | the roster and recruit flow from Case Files and the Exit Interview, perks, Seniority milestones, Training Records, the Field Kit items, paper doll, merge and Auto-equip, the Chaperone (a second crew `Combatant`), the Album | 6–7 days | none |
| **P9 Meta** | Intel, the Intelligence Division tab and its 24 nodes; the Liaison hooks into the main game (Renovate shapes, trophies, Market Intelligence, Nemesis intel); the gold cap (C2); Market Research briefs and trays; Contract Terms | 5–6 days | none |
| **P10 UX and Overtime** | the mode chip and pop-over, Watch mode, skip-to-choice, the Field Report v2 (timeline, best moment, count-ups), the share card renderer (canvas, 1080×1350), Overtime milestones, the Hall of Records, the notes ticker (the M1 fix), reduced motion | 4–5 days | none |
| **P11 Art integration** | per CA batch: process, bake edges, wire panels, agents, CEOs, icons; the CSS stand-ins stay as fallbacks | 3–4 days over the batches | none |
| QA (Codex, if assigned) | sim guards §14.4; P7–P9 model additions (§14.3); contract review; phone smoke at 390×844 | 3–4 days | — |

- **Total:** about **35–45 engineering days** plus QA.
- **Order:** P5 and P6 first; they are what Tommy will feel most ("more diversity").

**Saves:**
- All new fields are optional, with a repair on load (the `nemesis` and `boardMeeting` pattern).
- `siteVisits` gains `agents` (id, class, look, personality, seniority days, training, kit, chaperone), `intel`, `tree`, `stars`, `best`, `briefs` (trays and progress) and `album`.
- The in-progress visit adds the event state and the merger flags.
- Target: under 6 KB.

**Streams** (v1 §9.3 plus):
- `'sv-event:' + day`, `'sv-kit:' + day + ':' + n` and `'sv-rare:' + visit`;
- the weekly brief seed `createRng(weekNumber, 'sv-industry')`.
- Speed and skip never change a result.

**Risks:**
1. CEO phases by HP threshold need either a `phaseAt` stop in `simulateBattle` or a mode-side split. The lead picks.
2. Workplace Incidents were built for the crew-vs-party side order. Check `heroes` and `crew` in `fireIncident` before enabling them for the boardroom rule.
3. The Chaperone as a second crew unit changes the target-selection mix. The sim must include it (§14.3).

---

## 17. Ethics and the charter review

### 17.1 Priya's rules

| Rule | v2 |
|---|---|
| 1. Nothing expires that you've earned | Intel, Field Kit, agents, stars, briefs in the tray and their rewards, vouchers, a visit in progress: none expire |
| 2. Nothing is lost for being away | Brief trays stop filling when full; the voucher clock stops when full (v1); no streaks; Overtime waits on its day |
| 3. Every timer waits for you | Only the voucher clock and the brief trays, and both wait |
| 4. No reward is gated on other people | All solo. The weekly Industry Report is a shared seed with no ranking; sharing is optional |
| 5. The game tells you when it's a good time to stop | The Field Report is a hard stop with a stop cue; Watch mode never chains a second visit |

Also:
- nothing is sold;
- speed is free;
- rerolls and Shreds are never sold;
- pity is visible (the Epic meter, rare events);
- Auto never signs pacts or spends Red Tape;
- losing costs nothing;
- **no PvP, no leaderboards, no energy.**

### 17.2 The charter checklist (doc 51 §7), on the v2 prototype

| # | Item | Result |
|---|---|---|
| T1 | Papercraft materials | **Pass:** kraft, manila, blueprint, lined paper, stamps, polaroids, the game's art |
| T2 | Infernal layer | **Pass:** basalt chrome, ember actions, the infernal company map |
| T3 | Colour roles | **Pass:** tomato is the main action and the elite; teal the agent's HP, mergers and help; mustard loot, gold and Auto; plum foes' HP and bosses; sky the agent's level and Intel (the proposed hero faction colour, §9.2) |
| T4 | Type | **Pass:** Anton only for titles and numbers; Nunito body ≥ 12 px. v1's hand-lettered notes are fixed (C9) |
| T5 | Art rules | **Pass with notes:** all art is the game's own; CEO stand-ins are roster monsters until AV-6 |
| M-a | Scene share | **Fail on the Site Visit (45%)**, as in v1. Fix proposed (§13.7) |
| M-b | HUD | **Pass:** the HUD is 96 px (two lines). v1 has the same; M2 says 56 px, so a **note** for the build |
| M-c | One primary action | **Pass:** Next day / Choose an agent / Send / Spend Intel, tomato, in the bottom 30% |
| M-d | Modes as pop-overs | **Pass:** one chip and a pop-over (C10) |
| M-e | Targets and text | **Pass:** runtime audit 0 / 0 on every screen |
| M-f | Bulk | **Pass in design:** Field Kit Merge all and Auto-equip best (§5.4); not prototyped |
| M-g | Direct manipulation | n/a (no placement); the tap fallback is the only form |
| M-h | Visible progress | **Pass:** the campaign bar, Seniority bar, brief bars, the day track with the next elite or CEO |
| V-a | Copy voice | **Pass:** verbs with objects, numbers first, one joke per sheet in the sub-line; every line marked draft |
| E-a | Ethics | **Pass** (§17.1) |
| B | Betterment | **B2 clarity:** odds on every choice, traits on intro cards, the next goal always on the track. **B3 delight:** the Merger stamp, the Bullseye door, the best moment. **B4 time:** skip to the next choice, Watch mode. **B6 control:** presets, Shred, pins. None worse |
| R | Reduced motion and a11y | **Pass:** every motion has a still version (§13.4); keyboard 1–3, Space, A |
| X | Missed opportunity | Loop Hero's tile transformations could become a Phase-4 "Benchmarking" twist: your own floor plan changes the rival's rooms (doc 54 §7.4) |

---

## 18. Decisions for Tommy

1. **The campaign:** eight rival firms in the order of §3.1, each pairing two of our dungeons, with a CEO on day 30. The rivals' names and CEOs are drafts for the narrative owner. Do you want the optional chapter-8 twist (Infernal Holdings owns everyone, maybe you)?
2. **The v1 changes in §1.2:**
   - the gentler chapter step (C1) and the **1.25 RE expense-claim cap** (C2) are what keep the campaign fair and the gold below a raid;
   - the Mystery pool (C3), CEOs (C4), the Nemesis rule (C5), Shred (C6), the roster (C7), the meta (C8), the fixed day-15 Lost Property (C11) and two charter fixes (C9, C10).
3. **The Field Agents:** a roster of 16 with perks, the Field Kit paper doll and the **Chaperone**, one of your crew in a fake moustache.
4. **Mergers and Acquisitions** as the synergy evolution, and the 77-card pool.
5. **The Intelligence Division**, with a Liaison branch that touches the main game only through board shapes, trophies, information and Nemesis intel. **Never gold.**
6. **Overtime milestones**, the local-only Hall of Records, Contract Terms, and Market Research briefs that never expire.
7. **Order of work:** P5 (rivals) and P6 (events) first, after the v1 core loop ships.
8. **The art:** CA-1 (the UI kit, Undertow's panels and CEO, the Merger icons) can go to ChatGPT now. The agent sprites (CA-2) follow the P-B rollout.
