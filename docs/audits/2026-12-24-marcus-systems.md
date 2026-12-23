# Audit: systems design review (Marcus), v0.9.1, with v0.10 notes

**Change:** `20261224-claude-audit-marcus-001` · **Base:** `b60d5a2` (`claude/focused-ptolemy-0g8hln`: live v0.9.1 plus the Vera audit) · **v0.10 scope:** local `v10-int` at `a0487f7` (docs/40), read and cross-checked against the doc 40 simulator tables; findings marked **v0.10** · **Auditor persona:** Marcus, a principal systems designer (long-tail idle, roguelite and management games). He thinks in loops, sinks, faucets and decision quality.

The review changed no gameplay code. Every number below comes from the engine through the simulator or a probe. None comes from reading code alone. Where a number comes from an earlier audit, the document is named.

## How it was measured

- **Policy study:** `tools/sim/marcus.ts` and `tools/sim/marcus.sim.ts`. They are skipped unless `MARCUS_STUDY=1`:
  ```sh
  MARCUS_STUDY=1 MARCUS_POLICIES=active,idle MARCUS_SEEDS=pace-a,pace-b,pace-c,pace-d MARCUS_HOURS=40 MARCUS_OUT=/tmp/marcus \
    npx vitest run --config tools/sim/vitest.config.ts tools/sim/marcus.sim.ts
  ```
  - The driver reuses the stock simulator's own player (`spend`, `playRaid`, `canRaid` in `src/v04/engine/simulate.ts`). It adds what `simulatePacing` lacks:
    - a real clock, separate from play time, so offline supervisor income is paid through `claimIncome` with its real caps;
    - Investor Buyouts at a chosen depth, repeated;
    - a timeline of clears, promotions, rollout unlocks and firsts;
    - an optional rollout-respecting player.
  - **Runs:** seeds `pace-a` to `pace-d`, 40 h of *active* play, medians across seeds. The rollout player ran six seeds for 20 h. The simulator clock counts a roll as 5 s, a battle as 22 s and a pick as 6 s, which is roughly play at 2×.
  - The merge-focused player is the doc 36 player on v0.8 rules (`runRecruiting(…, 'v08/merge-focus')`).
- **Probes:** `tests/audit-probes/marcus-probes.test.ts`. The file is skipped in the normal suite. Run it with:
  ```sh
  MARCUS_PROBES=1 npx vitest run tests/audit-probes/marcus-probes.test.ts --silent=false
  ```
  - The probes use the simulator's `pace-a` company at 3, 6, 12 and 20 h. Its frontier is then Dungeon 4, 5, 8 and 19.
  - Each probe plays **24 paired frontier raids**: the same arranged company and the same raid counters, so every variant meets the same parties and dice.
  - A difference of one raid is 4.2 points, so read anything under ~10 points as noise.
- **Players compared:**

