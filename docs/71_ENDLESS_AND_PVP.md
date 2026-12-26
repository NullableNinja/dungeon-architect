# 71 · The Endless Dungeon and PvP

**Change:** `20261226-claude-endless-001` · **Base:** `claude/focused-ptolemy-0g8hln` at `7e901f9` (v0.30.0) · **Branch:** `claude/endless-pvp` · **Author:** Claude (game designer, sent by the lead developer) · **Status:** proposal for Tommy and the lead. No shipping code, save rule or `package.json` changed.

**Prototype:** [docs/proposals/redesign-v2/endless/index.html](proposals/redesign-v2/endless/index.html). Open the file; there is no build step. It is the entry screen, the Endless Dungeon's home, and links to five more rooms. All six are built on the Redesign v2 kit (`../kit/`, LANGUAGE.md):
- [entrance](proposals/redesign-v2/endless/entrance/index.html): the words proposed for Lane 1's Dungeons tab card;
- [boards](proposals/redesign-v2/endless/boards/index.html): the board and layout picker;
- [builder](proposals/redesign-v2/endless/builder/index.html): floor plan and crew, with the crew lock;
- [overtime](proposals/redesign-v2/endless/overtime/index.html): the farm run;
- [pvp](proposals/redesign-v2/endless/pvp/index.html): find, raid, result, defense log and ladder.

It uses real board geometry, real game art (from `src/v04/art`, not copied) and real golden-save numbers, all produced by the engine through [data/extract.ts](proposals/redesign-v2/endless/data/extract.ts).

**Words:** this doc follows the Redesign v2 glossary (LANGUAGE.md §2). "Shift" and "run" are banned on controls for a raid, so the farm keeps its existing name, **Overtime**, and is started with **Clock in**.

**Depends on:**
- The unified economy curve (doc 70, branch `claude/economy-v2`, now on origin). §2.3 states the pay in doc 70's terms; the examples and the prototype stay on today's curve, because the golden saves hold today's gold. §2.6 states the rules the numbers must obey.
- The Redesign v2 kit (kit/, LANGUAGE.md and reference/ copied from `claude/redesign-v2`). The prototype uses it unchanged and keeps its own extra styles in `endless/shared.css` (tokens only). Following LANGUAGE §4, every view shown as *the* board is the live Board Stage diorama, captured from golden saves into `endless/live/` by `endless/tools/capture-boards.cjs`. The builder's floor plan, the Remodel exception, and the board picker's catalogue thumbnails stay as schematic plans.

**Tommy, verbatim:**
> "We should have an endless dungeon that is used for gaining $$ and resources."
>
> "The endless dungeon would serve best from all of the upgrades and it is THAT dungeon that would be used in PVP. We should make it fully custom including the layout where the user can dictate from one of like 50 boards and like 10 layouts per board, and they dictate the traps and monsters. Only catch is monsters here can't be used to move forward in the game cause they are in THIS dungeon."

**Tommy's merge map** (LANGUAGE.md §2b, approved 2026-12-26) settles what folds in here:
- **Overtime, Hostile Takeover, the Nemesis and the Competitor Analysis rivals** become the Endless Dungeon and PvP.
- **The Postal and Kitchen divisions** become Endless boards.
- **Currencies:** gold, souls, Red Tape, Partners and gems. Bones fold into gold, and **gems never buy PvP power**.

This doc is written to that map. The monetization plan (doc 73, branch `claude/monetization`) shares the backend proposed in §6.

Tommy has also said the game is confusing. This design therefore **removes two modes for each one it adds** (§5).

---

## 0. The design on one page

- **One showcase dungeon per company: the Endless Dungeon.** It opens at the Dungeon 3 clear, from one card on the Dungeons tab. You pick its board (50 of them) and its layout (10 per board). You place its traps and rooms with the Remodel editor you already know, and you post its crew.
- **Its crew is locked to it.** A monster posted in the Endless Dungeon cannot work a main dungeon. Moving one *in* is instant. Moving one *out* starts an **8-hour notice period**, during which it works nowhere. Gear goes with the monster. Every company-wide upgrade (attributes, rank, Strategy, review perks, Directors, the Forge) applies here too.
- **The farm: Overtime.** Overtime moves into the Endless Dungeon. One run of it climbs floor after floor. Each floor, a party walks *your* board, so your traps, rooms and boss rooms all matter. Each floor's party is 8% stronger than the last. The crew's HP carries between floors, and pay builds up in a bank. You can **Clock out** at any time and keep the bank. The floor you can't hold also pays out the bank. It pays **gold, souls and crates** at the size of your deepest cleared dungeon. You hold up to 3 Overtime tickets, and one refills every 8 h.
- **It is your PvP defense.** Your Endless Dungeon is uploaded as a snapshot. Other players send a hero **party** to raid it while you are away; that raid is a **Field Trip**. You raid theirs. Fights are deterministic, and a server re-runs every fight from its seed to check it.
- **Simpler, not bigger.**
  - **Overtime** moves in and walks your board.
  - **Hostile Takeover** becomes the raider floor every 10th floor.
  - **The Nemesis** becomes the floor every 25th floor.
  - **Special Projects** stops being a department.
  - **Competitor Analysis's rival companies** become the labelled AI opponents in PvP.
  - **Postal and Kitchen** become boards.
