# 107 — Shared progression (M5): the roster engine's first slice

H1, 1 January 2027 (fh-h1-023). The lead's brief:
- one roster across modes;
- training (DA-028), evolution (DA-030), the Blacksmith, recruitment, and inheritance (one slot, DA-031);
- one small API, with adapters for Defense, Expeditions and the Guild;
- each mode's own save readable, and the roster on its own key;
- docs/103 L-05 (one adventure Gold wallet) and L-06 (one hero level; no XP for content more than 5 levels below).

It's engine only, in `src/roster/`, with no shell. The modes' shells don't read it yet. Wiring each mode to it is each shell's step; the adapters are ready.

## What's in it

- **One wallet (L-05).** `deposit(r, { source, id, gold, materials })` pays in once per `source:id`. There's no Revenue field: Enterprise stays separate (DA-013).
- **One curve (L-06).** The curve is Defense's and the Guild's: level n needs 10·n(n−1)/2 XP. `grantXp(r, id, xp, contentLevel)` pays nothing when the content is more than 5 levels below the unit.
- **Training (DESIGN §6.4, DA-028/029).** It's shared per faction (hero, monster).
  - Ten upgrades a track a cycle; completing all three gives +5% once and resets the counters. Rank r needs r cycles, then the faction promotes.
  - +1% per upgrade. The price is 50 × 1.03^bought (L-10, re-ruled).
  - A recruit gets the faction's training the moment it joins, because the bonus is read from the faction.
- **Jobs and mastery (DA-027, 031).** `switchJob` works freely outside runs, and level and mastery are kept. `grantMastery` adds XP per job.
- **Inheritance (DA-031).** One slot, `setInherit(r, id, job)`, filled from a job with ≥ 36 mastery XP (Expedition rank 3). For monsters, the slot takes an unlocked form.
- **Evolution (DA-030).** `EVOLUTIONS` holds branches per species: slime to magma or frost, goblin to brute or scout, imp to hexer. `evolve` unlocks a form at its level (and material, if it has one). `switchForm` moves freely among unlocked forms, and null is the base form.
- **Blacksmith (DA-008, DA-040, DESIGN §9).**
  - Item definitions (`GEAR_DEFS`) are separate from instances (`GearItem`: uid, level, grade, owner, locked, from).
  - `bankGear` takes the Expedition's boss drops, once per trip, day and id.
  - `craft` makes recipes from the Guild's materials; the thread cloak takes 3 thread and 150 Gold.
  - `levelGear` costs 70 × 1.10^tier (L-09). `mergeGear` merges two of the same id and grade into the next grade; equipped or locked items are protected.
  - `equip` and `unequip` respect faction and slot. There's no durability.
- **Recruitment (DESIGN §10.2; docs/103 q11).**
  - A seeded hiring board of 4 procedural recruits, two heroes for every monster, with role titles, no names and a rarity.
  - `hire` costs the rarity's fee (L-11), and the hired slot redraws.
  - L-15 (fh-h1-033) replaces the free refresh:
    - The roster holds at most 12 heroes and 12 monsters. Hiring past the cap is refused with "Roster full.".
    - `refreshBoard(r, now)` costs 100 Gold. It is free once a UTC day, by the real clock, when no candidate on the board can be hired, meaning none is affordable with its faction below the cap.
    - Without a time, a refresh is paid, and a clock set back never frees a second one.
    - `rosterView(r, now)` adds `refresh { price, free, affordable }` and `full { hero, monster }`.
- **The API for the modes** (`src/roster/api.ts`). `unitView(r, id)` gives level, class or kind, job or form, inherit and gear. `statModsOf(r, id)` gives training and form percents plus flat gear stats, for a combat adapter to apply.
- **Adapters** (`src/roster/adapters`):
  - Defense: `crewFromRoster(r)` and `settleShift(r, shift)`. Gold and ore go to the wallet; XP goes to each crew member by the shift's per-kind ledger; content level is lap + threat.
  - Expeditions: `travelerFromRoster(r, heroId)` gives the traveler, job and rank. `settleTrip(r, trip)` pays Gold, banks the boss gear, adds the job's mastery, and adds shared XP at 1 per mastery point (L-06a); content level is the destination's foe level on the day reached.
  - Guild: `adventurersFromRoster(r, plans)` and `settleGuild(r, guild)`. The last return's Gold and materials go to the wallet, and its XP to each member; content level is the grotto or endless level at the deepest floor.
- **Save.** `readRoster` on `da:roster:1` never throws. Each mode's own save (shift, expedition, guild, enterprise) is untouched and still readable alone.

## The shell API for K1 (`src/roster/shell.ts`, fh-h1-027)