| Policy | What it does |
|---|---|
| active | the stock policy player, playing continuously: roaming crews, `turn % options` forks, no Red Tape nudges |
| attentive | active, plus landing-aware forks and smart Red Tape nudges (Auto-path's own rules) |
| remodel | attentive, plus `autoRemodel` before every raid once Remodel is earned (permits into traps, then the Synergy Suite swaps) |
| idle | the stock policy in 3 sessions a day of 20 min (1 h of play per real day); supervisors pay offline up to the cap |
| commuter | the stock policy in 2 sessions a day of 45 min (1.5 h per day) |
| merge | the doc 36 merge-focused player: merges every triple it can pay for and buys copies toward triples |
| rollout | the stock policy, but with no Strategy Board before the Dungeon 3 clear and no careers before the Dungeon 5 clear (the engine does not gate either; the UI does) |
| buyout@N | active, and an Investor Buyout every time the Headquarters track clears Dungeon N (N = 5, 8, 12, 20, 30) |
| buyout-ladder | active, with buyouts at D8, then D15, then D25 |

- **Simulator limits** (they matter for some findings, and each one is named where it does):
  - the policy player never seats or levels a Director;
  - it never switches Division, runs an Item Audit or claims a Case Files page;
  - it never uses Leave;
  - it auto-equips by rarity × level, whatever the item's stats.
  - In very long runs (45–50 h), the stock `spend` throws once every soul-tuning stat it would buy is capped. The driver catches this and sets the souls aside (`safeSpend`). The stock `simulatePacing` would crash there (MARCUS-17).

## Summary

**Counts:** 18 findings. High 6, Medium 8, Low 4. By category: Balance 4, Conflict 4, Dead content 3, Pacing 2, Decision quality 3, Opportunity 2.

**The one-paragraph version for Tommy.** Up to about Dungeon 6 (7–9 h), Dungeon Architect is a real management game:
- crew strength, traps, gold allocation and supervisors all matter;
- the walls bite (each of Dungeons 3, 4 and 5 takes about 2 h).

From the Remodel unlock at Dungeon 4 and fully by Dungeon 8 (11 h), four things break together:
1. Traps deal a percentage of each hero's max HP, so the board kills heroes at any depth, and the crew stops mattering. A level-1 crew with no gear wins exactly as often as the real one at Dungeon 8: 95.8% both.
2. Gold find adds up every posted monster's gear with no cap (+2,120% at 20 h), so gold income outruns every price: 11k gold an hour in hours 0–3, 3 × 10¹³ in hours 30–40.
3. Remodel turns this into a landslide. Rearranging the traps you already own into a row (Chain Reaction) takes the D5 win rate from 50% to 95.8% for 0 gold. A player who designs every board is at **D196 after 40 h**, and wins 100% of raids from hour 8.
4. Nothing new opens after the Dungeon 5 clear unless you sell the company, and selling never pays: after 40 h every buyout plan is shallower than never selling (D57).

The result is a game that gets easier the longer you play: for the stock player the win rate climbs from 54% to 93%, and a dungeon falls every 30–40 minutes. It ends in a numeric overflow at Dungeon 97, where heroes have infinite HP and die on the first roll. The designing player reaches that at about **27 h** of play, and an idle player in about seven weeks. The fixes are few and mostly S–M:
- a board-fatigue cap, so traps soften and the crew finishes (MARCUS-01);
- a fire code for trap chains (15);
- gold find that doesn't sum (02);
- an overflow guard (04);
- a buyout that removes re-clear grind instead of adding power (05);
- the post-buyout departments opened on the main track (06).

| ID | Category | Severity | Headline | Effort |
|---|---|---|---|---|
| MARCUS-01 | Balance | **High** | Board damage is a % of max HP: from ~D8 crew strength doesn't change the win rate (×2 crew stats: 95.8% → 95.8%; traps to Lv 1: 95.8% → 0%) | M |
| MARCUS-02 | Balance | **High** | Gold find sums every posted monster's gear with no cap: +232% at 3 h, +2,120% at 20 h; gold per hour 11k → 3.1 × 10¹³ | S |
| MARCUS-03 | Pacing | **High** | No late wall: clears speed up from 0.8/h (D5–10) to 2.0/h (D30–50); D57 at 40 h, win rate 54% → 93%; max rank at 27 h | M |
| MARCUS-04 | Balance | **High** | Hero HP overflows to Infinity at D97: raids are won in one roll, gold passes 2⁵³. The designing player gets there at ~27 h of play, an idle player at ~47–50 h | S |
| MARCUS-05 | Conflict | **High** | Investor Buyout is strictly dominated at every depth tested; shares buy power, but the binding constraint is the re-clear raid count | M |
| MARCUS-06 | Dead content | Medium | Divisions, Item Audits, Case Files and Career Renewal sit behind a buyout nobody rational takes; 3 Case Files pages are complete and unclaimable at 20 h | S |
| MARCUS-07 | Conflict | Medium | Session play is 2.3× faster per active hour than continuous play; supervisors are 91–96% of income in hours 0–8, ≤3% after 12 h | S–M |
| MARCUS-08 | Decision quality | Medium | Directors: the seat is free and two auras dominate (Sewer +29 to +33 points, the others about 0); Director levels are dead (L1 body 1,149 HP against a 123k HP crew) | S–M |
| MARCUS-09 | Dead content | Medium | Late currencies overflow without a sink: 2.45 M souls, 1.6 B bones, 3 × 10¹³ gold at 40 h; worn gear at the L100 cap while drops arrive at L117 | M |
| MARCUS-10 | Pacing | Medium | The D3–D5 dead zone: 1.1–3.5 h with no clear, promotion or unlock; every department is open by 7.2 h, and nothing new arrives for 33 h | S |
| MARCUS-11 | Decision quality | Medium | Gold allocation has one answer from ~D5: tiles. One hour of gold at D5: tiles +20.8 points, training +0, gear unaffordable (bones-bound) | S (with 01) |
| MARCUS-12 | Conflict (**v0.10**) | Medium | Stances and incidents tune the layer that stops mattering at D8 (stances within ±1.5 points there); a stance set once sticks under Auto-continue while its sign flips between tiers | S |
| MARCUS-13 | Decision quality | Low | Forks and Red Tape nudges have a computable best answer that Auto-path already plays; doing it by hand is worth ~20% to D10 | S |
| MARCUS-14 | Dead content | Low | Theft and its defences are inert late (win rate 90%+, theft capped at one pot against 10¹³ banked) | S |
| MARCUS-15 | Balance | **High** | Remodel's Chain Reaction is the dominant strategy: free swaps take D5 from 50% to 95.8% (54.2% without chains); the designing player is at D196 at 40 h with a 100% win rate from 8 h. Every remodelled board passes the +16% synergy income cap (13–20 synergies); untouched boards never do (1–3) | S |
| MARCUS-16 | Conflict | Low | The Daily Briefing "merge" objective counts Forge item merges only, never monster Mergers (doc 36 §9, still open) | S |
| MARCUS-17 | Opportunity | Medium | The pacing suite measures a different game: no Directors, features before their rollout, no long-horizon guard, and a crash at ~45–50 h | S–M |
| MARCUS-18 | Opportunity | Low | Career choice is blind and late-irrelevant: 96 paths, 23 effect kinds, no measured preview | S |

---

## 1. System map

### 1.1 Currencies, faucets and sinks

```
            ┌──────────────── RAIDS (dice board) ─────────────────┐
            │ pots, tickets, hero gold, memos (gold) · souls per  │
            │ downed hero · bones per step/trap/battle/kill ·     │
            │ gems on first clears, champions, promotions ·       │
            │ gear drops · Exit Interview vouchers · Case Files   │
            └────────┬───────────────┬───────────────┬────────────┘
                     │gold           │souls          │bones, gear
   SUPERVISORS ──────┤ (offline,     │               │
   (cleared dungeons)│  ≤8/12 h)     │               │
   gold, souls, XP,  │               │               │
   gems 0.125/h, gear▼               ▼               ▼
   GOLD SINKS: training (cores) · tiles (rooms/traps) · traps added · supervisors (hire, levels) · hires · Mergers ·
               Forge levels (gold+bones) · Supply Crates · Remodel components · temp salary · theft
   SOULS SINKS: soul fine-tuning · Strategy Board · Director levels · Career Renewal
   BONES SINKS: Forge levels · reforge · Item Audit entry fees      (salvage turns gear into bones)
   GEMS SINKS:  Rare/Legendary Chests · Hiring Contracts (150) · Mythic Contracts (600) · career respec (30)
   SHARES (buyout): +2% gold, XP, bones and monster stats each, for good
```

### 1.2 Every system

| System | Purpose | Inputs | Outputs | Competes with, for |
|---|---|---|---|---|
| **Raids and the board** | the core loop: a party walks a 24–40 tile board; tiles, rooms and three boss gates fight it | staffed posts, tile levels, cards and skills picked mid-raid, Red Tape | gold (pot, tickets, hero gold, memos), souls, bones, XP, gear, gems, clears, vouchers, Case Files cards | itself: frontier attempts vs replays of cleared dungeons (farm) |
| **Battles** | auto-fights at minion rooms and boss gates | crew stats (level, rank, cores, souls, gear, careers, rarity, shares), Director, cards | hero HP removed, crew XP; a lost final gate loses the raid | — (it consumes the crew investment) |
| **Staffing and posts** | desks per room (1, 2 at Lv 15) and boss room (1/2/3, +1 at ranks 3 and 6); roaming vs keep-crews | monsters | which monsters fight; staff count multiplies supervisor income (+10% each) | frontier defence vs supervised income |
| **Supervisors (idle income)** | a cleared dungeon keeps earning, offline up to 8 h (12 h from rank 4) | gold (hire 400 × 2.4^(n−1), levels ×1.32) | gold, souls, XP up to the training cap, gems 0.125/h, gear | gold vs training, tiles, hires |
| **Rooms and traps** | tile levels: traps deal % of max HP (cap 30% at Lv 27); rooms +4% monster stats per level and a 2nd desk at Lv 15 | gold (30 or 24 × 1.16^L × 1.45^(n−1)), traps added (60 × 1.45^(n−1) × 1.25^traps) | board kills, supervisor income (total levels, ×2 per 25 average) | gold vs everything |
| **Remodel and synergies** (v0.9) | move, buy and remove tiles with permits; adjacent pairs form 8 synergies | permits (5 + n − 1, max 16), then gold per permit | trap chains, theft halving, room heals, +2% supervisor gold per synergy (cap +16%) | gold vs tiles; tiles vs each other |
| **Gear, Forge and Treasury** | 5 slots of gear; Forge levels (gold + bones, cap L100), reforge, merge, salvage; chests | drops, chests (gold Supply Crate; gems Rare 40, Legendary 120), bones | crew stats; **gold find** (summed over posted monsters) | bones vs Item Audits; gems vs contracts |
| **Monsters: hire, merge, careers, renewal** | 32 types × 6 rarities; hire 50 × 1.07^(owned − 5) × rarity; three of a kind merge up (fee 150 × 3^tier × 1.42^rank); careers at Lv 10; renewal at the level cap | gold, gems (contracts), vouchers, souls (renewal) | crew stats, career effects (gold, XP, traps, heals, …), lower head count | gold vs training and tiles; souls vs talents |
| **Talents (Strategy Board)** | 4 branches × 10 nodes, 15 × 1.35^owned souls | souls | traps +8%/node, room bonus, build −4%, hire −5%, XP +6%, gold +5%, supervisors +8%, theft −5%, desks, cards, skills | souls vs soul tuning, Directors, renewal |
| **Soul fine-tuning** | flat % per stat level, 3 × 1.15^L souls | souls | crew stats, gold find | souls |
| **Directors** | each theme's Lord joins on its first clear; sits in one dungeon's chair, fights the final gate, lends an aura | first clears (tenure from deeper ones), souls for levels (20 × 1.18^L) | an extra final-gate unit and one aura: goblins +20% attack, DoTs +50%, pot +25%, heroes start poisoned, traps +40%, freeze +15% | souls; seats (one per dungeon) |
| **Divisions** | parallel tracks (Postal +1 difficulty, Kitchen +2) with their own tiles; open after the first buyout | the shared crew | more supervised boards, parcels (gems) | crew posts, attention |
| **Investor Buyout and shares** | prestige: reset gold, rank, cores, dungeons and monster levels; keep the roster, gear, souls, gems, talents and Directors | a D5+ clear; shares floor((deepest − 3)^1.8) | +2% per share to gold, XP, bones and monster stats; opens Divisions, Item Audits, Case Files, renewal | the run's progress |
| **Daily Briefing** | three small jobs a day (after 10 raids) | ordinary play | 5 gems each, a Supply Crate for all three, 20 gems for a 7-day streak | — |
| **Case Files (album)** | every downed hero is filed; full pages pay; shred duplicates for gems | downed heroes | 30 gems and a Rare Chest a page; a Legendary Chest for Special Cases | — |
| **Red Tape** (v0.9) | 1–3 tokens per raid nudge a roll ±1; memos and paperwork build sites refill them | tokens from memos and build sites | landings | v0.10: the once-per-battle complaint spends the same tokens |
| **Exit Interview** | 25% per first-time frontier win: a voucher for one free hire (hold 3) | frontier wins | free recruits | — |
| **Temp Agency** | fill empty desks with 70%-strength temps | 3% of the raid pot per temp | defended desks | raid pot |
| **Item Audit** | fight floors inside an item for mastery (+1 effective level a floor, +3 on Senior floors), past L100 | bones (entry fee), a crew of 4 | mastery, Senior bones | bones vs Forge |
| **Stances** (**v0.10**) | per-post battle posture: Hold, All-out, Protect, Focus healer | the player's choice (by hand only) | ±15–20% attack or defence | — |
| **Workplace Incidents** (**v0.10**) | an event every 5 battle turns (max 3), ~41% help the crew | none | swings inside a battle | — |

### 1.3 How they talk to each other (the loops)

- **Core loop (0–8 h):** raid → gold → training, tiles and hires → stronger crew and board → deeper dungeon → bigger pots. This loop is healthy: crew and board both matter up to ~D6 (MARCUS-01 table).
- **Idle loop:** clear → hire a supervisor → offline gold → spend on the next frontier. It carries 76–96% of a session player's gold in hours 0–8 and almost none after 12 h (MARCUS-07).
- **Board loop (8 h onward):** gold → trap levels → % max-HP kills → pots → more trap levels. Hero power never enters it. Once gold find compounds, this loop is all that is left (MARCUS-01, -02).
- **Prestige loop:** clear D5+ → sell → shares → re-clear. Its payoff is power, but the late constraint is raid count, so the loop never closes (MARCUS-05).
- **Missing links:** Directors' levels feed nothing that scales. Shares don't shorten re-clears. Room levels feed crew stats, which no longer decide raids. Gear levels are capped below the drops. Gems buy gear and legendaries whose stats no longer decide raids.

---

## 2. Compatibility matrix

✓ = they cooperate; ⚔ = they fight; ∅ = they should talk but don't; — = no meaningful contact. Rows and columns are the same systems; each cell is explained below.

| | Board/traps | Crew & battles | Gold find | Supervisors | Buyout | Rollout | Directors | Remodel | v0.10 stances |
|---|---|---|---|---|---|---|---|---|---|
| **Hero curve** | ⚔ C1 | ✓ | — | — | ∅ C6 | — | ⚔ C8 | — | ⚔ C11 |
| **Board/traps** | | ⚔ C2 | ✓→⚔ C3 | ✓ | — | — | ✓ C8 | ⚔ C9 (VERA-01/05) | ⚔ C11 |
| **Crew & battles** | | | — | ∅ C4 | ∅ C6 | — | ⚔ C8 | — | ⚔ C11 |
| **Gold find** | | | | ✓ | ⚔ C6 | — | ✓ | — | — |
| **Supervisors** | | | | | ⚔ C5 | ✓ | — | ✓ C9 | — |
| **Buyout** | | | | | | ⚔ C7 | ✓ | — | — |
| **Auto-continue** | ✓ | — | — | ✓ | — | — | ∅ | — | ⚔ C10 |

- **C1 Hero curve ⚔ board.** Heroes grow 2× per dungeon, escalating 1.15 per step: ×2.4 × 10³ at D8, ×1.3 × 10¹⁶ at D20. Traps, Furnace scorch, Grill and the Sewer Lord's poison take a percentage of max HP, so the board ignores the curve completely. (MARCUS-01)
- **C2 Board ⚔ crew.** Once a board kills parties before the final gate, the crew only matters if heroes reach the Heart. At D8 they rarely do: doc 40 records a 2.1% battle win rate, and M-03 shows no change from doubling crew stats. Hiring, merging, careers, gear, Forge, Treasury, training, room levels and soul tuning then stop affecting outcomes. (MARCUS-01, -11)
- **C3 Gold find ⚔ every price.** Gold find stacks the company's luck and souls with *every posted monster's* gear (`goldFind` in `raid.ts:568–574`). More posts and better gear raise it with no cap, while building prices grow only per dungeon (1.45^n). (MARCUS-02)
- **C4 Supervisors ∅ crew.** Staff add +10% each to supervised income, but the training cap stops XP at the dungeon's band. A supervised dungeon is a parking lot, not a career. This is fine, but no link pays for moving veterans forward (doc 26 D2 is still open).
- **C5 Supervisors ⚔ depth.** Hiring a supervisor costs 2.4^n while its income grows 1.42^n. Payback on base income goes from 5.4 h at D5 to 75 h at D10 and 14,000 h at D20. Late supervisors are bought only because gold overflows. (MARCUS-07)
- **C6 Buyout ∅ the binding constraint.** Shares add power and gold, but late raids are decided by the board, and re-clears cost a fixed number of raids (5 + 6 + 8 + 10 per dungeon after that). Shares therefore don't shorten the thing that costs time. (MARCUS-05)
- **C7 Buyout ⚔ rollout.** Divisions, Item Audits, Case Files and the visible Career Renewal open only after a buyout. MARCUS-05 shows the buyout is never worth taking, so these departments are effectively locked. (MARCUS-06)
- **C8 Directors.** The Sewer aura (heroes start poisoned, a % of max HP) and the Foundry aura (traps +40%) feed the board loop and dominate. Director bodies scale with level but sit far below the crew, so levelling buys nothing. The hero curve outgrows the body at once. (MARCUS-08)
- **C9 Remodel ⚔ board, tile levels and supervisors.**
  - Chain Reaction (each neighbouring trap fires at 50%) on a row of traps multiplies every landing, and the % max-HP rule removes any ceiling (MARCUS-15).
  - The synergy income cap is hit by *every* remodelled board (13–20 synergies against a cap of 8) and by *no* untouched one (median 1–3). The +2% a synergy is therefore a flat +16% for anyone who remodels, with no trade-off between layouts.
  - Vera's build-site wall (VERA-01), the tray price (VERA-02) and banking at the Collect's board (VERA-05) come on top.
- **C10 v0.10 stances ⚔ Auto-continue.** A stance is stored per post and kept under Auto-continue. The picker only appears when playing by hand, and the best stance flips between tiers: All-out +6.2 points at D3 and −3.1 at D5; Hold −4.2 at D3 and +5.7 at D5 (doc 40). (MARCUS-12)
- **C11 v0.10 battle controls ⚔ the board.** Stances and incidents change battles, and battles stop deciding raids at about D8. Doc 40's own table shows stances within ±1.5 points at D8. (MARCUS-12)
- **Also checked:**
  - **Hoard after a buyout** (VERA-08): the cap is 6,000 gold after a buyout and in any division. It is confirmed, but it reaches few players because few buy out.
  - **Temps after hour 3:** cheap hires already fill 98% of desks (doc 26), so temps are a first-hours tool only.
  - **Exit Interview × head-count pricing × Mergers:** these cooperate (doc 36).
  - **Daily Briefing × Mergers:** see MARCUS-16.

---

## 3. Balance and pacing (simulator numbers)

### 3.1 Time to milestones by policy (hours of active play, medians of 4 seeds)

| Policy | D1 | D2 | D3 | D4 | D5 | D8 | D10 | D15 | D20 | D30 | D40 | D50 | deepest @10 h | @20 h | @40 h | real days for 40 h |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| active | 0.66 | 1.65 | 3.26 | 5.37 | 7.20 | 11.02 | 13.71 | 17.48 | 21.11 | 27.15 | 32.30 | 36.95 | 6.5 | 18 | **56.5** | 1.7 |
| attentive | 0.64 | 1.56 | 3.19 | 5.53 | 6.43 | 9.12 | 10.95 | 14.57 | 17.56 | 23.29 | 28.96 | 33.55 | 8.5 | 24 | 63.5 | 1.7 |
| remodel (designing player) | 0.64 | 1.56 | 3.19 | 5.53 | 6.03 | 7.82 | 8.94 | 10.06 | 11.22 | 13.81 | 15.92 | 17.82 | 14.5 | 63 | **196.5** (D97 at 26.0–29.5 h) | 1.7 |
| idle (3 × 20 min a day) | 0.66 | 1.30 | 1.89 | 2.68 | 3.21 | 4.60 | 5.94 | 8.07 | 10.47 | 15.91 | 21.05 | 25.67 | 19 | 37 | **81** | 35.7 |
| commuter (2 × 45 min) | 0.66 | 1.40 | 2.42 | 3.39 | 4.16 | 6.13 | 7.33 | 9.51 | 12.15 | 17.72 | 22.93 | 27.57 | 16 | 34 | 76 | 25.0 |
| merge-focused (doc 36) | 0.57 | 2.16 | 3.81 | 6.40 | 8.32 | 12.11 | 14.65 | 17.85 | 21.63 | 28.36 | 33.84 | 37.80 | — | ~18 | — | — |
| rollout-respecting (6 seeds, 20 h) | 0.59 | 1.61 | 3.23 | 5.60 | 7.46 | 11.29 | 14.09 | 17.80 | (2 of 6 seeds) | — | — | — | 6.5 | 17.5 | — | — |

**What the table says:**
- **Dungeon 1 is on target** (30–45 min, docs/38). So is Dungeon 5 for the active player (7.2 h).
- **The curve then bends the wrong way.**
  - Dungeons 1–5 take 7.2 h, and D5 → D10 takes another 6.5 h.
  - After that, D10 → D20 takes 7.4 h, D20 → D30 6.0 h and D30 → D50 9.8 h for 20 dungeons.
  - Clears per hour: **0.8/h (D5–10), 1.35/h (D10–20), 1.65/h (D20–30), 2.0/h (D30–50)**. The game speeds up the deeper you go.
- **Attentive play** (landing-aware forks and smart nudges) is worth 20% to D10 and +7 dungeons at 40 h (MARCUS-13).
- **Designing every board** (the same player plus `autoRemodel`) is the strongest strategy in the game. From the Remodel unlock at D4 (5.5 h), D8 falls at 7.8 h, D20 at 11.2 h and D50 at 17.8 h. The frontier win rate is 100% from hour 8, and the hero overflow at D97 (MARCUS-04) arrives at about 27 h (MARCUS-15).
- **Merging** costs about 1.1 h to D5 and converges by D20 (21.6 vs 21.1 h). Its payoff is a smaller head count (doc 36), not depth.
- **Respecting the rollout** costs about 3% (D10 at 14.09 vs 13.71 h), so the pacing tests are only slightly optimistic there (MARCUS-17).
- **Session players are 2.3× faster per active hour** (MARCUS-07). Per real day, an idle player reaches D10 on day 6 and D20 on day 11.

### 3.2 Currency curves (active player, medians)

| Hours | Gold in / h | Gold from (top) | Gold to (top) | Banked at end | Gems | Souls | Bones | Frontier win rate |
|---|---|---|---|---|---|---|---|---|
| 0–3 | 11k | pots 57%, supervisors 25%, tickets 14% | supervisors 50%, training 39%, tiles 7% | 1k | 0 | 10 | 9k | 54% |
| 3–8 | 82k | pots 50%, supervisors 38% | supervisors 59%, tiles 15%, training 13%, Forge 12% | 10k | 17 | 10 | 731 | 57% |
| 8–12 | 304k | pots 67%, supervisors 26% | tiles 45%, supervisors 28%, training 21% | 39k | 2 | 18 | 1k | 73% |
| 12–20 | 15.8 M | pots 92% | tiles 71%, training 23% | 3.2 M | 18 | 216 | 12k | 84% |
| 20–30 | 13.3 B | pots 94% | tiles 75%, training 18% | 2.2 B | 15 | 4k | 10.5 M | 90% |
| 30–40 | 3.1 × 10¹³ | pots 96% | tiles 95% | 9.4 × 10¹² | 22 | 654k | 1.7 B | 93% |

**Session players' gold comes from somewhere else.** The idle player's gold in hours 0–3 is **91% supervisor income** (440k gold/h of play), and 96% in hours 3–8. By hours 12–20 supervisors are down to 3%. At 40 h the final companies hold (seed `pace-a`; the per-hour medians above put the active player's gems at about 22):

| Policy | Gold | Souls | Bones | Gems | Talents | Rank | Worn gear L (min/median/max) |
|---|---|---|---|---|---|---|---|
| active | 3.0 × 10¹³ | 2.45 M | 1.6 B | 332 | 38/40 | 12 (since 27.3 h) | 100 / 100 / 117 |
| idle | 1.0 × 10¹⁷ (past 2⁵³) | 245 M | 4.9 × 10¹¹ | 27 | 40/40 | 12 | 100 / 100 / 166 |

### 3.3 Walls

- **Real walls exist only at D3, D4 and D5.**
  - Clears: D3 at 3.26 h, D4 at 5.37 h, D5 at 7.2 h, about 2 h each for the active player. The D3 → D4 gap ran 69–212 min across seeds.
  - The stall lists in doc 26 ("stuck stretches of 10+ min") are still there: 13–17 gaps of more than 45 min between clears, promotions or unlocks in the first 40 h. The longest are all before D10; the later ones are 45–65 min waits for the next clear (§4).
- **No wall after D8.** The gap between two clears shrinks to 30–40 min and stays there. The design's buyout premise, "the first run walls around dungeon 12–15" (design v0.5 §15, doc 26 §3.4.4), is false on v0.9.1.

### 3.4 What decides a raid (probe M-03 and M-07: 24 paired frontier raids)

| Company | Base win | Crew stats ×2 (shares +100%) | Crew at Lv 1, no gear | Monster levels halved | Traps reset to Lv 1 | Traps +10 levels | Minion rooms reset to Lv 1 |
|---|---|---|---|---|---|---|---|
| 3 h, D4 | 37.5% | **66.7%** | 29.2% | 37.5% | 37.5% | 54.2% | 37.5% |
| 6 h, D5 | 50.0% | 62.5% | **8.3%** | 37.5% | 37.5% | **91.7%** | 50.0% |
| 12 h, D8 | 95.8% | **95.8%** | **95.8%** | 95.8% | **0.0%** | 100% (1.9 min/raid) | 95.8% |
| 20 h, D19 | 8.3% | **8.3%** | 4.2% | 8.3% | 0.0% | **58.3%** | 8.3% |

At D4–5 the crew matters: doubling its stats is worth +29 points, and rookies lose 42 points. From D8 nothing about the crew matters and everything about the traps does.

### 3.5 Prestige: is the buyout worth it? (active player, 40 h, medians of 4 seeds)

| Plan | Buyouts (hour → shares each) | Second-run time to re-clear the same depth | Best depth at 40 h | Current-run depth at 40 h |
|---|---|---|---|---|
| never | — | — | **56.5** | 56.5 |
| at D5 every run | 13–14 × (3 shares) | ~2.5 h per loop | 5 | 2.5 |
| at D8 every run | 7–9 × (18) | 5.5 → 3.5 h as shares pile up | 8 | 5 |
| at D12 every run | 5–6 × (52) | 6.5, 6.1, 4.2, 4.3 h | 12 | 7.5 |
| at D20 every run | 3 × (163) | 7.7, 7.6 h | 20 | 12.5 |
| at D30 once or twice | 1–2 × (377) | 9.4 h | 30 | 14.5 |
| ladder D8 → D15 → D25 | 3 (18, 87, 260) | — | 25 | 15.5 |

- **Even a 377-share buyout (+754% gold, XP, bones and stats) needs 9.4 h** to re-clear 30 dungeons: about 290 raids at ~2 min.
- **The first run spends that time differently.** After D20 at 21 h, the never-sell player gains ~13 dungeons in the 7.7 h a D20 buyout spends getting back. After D30 at 27 h, it gains ~17 dungeons in 9.4 h.
- **The shares never catch up within 40 h.** Gold and stats are not what limits a late run (§3.4). Re-clears are 5, 6, 8, then 10 raids a dungeon whatever the shares (`partiesToClear`; doc 26 D3's re-clear discount was never implemented).

### 3.6 Dominant strategies (what a rational player converges on)

1. **From D4, rearrange every board into rows of traps** (Chain Reaction, MARCUS-15). It costs nothing and doubles the win rate.
2. **From ~D5, every spare gold goes to trap levels** (MARCUS-11). At 6 h, one hour of gold in tiles is worth +20.8 points and in training +0.
3. **Never buy out** (MARCUS-05).
4. **Seat the Sewer Lord** (or the Foundry Lord) in the frontier; the other four auras do nothing measurable (MARCUS-08).
5. **Equip gold-find gear on every posted monster**, because gold find is summed across the posts (MARCUS-02).
6. **Play in short sessions with offline gaps**, not long sittings (MARCUS-07).
7. **Pick the fork that lands on a trap and nudge onto traps**; Auto-path already does both (MARCUS-13).

### 3.7 Dead content for a rational player

- **Never seen:**
  - Divisions, Item Audits, Case Files and Career Renewal (behind the buyout, MARCUS-06);
  - Mythic Contracts in practice (600 gems, while gems hover at 15–35);
  - Director levelling (MARCUS-08).
- **Only matters before ~D8, then inert** (MARCUS-01, -09, -14):
  - hiring beyond the desks, Mergers, careers, the Forge, Treasury gear, training, room levels, soul fine-tuning;
  - Hiring Contracts and the theft defences (Finance theft nodes, Iron Vault, Security Detail).
- **Only matters in the first hours:**
  - temps (doc 26);
  - supervisors as an *investment* (after ~D10 they are a fee paid from overflow, MARCUS-07).
- **Tiny:**
  - Remodel's supervisor synergy bonus: +2–6% on untouched boards, a flat +16% (the cap) on any remodelled one, so it never decides a layout (MARCUS-15);
  - **v0.10** stances and incidents after D8 (MARCUS-12).

---

## 4. Progression timeline and dead zones

### 4.1 Rollout schedule mapped to the active player's median clears

| Active hours | What opens (docs/35 rules) | Tavern / rank |
|---|---|---|
| 0.66 (D1) | Trap building, Treasury, Forge (**v0.10:** Workplace Incidents) | — |
| ~1 | Daily Briefing (after 10 raids) | rank 2 at 1.0 h: uncommon recruits |
| 1.65 (D2) | Red Tape | — |
| 3.26 (D3) | Temp Agency, Strategy Board, Hiring Contracts (**v0.10:** stances) | rank 3 at 3.2 h |
| 5.37 (D4) | Room levels, Remodel, Board of Directors (3 departments in one memo, with up to 4 Lords at once) | — |
| 7.2 (D5) | Investor Buyout, Careers | rank 4 at 7.3 h: rare recruits |
| first trio | Mergers (whenever three match) | — |
| 9.4 | — | first rare monster |
| 10.8, 14.4, 16.6, 19.1, 21.2, 23.5, 25.5, 27.3 | — | ranks 5–12 (rank 6 at 14.4 h: epic recruits; first epic 16.2 h, first legendary 21.5 h) |
| 27.3 → 40+ | **nothing** | max rank |
| first buyout (never, for a rational player) | Divisions, Item Audits, Case Files, Career Renewal visible | — |

### 4.2 Gaps of more than 45 min between any clear, promotion, unlock or first (active, 40 h)

| Seed | Gaps (start → end, length) |
|---|---|
| pace-a | 1.6 h → rank 3, 76 min · **2.9 h D3 → D4, 148 min** · 5.4 h D4 → D5, 101 min · 7.4 h → first rare, 81 min · 8.8 h → D6, 83 min · 11.0 h D7 → D8, 75 min · 12.2–13.2 h, 55 and 67 min · 5 more of 48–55 min to 21 h |
| pace-b | 2.1 h → rank 3, 62 min · 3.6 h D3 → D4, 107 min · **5.4 h D4 → rank 4, 110 min** · D5–D9, 59–65 min · 8 more of 46–62 min to 35 h |
| pace-c | 1.8 h → rank 3, 92 min · 3.5 h D3 → D4, 69 min · 4.6 h D4 → D5, 95 min · D6–D12, 50–81 min · 6 more of 47–65 min to 33 h |
| pace-d | 1.5 h → D3, 93 min · **3.3 h D3 → D4, 212 min** · 6.9 h → rank 4, 55 min · D6–D10, 50–125 min · 10 more of 45–60 min to 30 h |

**Dead zones:**
1. **D3 → D5 (about 3.3 h → 7.2 h)** is the longest stretch of the game without a new department or rank. Its only events are the D4 clear, and in some seeds a promotion. This is also where Tommy's "walls" live (MARCUS-10).
2. **After 7.2 h, no department opens again.** After 27.3 h no rank does either. From then on the only "new" thing is the next dungeon number. Theme names cycle every 6 dungeons (Basement II, Crypt II …) on a 30–40 min treadmill. The rational player never opens the four post-buyout departments.

### 4.3 Is there always a clear next goal?

- **0–7 h: yes.** The Now/Long goals and the memos carry it, and every 1–2 h brings a clear and often an unlock.
- **7–12 h: mostly.** Each dungeon takes about an hour, and ranks and rare and epic recruits arrive.
- **12–27 h: a number goal only.** Next dungeon, next rank; decisions are trivial (§5).
- **27 h on: no.** There is no rank, no department and no wall. The buyout is the only offered goal, and it is a trap (MARCUS-05).

### 4.4 Is the prestige worth it, and when? Does the late game stay interesting?

- **The buyout: not at any depth within 40 h** (§3.5, MARCUS-05).
  - The best plan tested, one buyout at D30, ends at D30 against D56.5 for never selling.
  - A buyout would start to pay only if the run walled *and* re-clears were cheap. Neither is true today.
  - After MARCUS-01, -02 and -05, the target is a first buyout at D15–20 (about 15–25 h), paying back within 3–5 h.
- **The late game: no.**
  - After 12 h every decision in §5 has a fixed answer.
  - After 27 h nothing new arrives.
  - The only remaining number that moves is the dungeon counter, and for a designing player that counter reaches the overflow (MARCUS-04, -15).

---

## 5. Decision quality

| Choice | When | Trade-off today | Verdict | Change that makes it meaningful |
|---|---|---|---|---|
| Where gold goes (tiles / training / gear / supervisors / hires) | always | real at D3–D4 (all three about +4 points); from D5 tiles win | **trivial from D5** | MARCUS-01's board-fatigue cap makes the crew finish the raid, so tiles and crew are complements again |
| Roam vs keep crews | after D2 | roaming is faster (doc 26) and nothing says so | hidden answer | doc 26 D2 "Transfer team" (Relocate team exists; make old crews' value explicit) |
| Which Director, where | D4 on | Sewer or Foundry win; seating is free | **trivial** | aura scales with level; counter-parties per theme; Director preview on the threat read (MARCUS-08) |
| Buy out, and when | D5 on | never, within 40 h | **trivial (no)** | re-clear discount or head start; a wall that makes shares matter (MARCUS-05) |
| Which career path | Lv 10 | blind; late irrelevant | uninformed | measured preview ("this path in this post: +x% win"); cheap respec (MARCUS-18) |
| Merge or keep copies | first trio | ~1 h early cost, smaller head count later | **interesting** (doc 36) | keep |
| Fork at a junction | every raid | landing-aware is +20% to D10; Auto-path does it | computable | give corridors costs as well as landings (a toll, an ambush), so the best route depends on the party (MARCUS-13) |
| Red Tape nudge | from D2 | `bestNudge` is optimal and Auto-path uses it | computable | tokens with 2–3 rival uses (nudge, the **v0.10** complaint, "rush paperwork" for pot) |
| Memo choice | memo tiles | gold memos dominate; memos are paid even on a Leave (VERA-07) | trivial | memos that trade now for later (a memo that raises the next raid's pot, or a supervisor bonus) |
| Build site | build tiles | upgrade is best (VERA-01: free permanent levels) | trivial | VERA-01's cap; build sites offer a level *or* a one-raid boost |
| Temps | new dungeons | boss rooms only (doc 26) | settled | keep |
| Hire a supervisor | each clear | always, when affordable | trivial | it is a good idle beat; fix its cost curve so levels stay a choice (MARCUS-07) |
| Strategy Board branch | D3 on | Operations (traps) is the only one that moves late outcomes | **trivial late** | after MARCUS-01, HR and R&D (crew, skills) regain value; branch milestone choices (pick 1 of 2 at nodes 5 and 10) |
| Stance (**v0.10**) | D3 on, by hand | real at D3–D5 (±6 points), ~0 at D8 | interesting early, then moot | per-party recommendation, an Auto-continue "use recommended" option (MARCUS-12) |
| Remodel layout | D4 on | a row of traps (Chain Reaction) dominates; build-site walls (VERA-01) | **trivial and exploit-shaped** | a fire code against long trap rows, chains at a lower rate, synergies that trade against each other (MARCUS-15) |

---

## 6. Findings

### MARCUS-01 · High · Balance: board damage is a percentage of max HP, so from about Dungeon 8 the crew doesn't matter

**Evidence** (probes M-03 and M-07, 24 paired frontier raids; doc 40):
- **At D8 (12 h):**
  - doubling every monster's stats leaves the win rate at **95.8%**;
  - a crew of level-1 monsters with no gear and no careers also wins **95.8%**;
  - traps reset to Lv 1 win **0%**;
  - traps +10 levels win 100% and cut raid time from 4.2 to 1.9 min.
- **At D19 (20 h):** crew ×2 gives 8.3% → 8.3%; traps +10 gives 8.3% → **58.3%**.
- **At D4–D5 the crew still decides:** crew ×2 gives +29 points at D4, and rookies at D5 drop from 50% to 8.3%.
- **Doc 40:** at D8 the crew wins 2.1% of battles, and stance changes move the raid win rate by at most 1.5 points.
- **Why:** trap damage is `trapDamagePct(trap, level)` percent of each hero's max HP, capped at 30% from Lv 27 (`data05.ts`, `raid.ts:372–378`). Furnace scorch, Grill and the Sewer Lord's poison are also percentages of max HP. Hero power grows ×2 × 1.15^k per dungeon, but nothing on the board scales against it. A board's maximum effect is therefore fixed, and maxing a new board's traps costs roughly 330–500 first-raid pots of that dungeon (12 traps × 26 levels; the price and the pot both grow ~1.4× a dungeon). Once income passes that (MARCUS-02), every new dungeon is as easy as the last.
- **Consequence:** from ~11 h, the hiring, merging, careers, gear, Forge, Treasury, training, room levels, soul tuning, Directors' bodies and the **v0.10** stances and incidents only change how a raid *looks*, not whether it is won.

**Proposal: board fatigue.**
- A hero's HP lost to non-battle sources in one raid (traps, fires, scorch, memos, poison ticks between fights) can't take them below **30% of max HP** before the final gate.
  - Board kills stop; heroes "limp in".
  - Minion-room and boss-gate fights still kill.
- Keep the % damage: it still softens every party at every depth, which is the Boss Monster fantasy.
- The Heart crew must then finish a softened party, so crew power, the hero curve, stances and Directors all matter again. Tiles and crew become complements.
- **Tuning knob:** the floor percentage (20–40%), simulated with the doc 26 harness.

**Expected effect:**
- the M-03 "crew ×2" column moves at D8 and D19;
- the 12 h company's frontier win rate falls from 95.8% into a 55–70% band;
- the first run walls in the D10–D20 range, which restores the buyout premise (MARCUS-05) and the late sinks (MARCUS-09);
- D1–D5 pacing barely changes, because heroes there already die mostly in fights.

**Effort:** M (one rule in the board resolver, plus tuning runs; the pacing bands for D8+ need new targets).

### MARCUS-02 · High · Balance: gold find sums every posted monster's gear with no cap

**Evidence** (probe M-08, the 20 h `pace-a` company arranged at the frontier):

| Age | Gold find | Company (luck + souls) | Posted monsters | Sum of their gear | Top five |
|---|---|---|---|---|---|
| 3 h, D4 | +232% | 68 | 16 | 148 | 51, 33, 30, 30, 4 |
| 6 h, D5 | +318% | 82 | 16 | 216 | 112, 92, 12 |
| 12 h, D8 | +382% | 150 | 18 | 187 | 81, 73, 11 |
| 20 h, D19 | **+2,120%** | 276 | 21 | **1,553** | 342, 342, 302, 219, 127 |

- `goldFind` (`raid.ts:568–574`) adds `companyBonus(c).goldfind` (luck × 3, soul tuning × 2) to the sum of every posted monster's gear gold find, then folds in Finance ×(1 + 5% a node).
- A gold-find item gains +10% of its base per level, so an L100 epic gives about +209%. Posts and item levels both grow, so the sum grows without bound.
- **Gold per hour** (§3.2): 11k (0–3 h) → 82k → 304k → 15.8 M → 13.3 B → **3.1 × 10¹³** (30–40 h). Building costs grow only 1.45^n per dungeon.
- **From ~15 h a new board is maxed** within minutes of opening. Gold stops being a decision: 95% goes to tiles because nothing else is left to buy.

**Proposal:**
- Gold find counts the company bonus plus the **best two** posted monsters' gold find (or the average of the posted crew), not the sum.
- Apply a soft cap: effective = 300 × (1 − e^(−raw/300)), which approaches +300%.
- Keep Finance's multiplier.

**Expected effect:**
- gold find stays near +200–300% (the 3–6 h values);
- gold income grows roughly with pots (1.42 per dungeon);
- gold choices stay real past 12 h, together with MARCUS-01;
- dedicated gold-find gear stays a meaningful slot choice (a gold-find item instead of attack on a Heart defender) rather than a free stack on every desk.

**Effort:** S (one function and its tests; the economy bands need re-simulating).

### MARCUS-03 · High · Pacing: there is no late wall, and the game speeds up the longer you play

**Evidence** (§3.1–3.3):
- clears per hour go 0.8 (D5–10) → 1.35 (D10–20) → 1.65 (D20–30) → 2.0 (D30–50);
- the frontier win rate goes 54% (0–3 h) → 73% (8–12 h) → 93% (30–40 h);
- the active player is at D57 after 40 h and the idle player at D81;
- rank 12, the last, arrives at 27.3 h;
- after 7.2 h no department opens, and after 27.3 h nothing new arrives at all;
- doc 26 §3.4.4 already saw "late game has no wall" on v0.6.1. v0.9 still has none, and it now accelerates.

**Proposal** (after MARCUS-01/02, which create the wall):
1. Set pacing bands for the late game in `tests/v05-economy.test.ts`'s style: the frontier win rate at 20 h and 40 h in 45–70%, and clears per hour at 20–40 h ≤ the rate at 8–12 h.
2. Give every theme cycle (each 6 dungeons) one new **board rule** that changes play: for example, "II" boards have ambush corridors, "III" boards a second vault, "IV" boards champion-only gates. Depth then brings novelty, not only bigger numbers.
3. Make the last ranks slower and more meaningful: each rank from 8 to 12 unlocks one *rule* (a fourth gate, a second Director seat, a stance slot), not only desks and level caps.

**Expected effect:**
- a first run that plateaus around D15–25 in 20–30 h, where the buyout becomes the obvious next step (MARCUS-05);
- something new every 1–2 h through 40 h.

**Effort:** M.

### MARCUS-04 · High · Balance: hero HP overflows to Infinity at Dungeon 97, and the raid is then won in one roll

**Evidence** (probe M-09, the 20 h company with a D96–D99 board added):

| Dungeon | Hero max HP | Result |
|---|---|---|
| 96 | 3.0 × 10³⁰² | a normal loss (36 rolls, 10 battles) |
| 97 | **Infinity** | won in **1 roll**, 0 battles, **3.0 × 10¹⁸ gold** |
| 98 | Infinity | won in 9 rolls, 1 battle, 4.3 × 10¹⁸ gold |
| 99 | Infinity | won, 6.5 × 10¹⁸ gold |

- Infinity − Infinity is NaN: the first trap or fight leaves every hero at NaN HP, and the party counts as down.
- Gold passes 2⁵³ (9 × 10¹⁵) around D90, so sums lose precision. The idle player's 40 h company already banks 1.0 × 10¹⁷.
- **Reachability:**
  - **the designing player** (Remodel every board, MARCUS-15) *cleared* D97 at **26.0–29.5 h** in all four seeds and went on to D196;
  - the idle player is at D81 at 40 active hours (36 real days) and clears ~2.2 dungeons an hour there, so D97 comes at ~47–50 active hours, about 6–7 weeks;
  - the active player (D57 at 40 h, ~2.2/h) gets there at ~58 h.
- A-12 (doc 27) called this "unreachable on today's curve". It is reachable now.

**Proposal:**
- Clamp the hero exponent: `heroScale` in log space, and for n > 60 switch the per-dungeon step to a constant ×2 with no further escalation.
- Guard every `maxHp` and every pot with a finite check that throws in tests.
- Add an invariant to `audit-invariants`: no NaN or Infinity hero HP for n ≤ 200.
- Format big gold with mantissa and exponent, or move currencies to a log or BigInt representation before D90 is reachable.

**Expected effect:** no NaN wins. MARCUS-01 will slow the approach to D97, but it doesn't remove it.

**Effort:** S (clamp and guard); M if currencies move to big numbers.

### MARCUS-05 · High · Conflict: the Investor Buyout is strictly dominated, because shares buy power while the late constraint is the re-clear raid count

**Evidence** (§3.5):
- **Every plan ends shallower at 40 h** than never selling (D57): D5 loops reach 5, D8 loops 8, D12 loops 12, D20 loops 20, D30 reaches 30 and the ladder 25.
- **A 377-share buyout** (+754% gold, XP, bones and monster stats) still needs **9.4 h** to get back to D30, because the re-clear count is fixed:
  - 5 + 6 + 8 + 10 × (n − 3) raids;
  - `partiesToClear` has no discount after a buyout;
  - doc 26 D3's 3-raid re-clear was never implemented.
- **Shares barely speed up re-clears** (D12 loops: 6.5 → 4.2 h after four buyouts). They multiply gold and stats, and late raids are decided by traps (MARCUS-01), with gold in overflow (MARCUS-02).

**Proposal:**
1. **Fast-track re-clears:** a dungeon at or below the lifetime best depth (`milestones.cleared`) needs **one** won raid to clear after a buyout.
   - Expected: re-clearing 20 dungeons takes ~20 raids (~1 h), not ~180 (7.7 h).
2. **Shares as a head start, not only power:** for example, every 25 shares let the new run start one dungeon deeper, with its predecessors marked cleared and supervised at Lv 1.
3. **Only together with MARCUS-01:** a run that walls makes +x% stats matter.
4. Show the trade on the buyout sheet: "Your next run reaches D[best] in about [x] h."

**Expected effect:** a buyout at D15–20 pays back within ~3–5 h and becomes the natural answer to the wall, the way prestige works in AdVenture Capitalist and Melvor Idle.

**Effort:** M (the raid count rule, the buyout sheet, a re-simulated doc 26 §7 model).

### MARCUS-06 · Medium · Dead content: four departments sit behind a buyout no rational player takes

**Evidence:**
- Divisions, Item Audits, Case Files and the visible Career Renewal open "after the first buyout" (docs/35).
- MARCUS-05: never selling dominates through 40 h, so these departments stay closed for a player who optimises.
- **Case Files keep filing in the background** (probe M-06):
  - at 20 h, **3 of 9 pages are complete** (Knight 29/29, Paladin 24/24, Special Cases 15/15);
  - that is 90 gems, three Rare Chests and a Legendary Chest waiting behind a locked door;
  - gems are the one scarce currency (15–35 banked throughout).
- **Item Audits' pitch** is "mastery that never resets", but a buyout keeps item levels too (`investorBuyout` keeps the inventory), so mastery and Forge levels survive a buyout alike. Its real value is going **past L100**, and worn gear is at L100 by about 20–30 h (MARCUS-09).

**Proposal:**
- Case Files: after the **Dungeon 3** clear (claimable pages fill the D3–D5 dead zone, MARCUS-10).
- Item Audits: when the first worn item reaches **L100** ("Audit to go past the cap").
- Divisions: after the **Dungeon 10** clear, as a parallel goal when the HQ frontier slows (after MARCUS-01).
- Career Renewal stays at the first buyout (docs/38 C-3: one prestige at a time).

**Expected effect:**
- three departments reach every player who plays 10–30 h;
- the D3–D5 gap gets a reward beat;
- no rule change, only the rollout table.

**Effort:** S (rollout rows and grandfathering).

### MARCUS-07 · Medium · Conflict: session play is 2.3× faster per active hour, and the idle layer vanishes after 12 h

**Evidence** (§3.1–3.2):
- **Session players are faster per active hour:**
  - D10 at 5.9 h (idle, 3 × 20 min a day) and 7.3 h (commuter) against 13.7 h of continuous play;
  - D20 at 10.5 h and 12.2 h against 21.1 h.
- **Their gold is supervisor gold early:** 91% of the idle player's gold in hours 0–3, 96% in hours 3–8.
- **The idle layer then vanishes:** for every policy, supervisors are ≤3% of income after 12 h.
- **The cost curve explains it:** a supervisor costs 400 × 2.4^(n−1) and earns 200 × 1.42^(n−1) × levels × staff (probe M-05). Payback on base income (20 tile levels, 5 staff, Lv 1) is 5.4 h at D5, 26 h at D8, 75 h at D10, 1,035 h at D15 and 14,000 h at D20.
- **Two problems:**
  1. The most engaged players (long sittings) progress slowest per hour, and no active bonus offsets it.
  2. The idle fantasy ("a cleared dungeon keeps earning") stops being true at the point where the game most needs a second loop.

**Proposal:**
- Supervisor hire growth 2.4 → **1.5** per dungeon, and level cost growth unchanged. Payback is then ~5–8 h at every depth, and supervisors stay an investment.
- An **active streak bonus**: each consecutive raid in a session adds +5% raid gold, up to +50%, reset after 15 min idle. Long sittings then earn their keep without hurting session players.
- Keep the 8 h / 12 h caps. They already reward 2–3 sessions a day, which suits mobile.

**Expected effect:**
- per-active-hour pace for continuous and session players within ~1.5× of each other;
- supervisors 15–30% of income through 40 h.

**Effort:** S (one constant) plus M (the streak bonus with UI).

### MARCUS-08 · Medium · Decision quality: Directors are a free seat with two dominant auras and dead levels

**Evidence** (probe M-04, every joined Director seated at the frontier, 24 paired raids):

| Company | None | Basement (goblins +20% attack) | Crypt (DoTs +50%) | Vault (pot +25%) | Sewer (heroes start poisoned) | Foundry (traps +40%) | Tower (freeze +15%) |
|---|---|---|---|---|---|---|---|
| 3 h, D4 | 37.5 | 41.7 | **62.5** | 37.5 | — | — | — |
| 6 h, D5 | 50.0 | 50.0 | 62.5 | 50.0 | **79.2** | — | — |
| 12 h, D8 | 95.8 | 95.8 | 95.8 | 95.8 | 100 | 100 (2.8 min/raid, from 4.2) | 95.8 |
| 20 h, D19 | 8.3 | 12.5 | 12.5 | 12.5 | **41.7** | 29.2 | 12.5 |

- **The winners are the % max-HP auras** (poison, traps; MARCUS-01). The others do nothing measurable.
- **Director levels are dead:** the level-1 body has 1,149 HP and 211 attack, against 123k HP for the best crew at 20 h. The aura doesn't scale with level, so souls spent on levels buy nothing.
- **The simulator never seats a Director,** so every pacing band ignores a +30-point option (MARCUS-17).

**Proposal:**
- Auras scale with Director level: for example, aura strength × (1 + 2% a level), and the body scales with the frontier's hero tier rather than the goblin base.
- Rebalance the flat auras so each wins against some party (Basement against Knight-heavy parties, Tower against Rogues) and show "Best Director for this party" on the threat read.
- After MARCUS-01, cap Sewer's opening poison to the same fatigue floor.

**Expected effect:**
- the seat becomes a per-dungeon choice;
- souls get a late sink with an effect (MARCUS-09).

**Effort:** S–M.

### MARCUS-09 · Medium · Dead content: late currencies overflow, and the late sinks buy nothing that matters

**Evidence** (§3.2, final companies at 40 h):
- **Currencies:**
  - active: 3.0 × 10¹³ gold, **2.45 M souls**, **1.6 B bones**;
  - Strategy Board 38/40 done, max rank since 27.3 h;
  - idle: 1.0 × 10¹⁷ gold, 245 M souls, 4.9 × 10¹¹ bones.
- **Gear:**
  - worn gear sits at the **L100** Forge cap;
  - drops arrive above it, because the drop level follows `heroLevel(n)/2`: max L117 at D57 (active) and **L166** at D81 (idle). The Forge becomes pointless.
- **Gems** are the only scarce currency (15–35 banked). They buy chests and contracts, whose gear and monsters no longer decide raids (MARCUS-01).

**Proposal** (after MARCUS-01/02, which give crew power its value back):
- **Souls:** Director aura levels (MARCUS-08), and trap mastery that raises a trap's 30% cap by 1 point a level, at steep soul prices.
- **Bones:** Forge levels past 100 at bones-only prices, or Item Audits as the "past the cap" path (MARCUS-06).
- **Gold:** it should stay scarce through MARCUS-02. Long-tail gold sinks such as cosmetic office upgrades fit the company fantasy.

**Expected effect:** every currency has a live sink at 40 h.

**Effort:** M.

### MARCUS-10 · Medium · Pacing: the D3–D5 dead zone, and everything opens by 7.2 h

**Evidence** (§4):
- **The longest gaps:**
  - D3 → D4: 148, 107, 69 and 212 min across the four seeds (median ~108 min);
  - D4 → D5: 55–110 min.
- **D4 opens three departments in one memo:** Room levels, Remodel and Directors, with up to four Lords at once.
- After D5 (7.2 h) no department opens again on the main track.

**Proposal:**
- Spread the D4 bundle:
  - Directors at D4;
  - Remodel at the D5 clear, beside the buyout;
  - Room levels with Remodel.
- Put Case Files at the D3 clear (MARCUS-06). Its first claimable page lands in the D3–D5 gap; Special Cases is 12/15 at 3 h.
- Add a **mid-dungeon beat**: a "Regional Champion preview" after the 3rd win of each dungeon, naming the champion and its counter, so a 2 h dungeon has a midpoint goal.

**Expected effect:** no stretch over ~75 min without a clear, unlock or reward in the first 10 h.

**Effort:** S.

### MARCUS-11 · Medium · Decision quality: gold allocation has one answer from Dungeon 5

**Evidence** (probe M-02): one hour of gold (12 first-raid pots) spent cheapest-first in each sink.

| Company | Budget | Tiles | Training | Gear (Forge) |
|---|---|---|---|---|
| 3 h, D4 | 8,592 | +4.2 points | +4.2 points (13 levels) | +4.2 points (880 levels) |
| 6 h, D5 | 12,192 | **+20.8** | +0 (15 levels) | +0 (only 214 gold spendable: bones-bound) |
| 12 h, D8 | 34,920 | +0 at 95.8%, −0.5 min a raid | +0 | +0 |
| 20 h, D19 | 1,653,144 | **+16.7** | +8.4 (1 level for 1.0 M gold) | +0 (bones-bound) |

- At D4 it is a real three-way choice. From D5 it is tiles every time.
- Training's price grows ×1.6 a rank (`rankCostStep`), so late training is mostly the promotion tax.
- The Forge is limited by bones, not gold, so it isn't a gold decision at all.

**Proposal:** this is mostly MARCUS-01: with board fatigue, the Heart crew decides, and tiles (softening) and crew (finishing) become complements. Two cheap additions:
- the Home "Now" goal names the weaker half ("Your traps soften 70% · your Heart wins 40%: train or gear the Heart");
- the bones price of Forge levels tracks gold income, so gear becomes a gold decision.

**Expected effect:** the M-02 table shows two or three sinks within a few points of each other at every age.

**Effort:** S (with MARCUS-01).

### MARCUS-12 · Medium · Conflict (v0.10): battle controls tune the layer that stops mattering, and a stance set once persists under Auto-continue

**Evidence** (doc 40 §3 tables; M-03):
- **Stances fade with depth:**
  - they move the raid win rate by −6.3 to +6.2 points at D3 and D5;
  - at D8 they move it by −1.5 to +0.0;
  - incidents fall from 2.0–2.6 per battle early to 0.6 at D8.
- From D8 the crew's battles don't decide raids (MARCUS-01), so the whole v0.10 control layer is cosmetic for the long game on the current rules.
- **The sign flips between tiers:** All-out is +6.2 at D3 and −3.1 at D5; Hold is −4.2 at D3 and +5.7 at D5.
- **Auto-continue never adapts:** stances are stored per post and used under Auto-continue, and the picker only shows when playing by hand. A stance chosen for a D3 party is silently wrong two dungeons later, and nothing says so.

**Proposal:**
1. Ship v0.10 with MARCUS-01, or the controls only matter for about 8 h of play.
2. The battle intro and the threat read show a **recommended stance** for this party, from the same deterministic re-simulation `chooseBattleStance` already runs, on a scratch seed so it can't peek.
3. Auto-continue gets a "Use the recommended stance" switch (default on), or stances reset to Balanced when the post's dungeon changes tier.
4. Show non-Balanced stances on the Auto-continue confirmation.

**Expected effect:** stances become a by-hand edge that Auto-continue doesn't punish. With MARCUS-01 the ±6-point spread holds at every depth.

**Effort:** S.

### MARCUS-13 · Low · Decision quality: forks and nudges have a computable best answer that Auto-path already plays

**Evidence:**
- **The policy gap:** attentive play (landing-aware forks and `bestNudge`, the same rules as Auto-path) reaches D10 at 10.95 h against 13.71 h for the stock policy (−20%), and D63.5 at 40 h against D56.5.
- **The rule is simple:** "land on traps, avoid campfires" (`LANDING_SCORE`).
- Doc 38: Red Tape has "no measurable power gain at about one nudge a raid" in the probe. The gain comes from landing-aware play overall.

**Proposal:**
- Give corridors a cost as well as a landing (a toll, an ambush, a shortcut that skips a gate's alarm), so the best fork depends on the party and the alarm clock.
- Give Red Tape 2–3 rival uses: a nudge, the **v0.10** complaint, or "rush the paperwork" (+5% pot, once per raid).

**Expected effect:** by-hand play beats Auto-path in some raids and loses in others, instead of matching it.

**Effort:** S–M.

### MARCUS-14 · Low · Dead content: theft and its defences are inert late

**Evidence:**
- The frontier win rate is 90–93% after 20 h, so the rare loss's theft is 15% of banked gold, **capped at one pot**, against 10¹²–10¹³ banked (§3.2).
- Finance's theft −5% a node, the Iron Vault milestone (no item theft) and Security Detail (theft ×0.5) therefore defend nothing.
- VERA-06 adds that locking every item avoids item theft anyway.

**Proposal:**
- After MARCUS-01 the win rate falls back into a band, and theft matters again.
- Price theft from the raid's own pot, not the banked gold (for example 50% of the pot plus an item), so it scales with depth.

**Expected effect:** the Finance theft nodes and Security Detail become a choice.

**Effort:** S.

### MARCUS-15 · High · Balance: Remodel's Chain Reaction is the dominant strategy, and it removes any ceiling

**Evidence:**
- **Free swaps** (probe M-10: `autoRemodel` on the simulated company at its frontier, 24 paired raids; permits only, 0 gold):

| Company | Traps | Synergies before → after (chains) | Base win | Without chains | Remodelled | Remodelled, chains off |
|---|---|---|---|---|---|---|
| 3 h, D4 | 8 → 8 | 3 → 12 (6) | 37.5% | 37.5% | 37.5% | 37.5% |
| 6 h, D5 | 10 → 10 | 6 → 13 (7) | 50.0% | 41.7% | **95.8%** | 54.2% |
| 12 h, D8 | 14 → 14 | 4 → 15 (10) | 95.8% | 79.2% | 87.5% | 20.8% |
| 20 h, D19 | 9 → 16 | 5 → 20 (14) | 8.3% | 0.0% | **54.2%** | 4.2% |

  - At D5 the rearrangement alone is worth +45.8 points, and almost all of it is Chain Reaction (+41.6).
  - At D4 (Lv 1 traps) a chain of weak traps changes nothing: the effect grows with trap levels.
  - At D8 the base board already wins, and the redesign moves rooms, which costs a raid in 24.
- **Policy study** (the designing player, 4 seeds, 40 h):
  - D20 at 11.2 h, D50 at 17.8 h and **D196.5 at 40 h**, against D63.5 for the same player without Remodel;
  - the frontier win rate is 100% from hour 8 (1,871–2,006 wins in 1,904–2,030 raids);
  - D97, where hero HP overflows (MARCUS-04), at 26.0–29.5 h;
  - at 40 h it banks 2.0 × 10³³ gold and 1.8 × 10²⁰ souls.
- **Why:**
  - Chain Reaction fires every neighbouring trap at 50% of its damage (`trapMultAt`, `franchise.ts`). A trap in a row has two neighbours, so each landing deals about 2× its own damage.
  - A row of traps also means the party lands on a trap almost every roll.
  - The % max-HP rule (MARCUS-01) leaves no hero stat to answer it.
  - The Synergy Suite rearrangement is engine-only (`designSwaps`), but any player can make the same swaps by hand in the Remodel editor, and the tray sells more traps cheaply (VERA-02).
- **The supervisor synergy cap (the brief's example) is half true:**
  - untouched standard boards carry a median of **1–3 synergies** (probe M-01, 10 seeds × 10 dungeon numbers; range 0–5), and **0 of 100** reach the 8 needed for the +16% cap;
  - every remodelled board passes it (13–20 synergies).
  - So the income bonus is a flat +16% for anyone who remodels, and the cap means no layout choice ever trades income against raid power.

**Proposal:**
1. **A fire code** in `validateLayout`: at most **two traps in a row** along any route. This is the same kind of rule as the existing lobby rule.
2. **Chain Reaction** at 25% (from 50%), counting one neighbour only.
3. **Make synergies trade:** remove the supervisor income per synergy, or count it per *distinct* synergy type (max 8 types, +2% each), so a layout that mixes Warm Shift, Rested Staff and Security Detail earns what a trap row does.
4. Ship it together with MARCUS-01 (board fatigue), which caps what any trap layout can do on its own, and with VERA-01/02.

**Expected effect:**
- remodelling stays strong but not total: the D5 swap gain falls from +46 to roughly +10–15 points, to be re-measured;
- the designing player's 40 h depth lands near the attentive player's;
- layouts become a choice between synergies.

**Effort:** S (one validation rule, one tuning number, the income count), plus re-simulation.

### MARCUS-16 · Low · Conflict: the Daily Briefing "merge" objective counts only Forge item merges

**Evidence:**
- `counterFor('merge')` reads `stats.merges`, which only `mergeItems` bumps (`actions.ts:196`); `promoteMonster` never bumps it.
- The rollout names monster Mergers in its nudge ("three Common Goblin Grunts … merge"), while the objective rewards item merges.
- Doc 36 §9 raised this on 2026-12-23, and it is still open.

**Proposal:** count both, or split the objective into "merge gear" and "merge monsters".

**Effort:** S.

### MARCUS-17 · Medium · Opportunity: the pacing suite measures a different game from the one players get

**Evidence:**
- **What the stock policy player does differently** (`simulate.ts`):
  - it uses the Strategy Board from 0.56 h and careers from 1.1 h, where the rollout opens them at the D3 (3.3 h) and D5 (7.2 h) clears. This is worth ~3% to D10 (rollout player 14.09 h against 13.71 h);
  - it never seats a Director (worth up to +33 points, MARCUS-08);
  - it never buys out, never uses Divisions or Item Audits, and plays continuously, which is the slowest habit per hour (MARCUS-07);
  - it auto-equips by rarity × level, which accidentally stacks gold find (MARCUS-02).
- **Coverage:** no test looks past ~20 h, so MARCUS-03 and -04 are invisible to CI.
- **Long runs crash:** in runs over ~45 h the stock `spend` throws "That stat is already at its cap" from `buySoulLevel`. Its soul priority picks a capped crit or dodge level. The idle 56 h run and the remodel 40 h run both hit it; this review's driver wraps it.

**Proposal:**
- Add `rollout: true` gating and Director seating to the stock policy.
- Fix the soul-tuning pick: skip capped stats.
- Add long-horizon guards (skipped by default, run before a release): 40 h frontier win rate ≤ 80%, no non-finite hero HP to D150, and clears per hour at 30–40 h ≤ 1.2 × the rate at 8–12 h.

**Expected effect:** the next balance pass is measured on the real game, and CI catches a runaway.

**Effort:** S–M.

### MARCUS-18 · Low · Opportunity: career choice is blind

**Evidence:**
- 32 types × 3 paths = 96 paths across 23 effect kinds (probe M-06): 19 stat %, 12 post-wide stat %, 7 gold %, 6 heal-after-fight, and so on.
- The choice comes at Lv 10 (D5 for a rollout player) with only the effect text to go on.
- From D8 combat paths don't change outcomes (MARCUS-01), and the gold paths are capped at +50% a dungeon. The policy player picks combat paths, and its pacing doesn't move with them.

**Proposal:**
- A measured preview on the career sheet: "In its current post: +x% to this fight's win" (from the threat read).
- Respec once free per buyout.
- After MARCUS-01, re-check the 19 stat-% paths against the economy paths.

**Expected effect:** an informed, context-dependent choice.

**Effort:** S.

---

## 7. Top 10 recommendations, ranked

Ranked by how much of the game each one fixes, per unit of effort. Every one is a material gameplay change and needs Tommy's approval.

1. **Board fatigue (MARCUS-01).** Traps can't take a hero below 30% before the final gate, so the crew finishes the raid. This one rule makes crew power, the hero curve, Directors, gear, merging, careers, training and the **v0.10** stances matter again at every depth, and it creates the wall the buyout needs. M.
2. **A fire code for trap rows (MARCUS-15, with VERA-01/02).** At most two traps in a row, Chain Reaction at 25% with one neighbour, synergy income counted per distinct synergy. The free rearrangement that takes D5 from 50% to 95.8% and puts a designing player at D196 in 40 h becomes one good layout among several. S.
3. **Gold find that doesn't sum (MARCUS-02).** Company bonus plus the best two posted monsters, soft cap ~+300%. This stops the 10¹³ gold runaway and keeps gold a decision after 12 h. S.
4. **Overflow guard (MARCUS-04).** Clamp the hero exponent past D60, add finite checks, and add a no-Infinity invariant to D200. This prevents NaN wins at D97, which a designing player reaches at ~27 h. It can ship alone, first. S.
5. **Make the buyout pay (MARCUS-05).** One-raid re-clears up to the lifetime best depth, a shares head start, and a "next run reaches D[best] in [x] h" line. This turns the dominated prestige into the answer to the wall. M.
6. **Fix the rollout table (MARCUS-06, -10).** Case Files at D3, Item Audits at the first L100 item, Divisions at D10; Directors at D4; Remodel and room levels at D5; a champion preview mid-dungeon. Three hidden departments reach every 10–30 h player, and no gap runs past ~75 min in the first 10 h. No rule changes. S.
7. **Late pacing bands and long-horizon guards (MARCUS-03, -17).** Win-rate and clears-per-hour bands at 20 h and 40 h, rollout gating, Director seating and a Remodel player in the pacing suite, the soul-cap crash fixed. CI then sees the next runaway. S–M.
8. **Supervisor cost growth 2.4 → 1.5, and an active streak bonus (MARCUS-07).** The idle loop then lives past 12 h, and long sittings aren't the slowest way to play. S + M.
9. **Directors that scale and counter (MARCUS-08).** Auras grow with level, each aura has a party it beats, and the threat read suggests one. A free, trivial seat becomes a per-dungeon choice and a late souls sink. S–M.
10. **v0.10 stance recommendation and Auto-continue safety (MARCUS-12).** Recommended stance on the intro and the threat read, a "use recommended" switch under Auto-continue, stances shown on its confirmation. Ship it together with #1. S.

**Order:**
- #4 is a correctness fix and ships first, alone.
- #1, #2 and #3 change one another's numbers, so simulate them together as one balance pass, with the doc 26 harness and this review's driver.
- #5 and #7 follow on the new curve.
- #6, #9 and #10 are presentation or rules-light, and can ship in any point release.

---

## Appendix A: probe and run index

| ID | File | What it prints |
|---|---|---|
| Policy study | `tools/sim/marcus.sim.ts` (`MARCUS_STUDY=1`) | per policy: first-clear hours, deepest by hour, per-hour gold books (in and out by kind), gems, souls, bones, buyouts, timeline, final summary (JSON per policy) |
| M-01 | `tests/audit-probes/marcus-probes.test.ts` | synergies on untouched standard boards, 10 seeds × 10 dungeon numbers |
| M-02 | same | one hour of gold in tiles, training or gear; 24 paired frontier raids |
| M-03 | same | sensitivity: crew ×2, halved levels, traps to Lv 1, traps +10 |
| M-04 | same | every joined Director seated at the frontier |
| M-05 | same | hero scale, pots, supervisor income and cost, shares by dungeon; Hoard cap |
| M-06 | same | Case Files progress, talents, careers on the simulated company; career effect kinds |
| M-07 | same | level-1 crew with no gear; minion rooms reset to Lv 1 |
| M-08 | same | gold find split: company, posted monsters' gear |
| M-09 | same | D96–D99 boards on the 20 h company: hero HP and raid result |
| M-10 | same | `autoRemodel` at the frontier, with and without Chain Reaction (patched to 0% and restored) |

## Appendix B: v0.10 notes

The v0.10 findings (MARCUS-12, the v0.10 rows in §1, §2 and §5) are based on docs/40 §3. Its tables come from `tools/sim/battleControls.ts` on `v10-int` at `a0487f7`, and were cross-checked against this review's M-03 and M-07 (crew irrelevance from D8). No v0.10 code was run in this worktree. Vera's appendix B already covered the two-tab stance peek.