- **Phases.**
  - **Phase 1:** single-player, no server. It works offline and makes Special Projects simpler.
  - **Phase 2:** async PvP against uploaded ghosts, on a hosted backend (Supabase recommended).
  - **Phase 3:** seasons and ladders.
  - **Adding any server, accounts or stored player data is Tommy's decision (§6.6).**

---

## 1. What the saves say (the evidence)

Every number here came from the golden saves through the v0.30.0 engine (`data/extract.ts`, output `data.js`).

| Save | Deepest clear | Monsters | Posted | **Idle bench** | Gold | Frontier raid pot | Special Projects |
|---|---:|---:|---:|---:|---:|---:|---|
| 3 h | D2 | 24 | 13 | **11** | 410 | 504 | closed |
| 8 h | D5 | 33 | 24 | **9** | 1,167 | 1,443 | closed |
| 20 h | D12 | 30 | 30 | **0** | 702,748 | 16,804 | open |
| 40 h (v022) | D27 | 84 | 38 | **46** | 2,819,091 | 3,233,890 | open |

What this shows:

1. **Most companies have a bench with nothing to do.** 11 idle monsters at 3 h, 9 at 8 h and 46 at 40 h. The Endless Dungeon gives that bench a job. The crew lock then costs most players little until they want their *best* monsters in it, and that is the real trade-off Tommy asked for. The 20 h save is the exception, with every monster posted. That company has to recruit or choose.
2. **Overtime pays no gold, and it stops working late.**
   - The real 20 h Overtime shift (D13, all 30 posted monsters) won floors 1–11 and lost floor 12 at the final boss room. It banked 242 souls, 1,914 bones and 1 Supply Crate, and **0 gold**. Tommy wants "$$".
   - The real 40 h shift (D28) **lost floor 1**. That party was level 93, arrived at 50% HP and was 4 dungeons back from the frontier. Today's Overtime cannot be played at all at 40 h.
3. **Overtime ignores the board.** It fights the three boss rooms only (`PROJECTS.overtime.rooms = false`, `arrivePct 50`). A custom dungeon has to make its traps and rooms count, so the new Overtime walks the board (§2.2).
4. **The geometry already exists.** All 72 floor plans (8 shapes × the 9 even sizes from 24 to 40) pass `checkLayout`, and the prototype draws the engine's own: 8 shapes (ring, loop, run, braids, switchbacks, lanes, twin, spokes) and 15 board kits. `spokes` is built and valid but **no campaign dungeon uses it**, so it is free to be the Endless Dungeon's own shape.

---

## 2. The farm loop

### 2.1 Opening and tier

