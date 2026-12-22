# Dungeon Architect v0.5 — Raid Board design

**Decision:** DEC-038 (Tommy, 2026-12-22), building on v0.4 Monster Crew (DEC-037). Rules marked *(Claude call)* are proposals inside Tommy's direction; numbers are tuning targets checked by the economy simulator.

## 1. The game in one paragraph
You run a dungeon corporation. Each **raid** is one **story party** of adventurers (a rogue, a paladin and a mage after a stolen holy expense report; a barbarian who refuses to work with anyone; four bards looking for good acoustics) circling your dungeon's **board**, Monopoly GO style. You roll their die; they land on your monster rooms, traps and treasure, and on their own campfires and shrines. Between landings you build and upgrade rooms and give your monsters new elemental skills. A **boss alarm** fills with every roll: after enough turns the party is pulled into your **mini-boss**, later your **mid-boss**, and finally the **final boss** at the Dungeon Heart. If the heroes win, they loot you: a cut of your gold and one treasure. If your monsters win, you loot them: all their gear, gold and souls, which equips your monsters and feeds the Blacksmith. Clear enough parties and the dungeon is yours: the next dungeon opens, and you hire a manager to run the old one for passive income. Dungeons never run out.

## 2. Why (Tommy, 2026-12-22)
- v0.4's shift was too short and felt text-based. He wants a game board.
- He wants an RPG feel: **one party at a time**, a party that actually makes it through several rooms, heroes with their own events (healing), and each party unique with a reason to be there.
- Bosses come after a number of rolls: mini-boss, then mid-boss, then final boss.
- If the heroes win, they loot the dungeon (one treasure plus gold). If the villains win, they loot the adventurers.
- Monsters equip looted gear (the Blacksmith stays).
- Near-endless levels; parties per dungeon grow on a curve; managers auto-run cleared dungeons for passive income, and those dungeons can be improved.
- More roguelite variety: throwing stars, fire, lightning, ice.

## 3. Pillars
1. **Every raid is a story.** A named party with a reason, banter and an ending.
2. **The board is the dungeon.** Every tile is something you built or something they found; you watch them walk it.
3. **Attrition, not waves.** Damage on the party carries across the whole raid; your traps and rooms wear them down before the bosses.
4. **Number go up, everywhere, forever.** Company, monsters, gear, rooms, dungeons, managers.
5. **Everything earned is kept.** A lost raid costs some gold and a treasure, never your progress.

## 4. Non-goals (v0.5)
- No real-money purchases, energy timers or ads (DEC-019).
- Investor prestige, plus side businesses that aren't dungeons, are designed later.
- A separate daily dice board is dropped: the raid board *is* the dice board *(Claude call)*.

## 5. Structure

```
Company map ─▶ pick a dungeon ─▶ RAID (one story party on the board) ─▶ outcome: loot them / they loot you
     ▲                                                                              │
     └── Tavern · Crew & stations · Company attributes · Blacksmith · Managers ◀────┘
```

### 5.1 Dungeons
- Dungeons are numbered 1, 2, 3, … with themes cycling through a theme list (Basement, Crypt Annex, Vault, Sewer Services, Foundry, Arcane Tower, then repeats with "Annex II" suffixes) *(Claude call)*.
- **Parties to clear dungeon n:** `P(n) = round(5 × 1.25^(n−1))` (5, 6, 8, 10, 12, 15, 19, 24, 30, …).
- Within a dungeon, raids are numbered 1…P(n). **Raid 1 and raid P(n) are authored story parties**; the last is the dungeon's **champion party**. Authored dungeons (1–3) also have authored mid-raids where written content exists. Every other raid is a **generated party** with a generated reason (section 6.3).
- Difficulty: party power scales with dungeon number and raid number (`base × 1.25^(n−1) × (1 + 0.06 × (raid−1))`, tuned by simulator).
- **Clearing a dungeon** (winning its final raid) unlocks the next dungeon and its manager slot.
- A cleared dungeon can be **replayed**: random generated parties at that dungeon's final difficulty, for loot and XP.