- **One action type, `RosterAction`:** hire, refresh, train, equip, unequip, levelGear, merge, craft, evolve, form, job, inherit.
- **`applyRoster(r, a)`** returns `{ ok: true, state }`, or `{ ok: false, state, reason }` with the state untouched and a reason in plain words ("Not enough Gold.", "That gear doesn't fit.", "Not ready to evolve.", "Master that job further first.").
- **`rosterView(r)`** is everything a roster screen reads:
  - the wallet and materials;
  - hero cards: level, XP to next level, rarity, gear by slot with its stats and upgrade price, total stat mods, jobs with mastery and inherit eligibility;
  - monster cards: forms, and each evolution with its level and readiness;
  - faction training: counts, price, affordability, bonus;
  - the hiring board;
  - the Blacksmith: unequipped items, and recipes with affordability.
- **`loadRoster(kv, seed)` and `saveRoster(kv, r)`** on `da:roster:1`. A broken save loads a new roster and names the failure, as Defense does.
- **`settleAll(r, { shift, trip, guild })`** banks each finished report once (fh-h1-028).
- **`prepFromRoster(r)`** gives each mode's prep: `defenseCrew`, `traveler(heroId)` with `travelerMaxHp(heroId)`, and `guildRoster`.

## L-13 and S5's actions (fh-h1-030)

- **L-13:** gear stats grow 30% of base per tier (`BLACKSMITH.perLevel` 0.1 → 0.3). S5's Blacksmith test now expects 2 → 2.6 at tier 2.
- **`rosterActions(get, set)`** gives S5's `RosterActions`: upgrade, merge, equip, train, evolve and switchForm, each returning whether it happened, over `applyRoster`.

## The lead's L-08 to L-11 (Q2's wallet model; fh-h1-024)

- **L-08.** Expedition Gold ×0.75: treasure and battle are ×0.75 (rounded), the boss pays 54, the clear 110. With endless at 8 + 3f, Q2's cross-mode guard (`tests/crossMode-balance.test.ts`, now landed) passes: no mode pays more than 1.5× another's Gold per hour at level 5.
- **L-09.** Every unit wears three pieces (weapon, armor, trinket), and a recruit arrives with starter pieces at tier 1. An item's level is its tier. Reaching tier t costs 70 × 1.10^t Gold, and tier 1 comes free with the recruit, so the first upgrade (to tier 2) costs 85. fh-h1-026 briefly priced tier t at the upgrade from t; fh-h1-028 restores the original on the lead's ruling.
- **L-10 (re-ruled, fh-h1-026).** DA-028's stat tracks at 50 × 1.03^bought per faction: cycle 1 (30 upgrades) costs about 2.4k Gold, the first 60 about 8.2k. It's fitted to the 20% budget. `goldPerXp` and `levelValue` remain, as the budget's yardstick.
- **L-11.** Recruit fees are flat by rarity: common free, uncommon 1,200, rare 2,500, epic 5,000. The board's odds are 60 / 25 / 11 / 4%. Rarity adds 0 / 5 / 10 / 15% to HP, attack and defence (`statModsOf`); the lead approved the edge.
- **L-06a (fh-h1-026).** A trip pays 1 shared hero XP per mastery point (Q2: 4 was about 3.3× the other modes' XP per hour).

## Small decisions (the lead asked me to decide and log them)

1. **Hero ids** are `h1`…`h4`: knight as vanguard, rogue as duelist, mage as stormcaller, cleric as warden. **Monster ids** are `m1`…`m3`: goblin, slime, imp, the Defense starter crew.
2. **Defense XP** stays per kind in the shift's ledger. The adapter applies it to the crew member of that kind, so the engine needs no change.
3. **Expedition XP.** A trip's mastery XP also levels the hero, at 1 shared-curve XP per mastery point (L-06a).
4. **The Guild's own `gold` and `materials`** become a local tally once the shell banks returns through `settleGuild`. The wallet is the roster's (L-05).
5. **Stat mods in combat (fh-h1-025).** Each combat adapter takes them optionally, so the plain ports and every sim are unchanged:
   - `shiftCombatWith(modsOf)`, `expeditionCombatWith(modsOf)`, `guildCombatWith(modsOf)`;
   - the max-HP helpers take the same mods: `crewMaxHp(kind, level, mods)`, `travelerMaxHp(t, gifts, mods)`, `heroMaxHp(classId, level, mods)`;
   - `modsFrom(r)` is the roster's lookup; `crewFromRoster` and `travelerMaxHpFrom(r, heroId)` use it;
   - `applyStatMods` adds flat first, then percent;
   - a shell that plays from the roster passes `modsFrom(roster)` to the port.
6. **Training, Blacksmith and recruit prices** follow L-09 to L-11 (above).

## Open

- Re-tuning once the shells play from the roster (the ports take the mods; Q2's sims can pass `modsFrom`).
- Secret evolutions and evolution materials.
- Reincarnation (DA-033).
- The gear drop mix from the Guild.
- The Compendium (DA-032).

- fh-h1-039 (K1's walk item 16): hiring-board titles never repeat one on the roster or on the board. A slot keeps its drawn title when it's free, else it takes the kind's next free title, else the drawn title with a numeral ("Night runner II"). Slots are settled oldest draw first, so a hire leaves the other candidates' titles unchanged.