- **Opens** at the Dungeon 3 clear (proposal; somewhere between the 3 h and 8 h saves). A one-card intro reads: "Head Office has given you a dungeon of your own. Build it how you like. It pays every time it holds."
- **Tier** = your deepest cleared Headquarters dungeon, *k*. Tier sets:
  - the parties' level (`heroLevel(k, …)` on floor 1);
  - the pay's size (the D*k* magnitude on the doc 70 curve);
  - the desk count (a D*k* dungeon's room and boss slots at your rank);
  - the permits (`FRANCHISE` allowance at *k*);
  - the largest board size you can choose (§3.2).
- **Tier rises only by clearing a real dungeon.** Nothing in the Endless Dungeon raises it. This is the brake that keeps farming from replacing progress (§2.6).

### 2.2 One Overtime run

1. **Clock in** (spends 1 Overtime ticket). The crew starts at full HP.
2. **Floor *f*.** A party of three or four heroes arrives at START and walks one lap of your board:
   - It moves by dice with auto-roll, and personality picks its forks. This is the Hostile Takeover walk, which exists today (`board.walk`).
   - **Traps fire** as the party passes them.
   - **Staffed minion rooms fight** when the party lands on them.
   - **Card shrines** deal you 1 of 3 run cards.
   - Campfires and shrines heal the party. These are today's tile rules, unchanged.
   - Survivors then meet the mini, mid and final boss rooms in order.
   - The floor is **held** when the whole party is down.
3. **Between floors** the crew keeps its HP, so stamina carries over exactly as in Overtime. The floor's pay goes into the **bank**, and the next party is **8% stronger** (Overtime's `floorStepPct`).
4. **Every 25th floor is the Nemesis** (doc 50, moved here by the merge map). This is the named party that remembers what beat it last time and brings a counter to it: steel-toed boots against your best trap, riot shields against your strongest stance. A custom dungeon is exactly what a counter should test. Beating it pays a rare crate, and the first time also pays +1 permit. On floors that are both (50, 100 and so on) the Nemesis comes. Its intro says **why** they are back in one line, e.g. "Last time your Surprise Floor Spikes stopped us. We brought steel-toed boots." Its record reads "Beaten 3 · Got away 1". Lane 5's audit found that today's wall never explains their return, and that "25 dungeons visited · 25 defeats" reads like a bug.
5. **Every other 10th floor is a corporate raider floor.** This is Hostile Takeover's raider: one huge HP pool, walking your board once. It cannot be "lost". Every 25% of his HP you knock off opens a crate (Takeover's milestones). After him the run goes on.
   - **His HP is scaled so a lap is a real race. This folds in Lane 5's [Tommy] proposal.** Lane 5's 20 h audit found today's raider (489.7K HP, D13) beaten to 100% in lap 1 after about 8 rolls, so his "3 laps" were never used. Here he walks **one** lap with the HP his three laps were meant to cover: 3 × today's HP (1 × the dungeon's champion party), × the floor's `floorMult`.
   - So a 20 h crew should knock off roughly a third to a half of him on floor 10, and less on each later raider floor. Reaching 100% becomes a goal, not a given.
   - This is a draft number for the balance runner. The guard: a full-power crew at its own best floor reaches 100% on fewer than 1 in 4 raider floors.
   - **Lane 5's Takeover audit** (`claude/redesign-v2-lane5` @ 467b9a4, `_audit/special-projects/`):
     - The damage share and best update live; today the HUD still shows "Best 0%" at 100%.
     - Each milestone crate opens on screen, not unseen.
     - The raider floor draws on the same board scene, so no second board is mounted (today that costs 165 ms and 1,419 DOM nodes).
     - Lane 5's alternative, adding 150% and 200% milestones instead of scaling his HP, is noted for Tommy. The scaled HP is the recommendation, because it needs no new crates.
6. **The run ends** when:
   - you **Clock out**, which pays the bank;
   - the crew **can't hold a floor**, which also pays the bank (nothing lost; Priya's rules); or
   - it reaches floor 200 (Overtime's `maxFloors` guard).
7. **Speed.** Floors play at the game's 1/2/4× speeds and can be watched. Floors up to **your best minus 5** can be resolved instantly ("Fast-forward to floor 14"). They are deterministic, so skipping changes nothing.

A floor takes about 20–40 s at 4×. A typical run is 10–25 floors, about 5–12 minutes, which suits a 15-minute session (DEC-002).

### 2.3 What it pays (on the doc 70 curve)

| Per floor held | Proposal | Source of the shape |
|---|---|---|
| Gold | 10% of a D*k* raid-1 pot × (1 + 4% × (*f*−1)), plus Overtime's bones at their gold value (bones fold into gold, §2b) | `raidPot(k, 1)`, so it is on the gold curve |
| Souls | Overtime's 1 × `soulsPerHero` × growth^(*k*−1) | unchanged (doc 44 §9 tuned souls down hard) |
| Supply Crate | every 5th floor | Overtime: every 8th |
| Raider floor (every 10th) | Takeover's milestone crates (supply, supply, rare, rare) | Takeover, unchanged |
| Nemesis floor (every 25th) | a rare crate, and +1 permit the first time | doc 50's Nemesis, moved |

**Doc 70 confirms the shape** (economy designer, `claude/economy-v2`, `docs/70_ECONOMY_V2.md`):
- Pay is in D*k*'s magnitude: floor gold = 10% of doc 70's raid-1 pay P(*k*) × (1 + 4% × (*f*−1)).
- P(*n*) is D1 150, D2 15K, D3 1.5M, D4 1.5B, D5 1.5T, then ×1,000 a dungeon to D13 (1.5e36).
- Souls stay. The Endless Dungeon pays **no gems**. Bones fold into gold.
- Under doc 70's ladder, D(*k*+1) pays ×1,000 over D*k* from D4 to D13 (×100 for D1–D3 and D14–D26, ×10 for D27–D52, ×1.42 after). So once "Ready" fires, the Endless Dungeon pays about 0.1% of the frontier's rate, and the §2.6 guards pass by construction.

The prototype still shows today's curve, because the golden saves hold today's gold. The gold is the new part, and it is the "$$". Examples on today's curve:

- **20 h company** (Tier D12, D12 raid-1 pot 11,833): a 12-floor run ≈ 1183 × (11 + 0.04 × 55) ≈ **15.6 K gold**. One frontier (D13) raid pays 16.8 K.
- **8 h company** (Tier D5, D5 pot 1,016): a 12-floor run ≈ **1.3 K gold**.

**Live events (doc 72, branch `claude/live-events`).**
- During a weekly event, Overtime floors can show the event's stickers and pay Brownie Points at doc 72's frontier rates.
- Stickers appear in **Overtime only**, never in Field Trips or PvP defense. No PvP or ladder reward ever depends on an event (Priya rule 4).
- The Auditor guest pawn is **not** added. Overtime parties walk your board automatically, so there is nothing for the player to land on.

### 2.4 Tickets and idle

- **Overtime tickets:** hold up to 3, and one refills every **8 h** (Overtime: +1 a day).
- Tickets never expire, are never sold and never pay for a retry (the ethics block in `projects.ts` carries over unchanged).
- **Idle income in Phase 1:** none. Main dungeons already pay idle through managers, and a second idle stream would be one more thing to read.
- **Idle income in Phase 2:** each PvP defense your dungeon holds pays a **defense fee**: 25% of a floor's gold, at most 5 a day (§4.5). This is the "earns while you sleep" part, and it is capped.

### 2.5 How it uses every upgrade

| Upgrade | How it reaches the Endless Dungeon |
|---|---|
| Core attributes, rank, rank perks | company-wide; the crew's stats use them (`buildCrew`) |
| Strategy (talents), Souls tuning | company-wide |
| Monster levels, careers, rarity, renewals | the posted crew's own; Overtime fights give crew XP |
| Gear, Forge, Blacksmith merges | worn by the posted crew; it moves with the monster |
| Directors / Lords | one Director can be seated here (the same seat lock as a main dungeon) |
| Remodel permits, fit-out, synergies | Endless permits = the D*k* allowance, +1 per 25 best floors (at most +4) |
| Trap levels | Endless traps level with gold like any board's (`upgradeCost`) |
| Review stars / perks | perk desks and pay apply (`perkDesks`, `perkPayMult`) |
| Gems | **nothing that changes a PvP result** (§4.4). Gem sinks here are cosmetic only: board skins and tile sets, and extra saved-layout slots (doc 73). |

### 2.6 The brake: farming never out-earns moving on

Three rules hold the brake. The economy designer owns the numbers, and these are the guards those numbers must pass:

1. **The tier lags the frontier by construction.** Tier = deepest *cleared* dungeon *k*, and the frontier you're pushing is *k*+1.
   - When the "Ready for Dungeon *k*+1" prompt fires, a frontier raid pays the D(*k*+1) magnitude.
   - The Endless Dungeon keeps paying D*k*, which is one step smaller (today ×1.42 per dungeon; one magnitude on doc 70).
   - Moving on raises the tier. Staying does not.
   - **The Ready prompt wins** (LANGUAGE §3b L3). When "Ready for Dungeon *k*+1" fires, it replaces "Clock in" as the Next card everywhere, the Endless Dungeon's own screen included.
2. **Rate guard:** Endless gold per minute played ≤ **60%** of frontier raid gold per minute for the same company.
   - On today's numbers, a 20-floor run pays 2.76 D*k* pots in about 10 min, which is 0.28 pots a minute.
   - A frontier raid pays 1.42 D*k* pots in about 3 min, which is 0.47 pots a minute.
   - The run comes to 59%. A test on the balance runner should hold this guard at every save checkpoint.
3. **Volume guard:** 3 tickets plus 8 h refills cap the Endless Dungeon at about 9 runs a day for someone who plays all day, and 3 for most players. Per-day Endless gold ≤ **the gold of 10 frontier raids** (one dungeon's clear quota, `partiesToClear`).

---

## 3. The builder

### 3.1 Fifty boards

A **board** = a biome kit × a shape. You earn boards by playing the campaign, so the picker grows with you and stays short early on: 6 boards at 8 h, 14 at 20 h and 29 at 40 h (golden saves; see the prototype).

| Group | Boards | Count | How you earn them |
|---|---|---:|---|
| 12 HQ biomes, their three campaign shapes (`DEPTH_SHAPES`) | e.g. Crypt Annex: run, braids, twin | 36 | clear that biome's 1st, 2nd and 3rd visit |
| Basement | ring (the original office), loop, switchbacks, lanes | 4 | ring and loop: the Endless Dungeon opens; then the 2nd and 3rd Basement visits |
| Postal Service (the division becomes boards) | twin (its own), loop, spokes | 3 | Overtime best floor 10, 20, 30 |
| Kitchen (the division becomes boards) | lanes (its own), switchbacks, run | 3 | Overtime best floor 40, 60, 80 |
| Spokes showcases | Vault, Foundry, Server Pits, Executive Floor on spokes | 4 | Overtime best floor 25, 50, 75, 100 |
| **Total** | | **50** | |

The Endless Dungeon's own reward track is the 10 milestone boards (Postal, Kitchen and spokes), permits (§2.5) and PvP cosmetics. None of it is power the main game needs.

### 3.2 Ten layouts per board

A **layout** = a board size × a mirror:
- **Sizes 24, 28, 32, 36, 40.** These are today's `boardSize` steps. Size *s* unlocks when tier *k* has `boardSize(k) ≥ s`, so 40 tiles at D9.
- **Mirrored or not**, which flips the drawn plan left to right.

5 × 2 = **10 layouts per board, 500 in all**. All 40 shape × size geometries in the catalogue come from `boardLayout(size, CHORD_LENGTH, shape)`, and all pass `checkLayout` today. Size is a real choice: more tiles fit more traps and rooms, but parties get more campfires and shrines and take longer to walk.

### 3.3 New work this needs (and nothing else)

- **Mirror:** a draw-time flip, x → 1 − x, for the floor plan, props and decals (`dressBoard` stays deterministic). The route graph is unchanged, so layout codes and replays are unaffected.
- **Spokes art QA:** check the kits on the spokes shape. The shape is built, but no shipped dungeon draws it. That covers 4 HQ kits and Postal.
- **Postal and Kitchen on new shapes:** place their stop sheets on 4 shapes (loop and spokes for Postal; switchbacks and run for Kitchen).
- **Board id and layout id in the layout code.** `exportLayout` already writes the shape and tiles. Add `board` (kit × shape) and `layout` (size, mirror). That code becomes the PvP snapshot's floor plan (§4.1).
- **No new tile kinds, traps or synergies.**

### 3.4 Placing traps and rooms: the Remodel editor, as is

- The builder **is** Remodel (`remodel.ts`, `FranchiseEditor.tsx`). It works by draft, preview and confirm, and has the same rules:
  - fire code (at most 2 traps in a row);
  - tile minimums and maximums;
  - permits first, then gold;
  - layout codes in and out;
  - the lobby rule.
- **Changing board or layout** resets the floor plan to that board's standard kit, and all permits are refunded. Trap and room levels go to the stockroom (today's removal rule). The editor says so before you confirm.
- **Locked during an Overtime run**, like the raid lock today. In Phase 2 an edit uploads a new snapshot when you confirm. Attacks already in flight keep the snapshot they fetched.

### 3.5 Posting monsters, and the crew lock

**The rule, in one sentence for the player:**
> *"Monsters posted here work only here. Moving one out takes an 8-hour notice."*

| | |
|---|---|
| Where a monster can be | one main-dungeon post **or** the Endless Dungeon **or** the bench, never two at once |
| Moving in | instant, from the bench or from a main post. The editor shows the cost first: "Neil leaves Crypt Annex III · final boss room. That room's threat goes from Even to Risky." (the Defend threat read, `defend.ts`) |
| Moving out | 8-hour **notice period**. The monster keeps defending your PvP snapshot during the notice, and can't be posted anywhere. It returns to the bench when the notice ends. |
| What moves with it | its gear, level, career and stars |
| What never locks | company upgrades (attributes, Strategy, perks); all are shared |
| Temps | not allowed (the showcase is your own crew) |
| Directors | one seat; the same notice rule |
| Desks | a D*k* dungeon's room and boss desks at your rank |
| XP | Overtime fights pay crew XP. Levels obey the per-dungeon caps of doc 70. |

**Why there is a notice at all.** Without one, the lock is only a tap tax. A player would move their best crew to whichever dungeon they are about to play, and Tommy's "catch" would be gone. 8 h means that rotating the same monsters between both dungeons costs them a session, which is enough to make a real choice. Two cases have no notice:
- moving *in*, so you can always build up your showcase;
- the first 24 h after the Endless Dungeon opens, so you can set it up freely.

**Tommy picks the length:** none, 8 h (recommended), or until the next daily reset.

---

## 4. PvP

### 4.1 The model: async raids on ghosts

- **Defense.** Your Endless Dungeon is uploaded as a **snapshot**. The game defends it while you are away, with the same engine and the same rules as an Overtime floor.
- **Attack.** You send a hero **party** of three to raid another player's snapshot. This raid is a **Field Trip**. It is a real raid on their board:
  - dice;
  - their traps;
  - their room fights;
  - the boss alarm (`raid.ts`);
  - their three boss rooms.
- **Your choices are the forks and the card shrines' 1-of-3 picks.** That is the heroes' side of the raid, which today is decided by personality. You can also tap **Auto**.
- **Who attacks with what.**
  - **The attack side is normalized to the band.** The server builds your party at the band's standard level (`heroLevel(k, partiesToClear(k))`, the champion-raid level of tier *k*). You choose its three classes (party composition), and during the raid you pick its forks and cards. There is no attack roster to level, so there is nothing to grind and nothing to buy.
  - **The defense side is your full power**, so "every upgrade pays into" the dungeon others attack.
  - What attackers bring is skill, picks and party building. The defender's investment shows up in how hard the dungeon is to crack.
  - This asymmetry is the anti-cheat backbone: **the attacker's power is never taken from the client** (§6.3).
- **The snapshot** (versioned, checksummed, about 2–6 KB):
  - rules version;
  - tier *k*;
  - board id and layout id;
  - the layout code (tiles, traps, levels, fit-out);
  - for each posted monster: type, level, rarity, career, renewals, stance, post, and its gear (def id, rarity, level, affix);
  - the company modifiers that feed `buildCrew` (attributes, rank, Strategy nodes, perks, seated Director).
  - **No stats are uploaded.** The server recomputes them with the engine.
- **The result.** A raid scores **stars**:
  - ★ beat the mini boss room;
  - ★★ the mid;
  - ★★★ the final (the Heart).
  - Ties are broken by the share of the crew's total HP taken off.
  - The result is a pure function of (server seed, attacker inputs, defender snapshot, rules version), so either side can replay it from those inputs (`tests/v2-battle-replay.test.ts` already proves battle replay).

### 4.2 What carries over from Competitor Analysis

The merge map folds Competitor Analysis's **rivals** in here. Intel and Travel Vouchers retire with the modes they served (LANGUAGE §2b).
- **The rival companies** (names, Lords, generated dungeons) become the labelled **Rival (AI)** opponents. They fill thin PvP bands, and in Phase 1 they are the offline Field Trip targets.
- **The adventurer's-eye view** that Tommy liked in doc 54 ("follow an adventurer as they go through the dungeon and watch their rolls") is what a Field Trip is. You walk the heroes through someone else's dungeon and make their choices.
- **No attack roster.** The party is built per raid at the band's level (§4.1). This is simpler than keeping Field Agents, and it means no attack power can be bought or edited.

### 4.3 Matchmaking

- **Band** = tier *k* ± 1, using the per-dungeon caps of doc 70: levels, gear grade and rank are capped per dungeon. A band has a known maximum legal power, and one dungeon of magnitude is the widest fair gap.
- **Power bracket** = your defense power ± 25% (computed by the server from your snapshot). This is the monetization plan's request (doc 73 T1). Gems may buy main-game time skips, and main-game power feeds the Endless Dungeon, so spending to go faster must mean harder opponents. Matching by power, not by time played, does that.
- **Within the band**, sort by ladder rating (Elo-style "Market Share", starting at 1,000).
- **You choose 1 of 3 opponents**: an easier one, an even one and a harder one (by defense power within the band). Harder pays more rating.
- **Thin bands or brackets** are filled with **Rival (AI)** dungeons, built from seeds by the Competitor Analysis rival-company generator. They are always labelled as AI, never disguised. This matters at small scale: with a few hundred players, most bands are empty most of the day.
- Matches are offered **only within the same rules version**.
- You are **never** matched against:
  - yourself;
  - the same player twice in 24 h, except by revenge;
  - a dungeon under a shield.

### 4.4 Rewards and the ladder: kept apart from progression

- **Gems never change a PvP result** (merge map; doc 73 rule T1). They buy no stats, monsters, gear, traps, layout options, rolls or retries, and no currency that buys those. Rewarded ads follow the same rule. PvP rewards are never sold. The Endless Dungeon's gem sinks are cosmetic only (§2.5).

- **Attack rewards:** ladder rating, plus a small gold purse at your tier (one floor's gold per star, 3 attacks a day). This is capped by the §2.6 guards, so PvP never out-earns the frontier.
- **The defender never loses gold, gear or monsters.** Nothing is stolen (Priya's rules). A failed defense costs only rating.
- **Attack tickets ("Field Trips"):** 3, with +1 every 8 h, the same shape as Overtime tickets.
- **Seasons** (Phase 3) last 4 weeks. Rating resets halfway to 1,000. Leagues are Cubicle, Open Plan, Corner Office, Top Floor and Penthouse (glossary-safe: no Manager, Director or Supervisor).
  - Season rewards are **cosmetic and prestige**: board trims, a nameplate title ("Dungeon of the Month"), a trophy page in the Memo from the Board.
  - On top of those comes one season crate of tier-sized loot.
  - Nothing the main game needs to progress is PvP-only.
- **The leaderboard** shows the top 100 in each league, plus your friends if accounts link later.

### 4.5 Anti-frustration

| Feature | Rule |
|---|---|
| **Defense log** | every raid on your dungeon: who, when, stars, the replay (deterministic, so it replays exactly) and the defense fee if you held |
| **Defense fee** | a hold (0–1 star for the attacker) pays 25% of one floor's gold, 5 a day at most |
| **Revenge** | free (no ticket), once, within 24 h, against anyone who took 2+ stars from you |
| **Shield** | after a 3-star loss, 12 h of no new matches against you. Attacking someone drops your shield. |
| **No loss on defense** | only rating moves; the rating loss is halved while you are offline for more than 24 h |
| **Replays for learning** | "Watch how they beat you" points to the trap or room that failed and opens the builder there |
| **Offline** | the farm never needs the network (§6.5) |

---

## 5. Fit with what already exists: merge and cut

The goal is fewer screens and fewer currencies for the same fun.

| System | Overlap | Recommendation |
|---|---|---|
| **Overtime** (Special Projects) | floor-after-floor, banked pay, clock out, stamina | **Merge.** Overtime keeps its name and rules (§2.2), moves into the Endless Dungeon and walks the board. Retire the Overtime screen and ticket. Saves: an Overtime shift in progress clocks out and pays on migration; `best.overtime` moves to the Endless best floor. |
| **Hostile Takeover** (Special Projects) | a raider walks your dungeon, milestone crates | **Merge** as the raider floor every 10th floor (§2.2). Retire the Takeover screen and "approval" ticket. A run in progress files and pays on migration. |
| **Special Projects** (the department) | once both modes move, nothing is left | **Cut.** Its HQ › Company entry goes; the Endless Dungeon appears in the Dungeons tab. That is one entry instead of a department with two tickets. |
| **Competitor Analysis rivals** | you send a hero into a rival's dungeon | **Fold in** (merge map). The rival companies become Rival (AI) opponents and Phase 1's offline Field Trip targets. The hero's-eye walk becomes the Field Trip. Site Visits, Intel and Travel Vouchers retire. |
| **The Nemesis** | a rival party that remembers you | **Fold in** (merge map) as the Nemesis floor every 25th floor, with its memory and counters unchanged (§2.2). It leaves raid 3 of new dungeons. |
| **Postal and Kitchen divisions** | separate tracks with their own boards | **Fold in** (merge map) as 6 Endless boards earned by Overtime floors (§3.1). |
| **Remodel / Franchise** | the builder | **Reuse** as is (§3.4). |
| **Board Meetings, Directors** | none | Unchanged; one Director seat in the Endless Dungeon. |

The result:
- Special Projects' two tickets become one Overtime ticket.
- Three screens (the Projects hub, Takeover and Overtime) become one dungeon card.
- The only new idea the player has to learn is "monsters here work only here".

Lane 5 (Special Projects, Overtime) is asked to drop its endless-dungeon-as-Overtime-evolution prototype; this doc and prototype own it (§8).

---

## 6. Technical plan for PvP

### 6.1 What PvP needs that the game lacks

Today the game is a static site (GitHub Pages) with saves in `localStorage` and **no server**. PvP needs all of these:
- **accounts**, which can be anonymous;
- **snapshot upload and download**;
- **matchmaking** with server seeds;
- **result validation** by server-side re-simulation;
- a defense log;
- a leaderboard.

The engine is already the right shape. It is pure TypeScript with seeded RNG (`src/engine/rng`) and no UI or storage dependencies (AGENTS.md rules), so the *same* code can run on a server.

### 6.2 Options

| | **A. Supabase** (Postgres + Auth + row-level security + Edge Functions) | **B. Serverless functions** (e.g. Cloudflare Workers + D1/SQLite + KV) | **C. Custom server** (Node + Postgres on a small VPS or Fly.io) |
|---|---|---|---|
| **Cost at small scale** | Free plan: 50,000 MAU, 500,000 function calls a month, but free projects **pause after a week of inactivity**, so it isn't fit for a live game. **Pro: $25/month** (100,000 MAU, 2 M calls). | Free plan: 100,000 requests a day, but only **10 ms CPU per request**, which is too tight to re-simulate a raid. **Workers Paid about $5/month**, with D1 included. | $5–20/month for the machine, plus Tommy's or an agent's time for patching, backups and uptime |
| **Accounts** | built in: anonymous sign-in, later linkable to email, Apple or Google | not built in; add a provider or roll signed device tokens | build it yourself |
| **Re-simulating fights** | Edge Functions are Deno/TypeScript and can import the bundled engine. CPU is limited per request (verify the current limit), so one raid per call is fine. | Workers run TS/JS; fits on the paid plan | any limit you like |
| **Anti-cheat** | RLS: a player writes only their own rows. Snapshots are readable only through the match function, so they can't be scraped. Results are written only by the function. | the same pattern, enforced in the function code only (no RLS) | the same pattern in code |
| **Privacy** | an anonymous id, a generated company name, snapshots, match rows. Data in Supabase's region of choice. | the same data on Cloudflare | the same data on your machine; you are the processor |
| **Offline** | the client caches; the farm needs nothing | same | same |
| **Ops burden** | lowest: managed DB, backups, auth, dashboard; an MCP connector exists | low, but auth and migrations are assembled from pieces | highest |
| **Lock-in** | Postgres is portable; Edge Functions are plain TS | D1 SQL is portable; Workers APIs are specific | none |

The pricing figures are from the vendors' pages in December 2026: [Supabase pricing](https://supabase.com/pricing) and [billing docs](https://supabase.com/docs/guides/platform/billing-on-supabase), [Cloudflare Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) and [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/). Re-check them at decision time.

### 6.3 Anti-cheat (whichever option)

Saves live in `localStorage`, so **nothing the client says can be trusted**. The defenses are:

1. **Server seeds and one-time match tokens.**
   - The server picks the seed when it offers a match.
   - The token expires in 24 h and can be used once.
   - The client can't shop for a good seed.
2. **Never trust a client result.**
   - The client submits only its **inputs**: party classes, kit picks, fork and card choices, or "Auto".
   - The server re-runs the raid with the pinned engine version and records *its* result.
   - A client result that doesn't match is logged and flagged.
3. **The attacker's power is server-built** (§4.1), so there is nothing to cheat on that side.
4. **The defender's snapshot is validated against what's legal for its tier:**
   - every level, gear grade, rarity and rank is within the doc 70 caps for D*k*:
     - **level cap** (crew and gear): 15 a dungeon to D6 (90), then +10 a dungeon (200 at D17), and +10 a dungeon after;
     - **grades:** common D1, uncommon D3, rare D5, epic D7, legendary D9, mythic D11, absurd (gear only) D13;
     - **rank cap:** max(2, 1 + ⌈*k*/2⌉);
     - saves from before doc 70 keep higher values and are checked against their grandfathered marks;
   - the trap and room counts obey the Remodel rules;
   - the permits spent are within the D*k* allowance;
   - the desk counts are right;
   - the layout passes `checkLayout`.
   - The server then computes the defense's power itself.
5. **The honest limit.**
   - Without server-held saves, a cheater *can* edit their way to a perfectly maxed but legal D*k* dungeon. They can't go past the cap, and they still play in the D*k* band against other maxed dungeons.
   - Tier plausibility checks (account age against tier) and reports narrow this.
   - Only server-authoritative saves (cloud save, a larger decision, Phase 3+) close it.
6. **Rate limits:** uploads at most 1 a minute; attacks only by ticket; and the ticket count is the server's.
7. **Version pinning:** each match records its rules version. A rules change re-validates snapshots and opens a new matchmaking pool.

### 6.4 Privacy

- **Stored:**
  - a random account id;
  - a **generated** company name (no free text in Phase 2, so no moderation is needed);
  - the snapshot;
  - match rows (ids, seeds, inputs, results);
  - rating.
- **Not stored:**
  - email, unless the player chooses to link an account later;
  - location or device identifiers;
  - analytics.
- Players get an **"Erase my online data"** button. A privacy-policy update and the store data-safety forms are needed before launch.
- Children's privacy (COPPA, GDPR-K) needs a decision on an age gate if PvP is offered to under-13s.
- **These are Tommy's decisions** (DEC-023 already keeps telemetry and privacy OPEN).

### 6.5 Offline behaviour

- **The Endless Dungeon farm, the builder and the crew lock are fully offline, always.**
- **PvP needs a connection** at three points:
  - to fetch opponents, after which the match token holds the opponent snapshot and the seed for 24 h;
  - to submit;
  - to read the defense log.
- **Between fetch and submit** the raid can be played offline and submitted later. The server's re-sim is the result either way.
- **Uploads queue** while offline and retry. The defense uses the last snapshot the server has.

### 6.6 Recommendation and phases

**Shared with the monetization plan.** Doc 73 plans to use the same backend for:
- anonymous accounts first, then Apple and Google linking;
- RevenueCat webhooks writing to a server-only gem ledger;
- entitlements and receipts;
- a cloud save with 5 backups;
- AdMob server-side verification;
- in-app account deletion.

One project and one schema serve both docs (merge doc 73 §4.2's tables with §6.3's). Doc 73 builds snapshots from the server's copy of the cloud save. That narrows the edited-save gap (§6.3, point 5), but **only closes it if the server also checks each upload against the last one**: progress no faster than play and purchases allow, and gems only from its own gem ledger. A cloud save that just stores whatever the client sends is still an edited save. The plausibility check is the server half to build.

**Recommend A (Supabase Pro, about $25/month)**:
- shortest path: auth, Postgres, row-level security and TypeScript functions in one product;
- no server for a one-person team to keep alive;
- a portable Postgres core.

B is a credible budget alternative if Tommy prefers about $5/month and is happy to assemble auth.

**Phase 1: the single-player Endless Dungeon (no server; reversible).**
- The Endless Dungeon card, board and layout picker, builder (Remodel), crew lock, Overtime with banked pay and the raider floor, and the spokes milestone boards.
- Overtime and Takeover migrate into it; Special Projects is retired.
- The snapshot format and a **CI re-sim test**: export a snapshot, re-run a raid from seed and inputs in Node, and assert the result is identical. This proves the server half before any server exists.
- Offline **Field Trips against Rival (AI) dungeons**, unrated (the Competitor Analysis rivals). They show how PvP will feel with no backend.

**Phase 2: async PvP against uploaded ghosts. ⚠ Needs Tommy's go-ahead on a backend, accounts and stored player data.**
- Anonymous accounts and generated names.
- Snapshot upload with legal-for-tier validation.
- 1-of-3 matchmaking with Rival (AI) fill.
- Field Trips: server seeds, client inputs, server re-sim.
- Defense log, revenge, shield, defense fees.
- Rating with no seasons.

**Phase 3: ladders and seasons.**
- 4-week seasons and leagues, cosmetic season rewards, leaderboards.
- Reports and plausibility flags.
- Optional account linking and cloud save, which closes the edited-save gap once uploads are checked against the previous save (§6.6).

**Risks:**
1. Population too small for live matchmaking (mitigated by the labelled AI fill).
2. Engine drift between client and server (mitigated by version pinning and the CI re-sim test).
3. Edited saves reaching "max legal" (bounded by §6.3.5).
4. The ongoing cost and privacy duty of any stored data.
5. Doc 70's magnitude ladder is still landing. The §2.6 guards hold under it by construction (×1,000 a dungeon to D13).
6. PvP pressure on a calm idle game. That is why rewards are cosmetic, nothing is stolen and shields exist.

---

## 7. Decisions for Tommy

1. **Approve the Endless Dungeon as specified**, and approve retiring Overtime, Hostile Takeover and the Special Projects department into it (§5).
2. **The crew-lock notice:** none, **8 h (recommended)**, or until the next daily reset.
3. **Gates:** the Endless Dungeon opens at the **Dungeon 3 clear**, and PvP at the **Dungeon 6 clear** (today's Special Projects gate).
4. **Board unlocks by playing the campaign** (§3.1), not all 50 at once.
5. **Attack side:** **a party built at the band's level each raid (recommended)**, or each player's own power on both sides.
6. **PvP rewards:** **cosmetic-first, with small capped gold (recommended)**, or real resources.
7. **Labelled AI rivals** may fill thin matchmaking bands.
8. **⚠ Backend, accounts and stored player data:** whether to add any. If yes, choose **Supabase (recommended, about $25/month)**, Cloudflare (about $5/month) or a custom server. This also covers the privacy policy, the data-erase button and a children's-privacy stance.
9. **Player names:** generated only (recommended for Phase 2), or free text with moderation.
10. **Nothing is stolen on a failed defense** (recommended), as against a Clash-style loot steal.

---

## 8. Coordination

- **Lead developer:** owns integration. Phase 1 touches:
  - `projects.ts` (migration);
  - a new `endless.ts` engine module (an Overtime floor = `board.walk` + `projectFight` + `floorParty`, reusing Takeover and Overtime code);
  - `franchise.ts` and `remodel.ts` (board id and layout id in the code; a crew-lock check in posting);
  - `dungeon.ts` (an `endless` dungeon state beside `dungeons`);
  - the Dungeons tab card.
  
  No battle or raid rule changes.
- **Economy designer** (`claude/economy-v2`, doc 70): owns the §2.3 numbers and the §2.6 guards' thresholds.
- **Lane 5** (Special Projects, Overtime): asked to drop its endless prototype; this design retires Overtime and Takeover into the Endless Dungeon.
- **Redesign v2 orchestrator:** the prototype uses the shared kit; the glossary may need rows for Endless Dungeon, Overtime, Field Trip and notice period.
- **Narrative owner:** every line here is a functional draft (doc 10, doc 55).