### 5.2 Managers and passive income
- Each cleared dungeon can hire one **manager** (a named monster executive; gold cost on a rising curve).
- A managed dungeon earns per hour: gold, souls, monster XP for its stationed monsters, and a small chance of gear. The rate scales with the dungeon number and the **dungeon level**.
- **Dungeon improvement** is the board itself: managed income scales with the dungeon's **total room and trap levels** and its stationed monsters' power, with ×2 income milestones every 25 total levels (AdVenture Capitalist style) *(Claude call, builder check: there is no separate income-only "dungeon level")*.
- Earnings accrue offline up to a cap (8 h at the start; raised by company rank) and are claimed on the company map.
- A dungeon must be cleared before it can be managed.

## 6. The raid

### 6.1 Board
- A loop of tiles around the dungeon, **24 tiles for dungeon 1**, growing by 2 per dungeon to a maximum of 40 *(Claude call)*.
- Tile 0 is **START / Ticket Booth**: each time the party passes it, the company earns ticket revenue and the party gains +5% power ("experience").
- The player sees the whole loop (scrolling, portrait). The party token is a stack of hero portraits.
- **Rolling:** one roll per turn. The player taps **Roll** for the party (or turns on auto-roll); the die is a D6. The tiles each result would reach are highlighted before the roll.
- **Boss alarm:** a meter fills by 1 per turn. At turn A1 the party is pulled to the **mini-boss**, at A2 to the **mid-boss**, at A3 to the **final boss**. Targets: dungeon 1 is 6 / 12 / 18; +1 per gate every two dungeons, to a maximum of 12 / 24 / 36 *(Claude call)*. After each boss fight the party returns to where it was on the loop.
- A raid targets 10–15 minutes at normal speed.

### 6.2 Tiles
| Tile | Who it helps | Effect |
|---|---|---|
| **Minion room** | you | Team battle against the monsters stationed there (1–3 slots). Party and monster HP carry over. Knocked-out monsters stay down until the raid ends. A room whose monsters are all down is empty for the rest of the raid. |
| **Trap** | you | Fires automatically: spikes (damage), fire jet (burn), ice floor (freeze chance), lightning rod (shock), poison gas (poison), net (skip turn). Traps level up. |
| **Treasure vault** | them | They grab gold from this raid's pot (a "loot sack" they carry). If you win, you get it back with interest. |
| **Campfire** | them | Party heals 25% and revives one downed hero at 30%. |
| **Shrine** | them | A party buff for the rest of the raid (attack, defence, speed or luck). |
| **Build tile** | you | A free pick of 1 of 3: add a trap to an empty tile, upgrade a room or trap, or fortify the next boss for this raid. Traps and upgrades **persist** in this dungeon. |
| **Card shrine** | you | Pick 1 of 3 run cards (section 7) for your monsters. |
| **Memo** | either | A corporate event with a choice and a cost; 50/50 tilt (e.g. "Union break", "Health & safety inspection"). |
| **Empty corridor** | — | Nothing happens (build tiles can fill it). |

- **The board persists per dungeon** *(Claude call, builder check)*. Traps added and rooms or traps upgraded, whether through build tiles or the between-raid **Build screen** (gold), stay for every later raid in that dungeon. Boss fortifications from build tiles last only for the current raid. The board *is* your dungeon, and it gets stronger as you invest.
- **Room and trap levels** (1–∞, gold cost on a rising curve per item) raise damage, guard slots (rooms: 2 slots at level 5, 3 at level 15) and status strength. Difficulty assumes a reasonably invested board; the simulator models gold spent on the board.
- Starting layout comes from the dungeon template: roughly 6 minion rooms, 4 traps, 2 vaults, 2 campfires, 2 shrines, 3 build tiles, 3 card shrines, 2 memos, and the rest empty. Generated per dungeon with seeded variation.
- **Stationing is per dungeon** *(Claude call, builder check)*. Each dungeon keeps its own assignment, and a monster guards **one dungeon at a time**: moving it to another dungeon removes it from the first. A managed dungeon runs on the monsters stationed there, so staffing several dungeons needs a growing roster (the tavern's job).
- **Slots:** a minion room starts with 1 slot; room upgrades raise it to 2 and then 3. Boss rooms start at 2 (mini-boss), 3 (mid-boss) and 3 (final boss), and grow by +1 each at ranks 2, 5 and 8 to a maximum of 5. There is no other global crew cap; the old `CREW_SLOTS` is retired. Empty rooms are allowed: the party walks through unopposed.
- Unassigned monsters sit in the **break room** (the roster).

### 6.3 The party
- 1–4 heroes, with class (8 classes now, more later), personality, level, gear and a portrait. Composition comes from authored stories or generated templates. Joke compositions are allowed and encouraged: a solo barbarian, an all-bard band, three clerics who refuse to fight.
- **Reason:** authored parties have a written goal, intro, mid-raid lines, victory line and defeat line. Generated parties combine a **who** template ("A disgraced knight and her accountant", "Four interns from a rival dungeon") with a **why** template ("…seeking the Lost Stapler of Destiny", "…on a team-building retreat") and pick lines from personality bark pools.
- **Hero HP and status persist for the whole raid**; a downed hero stays down unless a campfire or cleric revives them. **The party is defeated when every hero is down.**
- Heroes carry **gear** (visible, with rarity) and **gold**. Better parties carry better gear.

### 6.4 Outcomes
- **You win** (the party is wiped in any room or boss fight): you loot everything — every hero's gear into the inventory, the whole prize pot including the loot sack, their own gold, and souls by hero count and level. Party XP goes to every monster that fought. The raid counts toward clearing the dungeon.
- **The raid prize pot:** each raid has a gold pot (the gold you earn by winning it). Vault landings let the heroes stuff part of that pot into their **loot sack**; the pot never draws on banked gold *(Claude call, builder check)*.
- **They win** (they beat the final boss): they keep their loot sack (pot gold only) and loot you — **15% of your banked gold** (capped at a scaling amount) and **one treasure item** (the highest-value item that is neither equipped nor locked; nothing if there is none). Monsters still keep the XP they earned. The raid does not count toward the clear; the next raid is the same story party again.
- Leaving mid-raid counts as a loss without the theft *(Claude call: prevents quit-scumming while staying fair)*.

## 7. Roguelite layer (run cards)
- Card shrines (and a free pick after each boss fight) offer 1 of 3 cards. Cards last for the raid.
- **Skill cards** give **every stationed monster** a new attack that fires every Nth action. Picking the same skill again levels it up (1–5); at level 5 it **evolves**:

| Skill | Element | Effect | Evolution at level 5 |
|---|---|---|---|
| Throwing Stars | physical | 2 hits (+1 per level) on random heroes | Hazard Pay Stars: hits bleed |
| Fireball | fire | big hit plus **burn** (damage over time) | Inferno: splashes adjacent heroes |
| Chain Lightning | shock | jumps to 2 heroes (+1 per level) | Storm Front: **shock** ignores defence |
| Ice Shard | ice | hit with a chance to **freeze** (skip a turn) | Glacier: freezes the whole party once per fight |
| Poison Cloud | poison | **poison** on all heroes | Toxic Workplace: poison stacks |
| Meteor | fire | huge hit on everyone every 6th action | Extinction Event: also stuns |
| Paper Cut | physical | many tiny hits with **bleed** | Thousand Cuts |
| Arcane Memo | magic | ignores resistance | Mandatory Reading: −20% hero attack |

- **Element combos:** burn + ice → **shatter** (bonus damage); shock on a poisoned or frozen hero chains to one more hero; bleed + any crit → double bleed.
- **Stat cards** (the existing v0.4 cards) remain in the pool.
- Heroes can have elemental resistances by class (a mage resists fire, a paladin shock…), shown on the hero card.

## 8. Carried over from v0.4 (unchanged unless noted)
- Team battle engine, monster specials, crew stats, company attributes (compounding), ranks, souls fine-tuning, monster XP and levels, gear, rarities, gear levels 1–100, merges, the Blacksmith (opens at Manager), tavern, saves (new schema version), ChatGPT content and art.
- Changes:
  - Promotion's performance review requires a **total number of raids won** instead of a floor: rank 1→2 needs 1, 2→3 needs 3, then 6, 10, 15, 22, 30, 40, 52, 66, 82 *(Claude call, builder check: keeps the Blacksmith at 1.5–3 h)*.
  - **Rank unlocks (v0.5):** 2 soul fine-tuning and +1 boss slots; 3 Blacksmith; 4 offline income cap 12 h and auto-roll speed-up; 5 +1 boss slots and rare tavern hires; 6 a second manager perk slot; 7 Absurd-tier drops from champion parties; 8 +1 boss slots and investor prestige (designed later); 9 Absurd merges; 10–12 bigger multipliers. Managers unlock per dungeon on clear; v0.4's Unpaid Overtime is folded into managers; the "Board" unlock is gone because the board is the core.
  - Gear drops move to the raid outcome: the whole party's gear on a win.
  - Floors and waves are removed.

## 9. Economy and pacing targets (simulator, cumulative active play)
| Milestone | Target |
|---|---|
| First raid won | within 15 minutes |
| Dungeon 1 cleared (5 raids) | 1–2 h |
| Dungeon 2 cleared | 3–5 h |
| Rank 3 / Blacksmith | 1.5–3 h |
| Dungeon 5 cleared | 15–25 h |
| Rank 8 | 40–70 h |
- Passive income should be roughly 20–40% of active income per hour of play once three dungeons are managed.

## 10. Presentation
- Tabs: **Dungeons** (company map and the raid board) · **Crew** (monsters, gear, stations) · **Company** (attributes, ranks, souls) · **Blacksmith** · **Tavern**.
- **Raid screen:**
  - The board fills the top two thirds.
  - A party panel shows portraits, HP bars, status icons, carried gold and the reason line.
  - A boss alarm meter.
  - The Roll button and dice.
  - Room fights open the existing battle theatre (one beat per action, fixed slots).
- Party intro card at the start of a raid (portraits plus reason). Win/lose loot ceremony (gear pours into your vault, or a hero runs off with your treasure).
- **Company map:** dungeon cards with progress (raids won / needed), manager, level and income.

## 11. Content contract (ChatGPT writes text and art; Claude owns mechanics)
Fixed IDs:
- Tiles: `start`, `minion_room`, `trap`, `vault`, `campfire`, `shrine`, `build`, `card_shrine`, `memo`, `corridor`.
- Traps: `spikes`, `fire_jet`, `ice_floor`, `lightning_rod`, `poison_gas`, `net`.
- Skills: `throwing_stars`, `fireball`, `chain_lightning`, `ice_shard`, `poison_cloud`, `meteor`, `paper_cut`, `arcane_memo`.
- Statuses: `burn`, `freeze`, `shock`, `poison`, `bleed`.
- Dungeon themes: `basement`, `crypt`, `vault`, `sewer`, `foundry`, `tower`.

ChatGPT delivers:
- Authored story parties for dungeons 1–3 (at least raids 1 and P(n) for each, more if possible).
- Generated-party who/why templates.
- Hero bark pools.
- Memo events.
- Skill names and flavour.
- Manager names.
- Dungeon theme text.
- Art: tiles, traps, skill effects, statuses, board backgrounds per theme, the company map, boss-room backgrounds, extra hero portraits.
- Exact schema in docs/21_V05_WORK_SPLIT_AND_CHATGPT_PROMPT.md.

## 12. Engineering approach
- Build on src/v04 (rename later if useful). New engine modules: `dungeon.ts` (dungeons, curve, managers, levels, passive income), `board.ts` (loop, tiles, building), `raid.ts` (raid state machine: rolls, landings, alarm, boss gates, outcomes, persistent party/monster HP), `party.ts` extended (story and generated parties, gear, reasons), `skills.ts` (skills, levels, evolutions, statuses, combos in battle).
- The battle engine gains persistent HP inputs and outputs (already supported for the crew; added for heroes), status effects (burn, freeze, shock, bleed) and skill triggers.
- Saves: schema 2 with migration from v0.4. Keep the company (rank, attributes, souls, monsters, gear, gold); clear floor progress; an in-progress v0.4 shift is ended and its earnings kept.
- Tests: board determinism, alarm gates, tile effects, persistent HP, both outcomes (theft never takes equipped or locked items), the clear curve, manager income and offline cap, skill levels and combos, save migration, content validation, and the simulator pacing targets above.

## 13. Approaches considered
1. **Evolve v0.4 into v0.5 (chosen):** everything Tommy likes about v0.4 carries over; the new raid layer sits on the proven battle engine.
2. Start a fresh engine around the board. Rejected: it throws away tested systems and art for no gain.
3. Keep v0.4 shifts and add the board as a separate mode. Rejected: two cores competing is the old two-maps problem.

## 14. As built (tuning after simulation, 2026-12-22)
The simulator (src/v04/engine/simulate.ts, tests/v05-economy.test.ts) moved several numbers; `src/v04/engine/data05.ts` is the source of truth.
- Boss alarm gates start at **8 / 16 / 24** turns (not 6/12/18): longer raids, still capped at 12/24/36.
- Hero power: `heroBase 1.6 × dungeonPower 1.9^(n−1) × (1 + 0.08 × (raid−1))`; HP ×2.2 (attrition over burst); small parties get the size bonus fully on HP and square-rooted on damage; champions ×1.15; the very first raid ×0.45 (tutorial).
- Board for dungeon 1: 5 minion rooms, 3 traps, 2 vaults, 2 campfires, 2 shrines, 3 build sites, 3 card shrines, 2 memos, 1 corridor; bigger boards add rooms, traps and corridors.
- Losses: theft capped at one raid pot; consolation gold per hero downed (12% of the pot each); replays run at 70% of a dungeon's top difficulty.
- Stacked bard haste is split between bards; two free tavern hires; hire growth 1.45; attribute rank step 1.6; manager income base 200/h.
- Pacing (pace-a): first win 0.23 h, dungeon 1 1.36 h, rank 3 2.7 h, dungeon 5 ≈ 8.7 h (target 15–25 h: known gap), dungeon 10 ≈ 24 h.
- Not yet built from §8: Absurd-tier drops from champion parties at rank 7 (absurd drop weight is 0; Absurd comes only from merges).

## 15. Pacing fix and proposed prestige (Tommy, 2026-12-22)
**Finding (Tommy):** raids to clear grew as 5 × 1.25^(n−1) without limit; dungeon 100 needed ~19.6 billion raids, a hidden wall.

**Implemented:**
- Raids to clear are 5, 6, 8, 10, then **capped at 10** (dungeon 100 ≈ 990 raids in total).
- Depth comes from **escalating difficulty**: each dungeon is `dungeonPower` 2.0× harder, and that step grows by `dungeonEscalation` 1.15 per dungeon, so the curve eventually outruns player compounding.
- **Overtime enrage:** from the 60th action of any battle, damage ×1.5 and healing ×0.5, so sustain parties (three clerics) can't stall a fight into a free win.
- **Dungeon 1 on-ramp:** party strength runs 45%, 60%, 70%, 80%, then an 85% champion; small-party HP bonus 2.3/1.45/1.15/1.
- **Simulated pacing:**
  - first win 3 min; dungeon 1 0.7 h; rank 3 2.0 h; dungeon 5 10 h; dungeon 10 24 h; dungeon 14 29 h;
  - each later dungeon takes ~1.5–2.5 h and slows as escalation bites.

**Proposed: Investor Buyout (repeatable prestige) — awaiting Tommy's approval.**
- **Unlock:** clear dungeon 8 (≈ 20 h). The company map then shows "Sell to investors".
- **Reward:** Investor Shares = floor((deepest dungeon cleared − 5)^2.2). Each share gives +2% gold, XP and monster stats, permanently. Shares stack across buyouts. Deeper runs give disproportionately more, so every buyout is worth pushing.
- **Resets:**
  - gold, company attributes and rank;
  - dungeons (back to dungeon 1, boards rebuilt at level 1);
  - managers;
  - monster levels.
- **Keeps:**
  - every monster, with its identity, gear and personality (your named crew persists);
  - the inventory;
  - soul fine-tuning levels and souls;
  - shares and lifetime stats (the archivist's hall of fame).
- **Loop:** the first run walls around dungeon 12–15. With shares the next run blows through early dungeons in minutes, then pushes deeper. That is AdVenture Capitalist's angel loop on Capybara Go's chapters.
- **Open questions for Tommy:**
  1. Do monsters reset to level 1 or keep levels? Resetting is more "prestige".
  2. Do souls reset? I propose keeping them.
  3. Should gear levels reset? I propose keeping them, since gear is the collection.
