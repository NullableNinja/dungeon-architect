# 44 · The v0.10 balance pass: board fatigue, the fire code, the gold-find cap and the rules that ride the new curve

**Change:** `20261224-claude-v10-balance-001` · **Base:** local `v1-int` at `391c17d` (v0.9.2 + v0.10 battle controls) · **Author:** Claude (systems designer-engineer sub-agent) · **Status:** built and measured; awaiting the lead's review and Tommy's playtest.

**Inputs:** [doc 41 §4 "v0.10"](41_AUDIT_ROADMAP.md) (steps 1–4, the success metrics, Decisions 3, 5–7, 12–14), [Marcus's review](audits/2026-12-24-marcus-systems.md) (MARCUS-01 to -18), [doc 40](40_BATTLE_CONTROLS.md) and [doc 43 W2](43_V1_PLAN.md).

**What this is:** the one simulated balance pass doc 41 asks for. Every rule here changes gameplay. The lead took Decisions 3, 5, 7, 12, 13 (a) and 14 under the owner's delegation; the extra curve tuning in §3.2 is this pass's own call and is flagged for the lead.

---

## 1. Decisions implemented

| Decision | Rule as built | Where |
|---|---|---|
| **D3 (keystone), R-006 board fatigue** | Traps, the Furnace, the Grill and memos can't take a hero below a floor of max HP; only fights down heroes. The floor ramps in: 0 before Dungeon 5, +10% a dungeon, **30% from Dungeon 7**. Statuses the heroes carry in from the board, and the Sewer Lord's opening poison, stop at the same floor inside a fight. | `data05.ts` (`RAID.fatigue*`, `fatigueFloorPctAt`, `boardHit`), `raid.ts`, `franchise.ts`, `divisions.ts`, `battle.ts` (`fatigueFloorPct`) |
| **D3, R-025 fire code and chains** | At most **2 traps in a row** along any corridor (`validateLayout` code `firecode`). Chain Reaction fires **one** neighbour (the strongest) at **25%** (was every neighbour at 50%). Supervisor income counts each **kind** of synergy once (+2% a kind, 8 kinds, cap +16%). | `franchise.ts` (`trapRows`, `fireCodeGrows`, `trapBreaksFireCode`, `synergyIncomePct`), `remodel.ts`, `dungeon.ts` (`addTrap`), `raid.ts` (`buildOptions`) |
| **D3, R-010 gold-find cap** | Gold find = company bonus (luck, soul tuning) + the **best two** posted monsters, then Finance, then a soft cap: full value to +150%, and above it the rest approaches **+300%** (`150 + 150 × (1 − e^(−(raw − 150)/150))`). | `raid.ts` (`GOLD_FIND`, `softCapGoldFind`, `goldFindParts`) |
| **D5** | The Temp Agency stays at the Dungeon 3 clear. | unchanged |
| **D7** | Dungeon 1 keeps its length (5 wins); no change. | unchanged |
| **D12, R-011** | Case Files at the **Dungeon 2 clear**; Item Audits with the **first level-100 item**; Divisions at the **Dungeon 10 clear**. Mid-dungeon beats: Hiring Contracts at the **4th win in Dungeon 3**; the Dungeon 4 bundle split into the Board at the **5th win in Dungeon 4**, room levels at the D4 clear and Remodel at the **4th win in Dungeon 5**. New rule kinds `wins` and `item_level`. Grandfathered: every department a save already had stays open (memo marks, usage signals; after a buyout the new rules count as met). [docs/35](35_FEATURE_ROLLOUT.md) is updated. The memo UI is unchanged. | `unlocks.ts`, `divisions.ts` (`divisionsUnlocked` reads the rollout) |
| **D13 (a), R-054** | A lock no longer protects from theft. Never a worn item, never loot from this raid, never the item under audit. Locks keep their sale, salvage and merge protection. v1.0 QA V1-06 (`20261225-claude-v1-perfqa-001`): "worn" means worn by a monster at a post (any dungeon's room or boss gate); gear parked on a monster in the break room can be taken like the stockroom's. | `raid.ts` (`escapeTheft`), Handbook copy |
| **D14, R-039** | A **recommended stance** per fight: every stance the post offers is re-simulated on 3 scratch seeds (never the fight's own seed, so it can't peek) and scored by fights won plus party HP removed; Balanced unless another beats it by 2 points. The battle intro tags it "Recommended". **Auto-continue** fights each post in it (this fight only: `raid.autoStance`); manual play and Auto-roll/Auto-path keep the player's own stance; a stance chosen by hand replaces it. The 3-incident cap and the 2.6 s intro stay. | `raid.ts` (`recommendedStance`, `applyRecommendedStance`), `RaidView.tsx`, `BattleControls.tsx` |
| **Step 1, R-078** | `REAL_PLAYER` (`{ rollout: true, directors: true }`): the policy player uses a department only once `isEarned` opens it (Strategy Board, careers, contracts, Forge, Treasury, temps), claims Case Files pages once they open, seats the recommended Director in the raided dungeon and levels it with souls. The Remodel player is `real-remodel` (attentive + `autoRemodel`, which now obeys the fire code). 40 h guards: `LONG_GUARDS=1` in tests/v10-balance.test.ts. | `simulate.ts`, `tools/sim/marcus.ts`, `tools/sim/balance.ts`, `tools/sim/balance.sim.ts` |
| **Step 4, R-082 board banking** | Any action that changes a supervised board (an upgrade, a trap added, a build site, a Remodel, a supervisor level) banks the period at the old board first (`withStaffBanking`). The income milestone divides by the standard plan's room and trap count when that is larger (`incomeTiles`), so removing low tiles can't lift the ×2 milestone. Closes VERA-05. | `staffing.ts`, `dungeon.ts` |
| **Step 4, R-064 card shrines** | Each card shrine deals **once per raid** ("The card shrine has already dealt this raid"), always with a skill on offer; stat cards count **×3** there (was ×2). | `raid.ts` (`CARD_SHRINE`, `dealt`) |
| **Step 4, R-081 Directors** | Auras grow **+2% a level** and are **×2 against a party they counter** (2+ heroes of their classes). The body fights at **50% + 2% a level** (cap 150%) of the strongest monster at the final gate when that beats its own stats; tenure on top. Counters: Basement knight/paladin, Crypt cleric/bard, Vault rogue/ranger, Sewer barbarian/paladin, Foundry mage/rogue, Tower ranger/mage. The threat read names the "Best Director for this party". | `directors.ts`, `battle.ts`, `raid.ts`, `Threat08.tsx` |
| **Step 4, MARCUS-07** | Supervisor hire cost growth **2.4 → 1.5** per dungeon (`MANAGER_COST`); level costs keep ×1.32 a level on that base. | `data05.ts` |

**Left for later** (doc 43 W2, todo): R-073 buyout rework, R-079 late targets and rank rules, R-032/R-074 offline cap and the active streak bonus.

## 2. Every tuned number

| Knob | Before | After | Why |
|---|---|---|---|
| `RAID.fatigueFloorPct` | — | 30 | Decision 3's starting point; the measured 20% and 30% curves differ by less than the seed noise (§3.2). |
| `RAID.fatigueFromDungeon`, `fatigueRampPct` | — | 5, 10 | A flat 30% from Dungeon 1 cost the D4→D5 stretch 1.8 h (D5 7.4 → 9.2 h); D1–D4 already turn on fights (crew ×2 is +29 points at D4). |
| `RAID.escalationCap` | 60 | **4** | §3.2 (D1–D4 are unchanged) |
| `RAID.lateDungeonPower` (new) | ×2 past D60 | **×1.3** per dungeon past D4 | §3.2 |
| `FRANCHISE.trapsInRowMax` (new) | — | 2 | Decision 3 |
| `SYNERGY_TUNING.chainPct` | 50, every neighbour | 25, the strongest neighbour (v0.10.3: 50, still one neighbour, §5) | Decision 3 |
| Synergy income | +2% per synergy | +2% per kind | R-025 |
| `GOLD_FIND` (new) | sum of every posted monster | company + best 2, knee 150, cap 300 | Decision 3 |
| `CARD_SHRINE` (new), `STAT_CARD_MULT` | every landing, ×2 | once per raid each, a skill guaranteed, ×3 | R-064 |
| `STANCE_ADVICE` (new) | — | 3 scratch seeds, 2-point margin | R-039 |
| `DIRECTOR_SCALE` (new) | — | aura +2%/level, counter ×2 at 2 heroes, body 50% + 2%/level (cap 150%) | R-081 |
| `MANAGER_COST.growth` | 2.4 | 1.5 | MARCUS-07 |
| Rollout | see §1 | see §1 | Decision 12 |

## 3. Results

### 3.1 How it was measured

- **The realistic player** (`REAL_PLAYER`, R-078) everywhere, so before and after are the same player on the two rule sets. "Before" is base `391c17d` with only the simulator changes copied in (a scratch worktree); "after" is this change. The old stock-policy numbers (Marcus's harness on `391c17d`, no rollout, no Directors) are in the last column for reference.
- **Long runs:** `tools/sim/marcus.ts` `drive`, seeds `pace-a` to `pace-d`, 40 h of active play, policies `real`, `real-attentive`, `real-remodel` (`BALANCE_STUDY=1 BALANCE_PARTS=long`).
- **Probes:** 24 paired frontier raids per seed (one raid = 4.2 points per seed), on the 12 h and 20 h companies and on "mid-frontier" companies (played to the D(n−1) clear, then on until 3 wins at Dn; `midFrontier`). The D5 swap probe uses the company 4 wins into D5, where Remodel now opens.
- **Stances:** the doc 40 study (every post on one stance, incidents on), 48 paired raids × 4 seeds, at the 12 h company and the D8 mid-frontier company.
- Command: `BALANCE_STUDY=1 BALANCE_RAIDS=48 npx vitest run --config tools/sim/vitest.config.ts tools/sim/balance.sim.ts` (JSON to `tools/sim/out/balance`).

### 3.2 Why the hero curve was retuned past Dungeon 4

Board fatigue removes the percent-of-max-HP damage that answered the escalating hero curve (×2 × 1.15^k a dungeon). Measured with fatigue on and the old curve (4 seeds, realistic player; the first two rows from `simulatePacing` snapshots, the rest from the 40 h driver):

| Curve | Floor | D5 clear (h, median) | Frontier at 12 h / 20 h / 40 h | Frontier win % 10–13 h / 30–40 h | Clears/h 8–12 → 30–40 |
|---|---|---|---|---|---|
| old (cap 60, ×2) | flat 30% from D1 | 9.2 | D7 / D9 / — | 21 / — | — |
| old | ramp from D5 | 8.3 | D7 / D9 / — | 13–25 (12 h probe) | — |
| cap 5, ×1.5 | ramp | 8.7 | D7 / D10–11 / D19–21 | 43 / 53 | 0.50 → 0.45 |
| cap 5, ×1.4 | ramp | 8.7 | D7 / D11 / D21–22 | 53 / 56 | 0.63 → 0.55 |
| cap 4, ×1.4 | ramp | 7.9 | D7 / D12 / D24–25 | 55 / 62 | 0.63 → 0.60 |
| **cap 4, ×1.3 (shipped)** | ramp | **7.8** | **D7–8 / D13–14 / D26–28** | **57–62 / 67** | **0.63 → 0.75** |
| cap 3, ×1.3 | ramp | 6.0 | D9–10 / D16 / D31–32 | 79 / 69 | 1.00 → 0.80 |
| cap 3, ×1.4 | ramp | 6.0 | D8–9 / D13–15 / D26–27 | 71 / 60 | 0.75 → 0.60 |

- On the old curve, any floor from 5% to 30% walls the first run at D7–D9 by 20 h (21–48% wins at 12 h). The floor's exact value matters less than its existence.
- **Cap 4, ×1.3** keeps D1–D4 exactly as designed (the D3–D5 walls the owner likes), puts the 12 h company in the 55–70% band and the 40 h company under 80%, and keeps the late clear rate flat. Cap 3 would also fix most dead zones, but it makes Dungeon 4 a ×1.3 step (from ×2.6) and pulls D5 to 6 h, so it was not taken.
- **This is the pass's own call, beyond Decision 3's wording;** the lead should confirm it. The floor itself ramps (§2) because a flat 30% from Dungeon 1 cost the D4→D5 stretch 1.8 h, where the crew already decides.

### 3.3 The success metrics, before → after

| Metric (doc 41 §4) | Target | Before (realistic) | After | Met? | Stock harness on 391c17d |
|---|---|---|---|---|---|
| Crew ×2 moves the win rate (M-03) | ≥ 15 points at D8 and D19 | D8 −7.3, D19 0 (bases 85%, 100%); 12 h −1.1, 20 h 0 | D8 +2.1 (base 88%: ceiling), D19 **+10.4**; 12 h company **+12.5**, 20 h **+13.6** | partly: the crew matters again (0 → +10–14) but under 15 | 12 h D8 0, 20 h D18 0 |
| Frontier win rate, 12 h company | 55–70% | 80.2% (probe, D8–10); 65.6% (driver, 10–12 h) | **60.4%** (probe, D7–10); **57.3%** (driver) | yes | 95.8% |
| Frontier win rate at 40 h | ≤ 80% | 91.3% (30–40 h) | **67.1%** | yes | 91.8% |
| Clears per hour, 30–40 h ÷ 8–12 h | ≤ 1.2× | 1.95 ÷ 0.75 = 2.6× | 0.75 ÷ 0.63 = **1.2×** (attentive 0.93×) | yes (at the limit) | 2.0 ÷ 0.75 = 2.7× |
| Designing player's 40 h depth ÷ attentive's | ≈ 1.2× | D155 ÷ D58 = 2.7× | D27 ÷ D26 = **1.04×** | yes | D164 ÷ D62 = 2.6× |
| D5 trap-swap gain (free autoRemodel) | ≈ +10–15 points | +15.6 (company 4 wins into D5) | **+0.0** (base 94%) | overshoot: the swap no longer helps at D5 | Marcus: +46 (v0.9.1) |
| Gold find at 20 h | ≤ ≈ +300% | +2,171% (median) | **+297.5%** | yes | +1,572% |
| Non-finite value to D200 | none | 0 | **0** | yes | 0 |
| Stance spread at D8 (doc 40 study) | ±5 points | 0 to +2.6 (D8); 0 (12 h) | **−3.1 to +1.6** (D8, base 83%); −1.6 to +2.1 (12 h, base 58%) | no: wider, but ±3 | ±1.5 (doc 40) |
| Dungeon 1 median (10 seeds) | 30–45 min | 38.8 min | **39.4 min** | yes | 39.6 min (4 seeds) |
| Gaps over 75 min in the first 10 h | none | 1–4 a seed, longest 176 min | 1–3 a seed, longest **141 min** | no: fewer and shorter | 13–17 gaps of 45+ min (Marcus) |

**Other numbers that moved** (realistic player, 40 h driver, medians of 4 seeds): D5 clear 6.95 → 7.84 h; D10 13.2 → 14.6 h; D20 20.3 → 30.1 h; depth at 40 h D54 → D26.5. The early pacing guards (D1, rank 3, D2, D3, monster #20, starved desks) all stayed green.

### 3.4 What fell short, and what would close it

- **Crew ×2 (≥ 15 points):** the crew moves the result by 10–14 points where the base win rate has room (12 h, 20 h, D19), from 0 before. At the D8 mid-frontier company the base is 88%, so doubling the crew has nowhere to go. Candidates: the M-03 "crew levels halved" column, or a probe on a company that is losing; or more crew-side power at depth (R-079 rank rules).
- **Stances (±5):** with fights deciding raids again the spread is ±3, up from ±1.5, but under ±5. The stance numbers themselves (±15–20% ATK/DEF) were tuned for D2–D5 in doc 40; a ±25% pass would be the next step, with its own study. Not done here, because doc 40's values are lead-approved.
- **D5 swap gain:** the free rearrangement now gives nothing at D5 (the fire code, the one-neighbour 25% chain and fatigue together). Remodel still pays through synergies (Security Detail, Warm Shift, Rested Staff) and permits; if the owner wants trap layouts to matter more, Chain Reaction at 35% is the knob.
- **Dead zones:** the longest stretches are D3 → D4 (124–141 min) and D2 → D3 (up to 91 min). The rollout now has mid-dungeon beats (Contracts, the Board, Remodel), Case Files pages and the ranks, but Dungeon 4 still takes about 3 h. A beat at the 7th win of Dungeon 4 (stances or a "Regional Champion preview", MARCUS-10) would close it; stances were left at the D3 clear because doc 40 set them there.

## 4. Saves, determinism and copy

- **Saves:** every new field is optional and repaired: `RaidState.autoStance` (kept only during a battle, a known stance) and `RaidState.dealt` (tile indices). Old floor plans that break the fire code keep their tiles and keep working; an edit may not add another row (as the v0.9.2 caps). Golden saves round-trip unchanged (save-corpus suite green).
- **Determinism:** the recommendation runs on scratch seeds and never touches the real fight; the guaranteed shrine skill draws from its own stream (`v10-shrine-skill`), so every other draw is unchanged.
- **Copy (theme09 tokens, no emoji):** the trap and corridor drawers explain the fatigue floor for that dungeon; the corridor drawer and the Remodel editor say "Fire code: at most 2 traps in a row." (and the editor gives Chain Reaction's 25%); the battle intro tags the "Recommended" stance (`--v10-rec-*`, mapped to the v0.9 mustard in theme09.css); the Crew personnel file states the gold-find cap; the Handbook theft lines say locked items can be taken; the raid log says when board fatigue holds a hero.

## 5. v0.10.3 follow-up: the four missed metrics

**Change:** `20261224-claude-v10-balance-002` · **Base:** local `v1-int` at `ff637d2` (v0.10.2 live) · **Author:** Claude (systems designer-engineer sub-agent) · **Status:** built and measured; awaiting the lead's review (the hero-stat split in §5.2 is this pass's own call, like §3.2) and Tommy's playtest.

### 5.1 What was wrong

- **Crew ×2 and stances.** Past Dungeon 4 every hero stat grew ×1.3 a dungeon. HP and armour both grew, so toughness grew ×1.69 a dungeon while the crew's damage grew about ×1.28. Crew hits needed to down a hero (median hero HP ÷ a median crew hit after armour; 3 seeds, the company 3 wins into the dungeon):

  | Dungeon | 2 | 3 | 4 | 5 | 8 | 12 | 24–28 (40 h company) |
  |---|---|---|---|---|---|---|---|
  | Hits, v0.10.2 | 20–25 | 40–66 | 91–675 | 211–340 | 1,078–4,597 | 2,061–7,240 | 137,000–174,000 |

  A fight ends at 120 actions, so from D5 on no crew could down a hero with hits. Fights were decided by percent effects only: board statuses, bleed that doubles on every crit (358 → 45,824 in one fight), Paladin self-heal (20% of max HP). Doubling crew stats changed nothing, and stance ATK/DEF ±20% hardly mattered.
  - A small party's armour also took the full size bonus. A solo D8 Paladin had DEF 6,650 against a crew hit of about 900 (4 damage a hit).
- **D5 trap swap.** The free rearrangement makes Chain Reactions, Warm Shifts, Rigged Shrines and Security Details. Of those, only Chain Reaction (25% of one neighbour) and Rigged Shrine (no 10% blessing) touch a raid. Security Detail only cuts theft. Warm Shift heals staff who survive a fight in their room, which only happens at the 120-action stalemate.
  - One more cause, a bug: on boards saved before the fire code, the Synergy Suite plan was often refused ("Fire code: at most 2 traps in a row"). Its swaps were checked against the starting row count, but the confirm checks every swap on its own. So the designing player's swap did nothing.
- **Dead zones.** Gaps over 75 minutes sat in Dungeon 3 (Contracts wait for the 4th win after a 9-loss streak), in Dungeon 4 (2–3.8 h, up to 33 raids) and in Dungeons 5–7 (8 seeds, 3 policies). One unlock beat inside Dungeon 4 could not close them: a win-based beat waits out the loss streak, and a raid-count beat fires once.

### 5.2 Rules as built

| Rule | As built | Where |
|---|---|---|
| **Hero stats split past the cap** | Attack and magic keep ×1.3 a dungeon past Dungeon 4. HP grows ×1.33. Armour (def, res) grows ×1.05, and a party of one to three takes the square-rooted size bonus on armour, as it already did on damage. D1–D4 parties are byte-identical. | `data05.ts` (`RAID.lateHpPower`, `lateDefPower`, `lateDefSizeRoot`), `heroes.ts` (`lateStatMult`) |
| **Milestone crate** | Every 8th raid played in a Headquarters dungeon not yet cleared, from Dungeon 2, Head Office sends a free Supply Crate (2 items).<br>- Wins and losses both count.<br>- A Leave before any fight or gate doesn't count (the exit-toll rule, so turn-0 Leaves can't farm it). Replays and divisions don't count either.<br>- The clearing raid never pays one: the clear is its own beat.<br>- The statement shows "Milestone crate (raid N here): Supply Crate: 2 items". | `data05.ts` (`MILESTONE_CRATE`), `raid.ts` (`finishRaid`, `RaidOutcome.milestoneCrate`), `dungeon.ts` (`crateRaids`), `save.ts`, `DungeonsScreen.tsx` (one statement row) |
| **Chain Reaction** | 25% → 50% of the strongest neighbour. Still one neighbour, still the fire code. | `franchise.ts` (`SYNERGY_TUNING.chainPct`) |
| **Hold the line** | ATK −15% / DEF +20% → ATK −10% / DEF +25% (copy updated). | `battleControls.ts` |
| **Designed plans on pre-fire-code boards** (bug) | The fire-code check counts rows against each round's plan, so every Synergy Suite and Trap Gauntlet plan confirms. | `remodel.ts` (`designSwaps`) |
| **Simulator** | The Marcus driver logs a milestone crate as a `reward` event. It also has an `onRaid` hook for the dead-zone study. | `tools/sim/marcus.ts` |

### 5.3 Every tuned number

| Knob | Before | After | Evidence (realistic player, `pace-a`–`d` unless noted) |
|---|---|---|---|
| `RAID.lateHpPower` (new) | 1.3 (= the step) | **1.33** | HP growth sets the depth at 40 h. Before the crate: HP 1.35 with armour 1.0 → D35 and ratio 1.47; HP 1.4 with armour 1.0 → D31–32 and ratio 1.2. **HP 1.33 with armour 1.05 → D32 and ratio 1.2.** HP 1.36 with armour 1.05 → ratio 1.36, because 8–12 h slows. |
| `RAID.lateDefPower` (new) | 1.3 | **1.05** | Armour 1.3 makes fights stalemates (the table in §5.1). Armour 1.0 with HP 1.33 gives ratio 1.53 and 85% at 40 h. Armour 1.08 with HP 1.3 gives ratio 1.13. |
| `RAID.lateDefSizeRoot` (new) | false | **true** | On the full size bonus, a solo Paladin's armour squared its toughness. A solo D8 Paladin now needs a third of the hits (test). |
| `RAID.lateDungeonPower` | 1.3 | 1.3 (unchanged) | Raising hero attack to 1.45–1.6 (with HP 1.2–1.3 and armour 1.0) did not hold the crew back: D39–D61 at 40 h. |
| `MILESTONE_CRATE` (new) | — | every 8 raids, from D2, Supply Crate | Offline sweep on the dumped timelines: every 6–9 raids closes all gaps (8 seeds × 3 policies); every 10, worst gap 79–84 min; every 12, 87–90. 8 keeps a margin. |
| `SYNERGY_TUNING.chainPct` | 25 | **50** | Free D5 rearrangement gain, 8 seeds × 24 raids: 25 → +1.5, 35 → +2.6, 40 → +0.5, 45 → +5.7, **50 → +7.8** (official 4 seeds +10.4). Warm Shift 25 → 50 changed nothing (§5.1). Fatigue from D6 changed nothing (+1.5). |
| `STANCES.hold` | −15 / +20 | **−10 / +25** | In the per-party study (§5.5) Hold was never the best answer to any party on the new curve. Hold −5/+30 took Protect's parties; −10/+25 shares them. Protect at 65% guard did worse. |
| Raid step inside a dungeon (tried, not shipped) | 8% a raid | 8% | 16% and 24% from D5 lowered the D8 base but cut the crew ×2 move (8 seeds: +9.9 and +8.3). |

### 5.4 The success metrics, before → after

Official: 4 seeds (`pace-a`–`d`), 24 paired raids a probe, 48 for stances, 40 h drivers. "16 seeds" adds `pace-e`–`p` for the probes; each probe is one party slot per seed, so read a 4-seed probe as ±10 points.

| Metric (doc 41 §4) | Target | v0.10.2 (§3.3) | v0.10.3 | Met? |
|---|---|---|---|---|
| Crew ×2 at D8 | ≥ 15 | +2.1 (base 88%) | **+12.5** (base 76%); 16 seeds +10.4 | no: 7 of 16 D8 slots stay at 92–100% with any crew |
| Crew ×2 at D19 | ≥ 15 | +10.4 | **+12.5**; 16 seeds **+16.1** | on 16 seeds; 4-seed probe +12.5 |
| Crew ×2, 12 h / 20 h company | (M-03 by age) | +12.5 / +13.6 | **+30.2** / +11.5; 16 seeds **+20.3 / +17.2** | crew matters by age |
| Crew levels halved, D8 / D19 | — | −1.0 / −1.0 | −3.2 / −4.1 | — |
| Frontier win, 12 h company | 55–70% | 60.4% probe; 57.3% driver (10–12 h) | **60.2% driver**; probe 53.1% (16 seeds 69.3%) | driver yes; the 4-seed probe is 2 points under |
| Frontier win at 30–40 h | ≤ 80% | 67.1% | **77.8%** | yes (40 h guard green) |
| Clears per hour, 30–40 h ÷ 8–12 h | ≤ 1.2× | 0.75 ÷ 0.63 = 1.2× | 0.9 ÷ 0.75 = **1.2×** (attentive 1.2×, designing 1.14×) | yes (at the limit, as before) |
| Designing ÷ attentive depth at 40 h | ≈ 1.2× | D27 ÷ D26 = 1.04× | D34 ÷ D31.5 = **1.08×** | yes |
| D5 trap-swap gain (free autoRemodel) | +10–15 | +0.0 (base 94%) | **+10.4** (base 71%); 8 seeds +7.8; 16 seeds +4.4 | yes on the 4 seeds; smaller on more seeds |
| Gold find at 20 h | ≤ +300% | +297.5% | **+299%** | yes |
| Non-finite value to D200 | none | 0 | **0** | yes |
| Stance spread (doc 40 study) | ±5 at D8 | −3.1 to +1.6 (D8); −1.6 to +2.1 (12 h) | D8 **−4.2 to +3.1** (base 77%); 12 h **−2.6 to +6.8** (base 52%) | 12 h yes; D8 ±4 |
| Dungeon 1 median (10 seeds) | 30–45 min | 39.4 | **39.4** | yes (D1–D4 heroes unchanged) |
| Gaps over 75 min in the first 10 h | none | 1–3 a seed, longest 141 | **none**: 3 policies × 4 seeds; realistic player on 8 seeds | yes |

**Other numbers that moved** (realistic player, 40 h, medians of 4 seeds):
- Clears: D3 3.6 h; D4 5.7 h; D5 7.84 → 6.85 h; D10 14.6 → 13.5 h; D20 30.1 → 26.1 h.
- Depth at 40 h: D26.5 → D32 (attentive D31.5, designing D34).
- Every pacing guard is green with no threshold moved: D1 median, rank 3, D2/D3 clears, monster #20, starved desks, WP-01.

### 5.5 Stances by party (where "each should win in some matchup" is checked)

- **Method:** 48 paired raids per party slot, incidents on, every post on one stance. 8 seeds at the 3 h, 6 h, D8 and 12 h companies (32 slots).
- **Best stance per slot:**
  - All-out: 17.
  - Focus the healer: 5 (healer parties at D8 and 12 h, +10 to +27).
  - Hold the line: 2 (tank parties at D3–D4, +17 and +27).
  - Protect the boss: 1, tied with Hold (a D4 tank party, +17).
  - Balanced: 7 (slots every stance wins or every stance loses).
- **Spread:** inside one slot, stances spread from −31 to +29 points.
- **No stance is best everywhere.** All-out leads where fights run to the action cap (the crew needs damage before turn 120). It is −10 against the tank parties that Hold and Protect answer.

### 5.6 Saves, determinism and copy

- **Saves:** `DungeonState.crateRaids` and `RaidOutcome.milestoneCrate` are optional.
  - Repair keeps a whole count ≥ 1, floors a fraction and drops anything else. An old save starts at 0.
  - The count sits before `incomeDust` and `chords`, where a reload's repair puts it, so a reload at every raid stage still gives the same save.
  - Golden saves round-trip unchanged.
- **Determinism:** the crate opens through `openChest` on the company seed and `chestsOpened`, like every reward chest. No rng stream moved. D1–D4 hero parties are identical.
- **Copy:**
  - the statement row for the crate;
  - Hold's stance line ("DEF +25%, ATK −10%");
  - Chain Reaction's 50%, read from the table by the synergy text and the Remodel editor.

  No other UI changed.

### 5.7 What is still short, and the next knob

- **Crew ×2 at D8.** 7 of 16 D8 slots are 92–100% for any crew, and a few are threshold fights, where Paladin self-heal (20% of max HP) outheals any crew.
  - Next knob: stat-based Paladin self-heal, or capped bleed doubling. Both are combat rules, for the lead.
  - Doc 41 also lists a 4th gate (R-079).
- **Stances at D8.** ±4 at the D8 slot company, ±7 at 12 h.
  - Larger magnitudes (Hold −20/+30, All-out +30/−20) moved D8 by under 1 point and made All-out stronger.
  - The next lever is the same: fights that end before the action cap.
- **12 h probe.** 53.1% on 4 seeds, against 60.2% on the driver and 69.3% on 16 seeds. Read it as slot noise, not a shift. The driver is the steadier measure.
- **D5 swap on more seeds:** +4.4 on 16. Warm Shift could become a real rule (for example, staff come back once a raid). It now pays only at stalemates.

## 6. v1.0 readiness pass (readiness #1, #2, #4, #9–#12 and QA V1-05)

**Change:** `20261225-claude-v1-econ-001` · **Base:** local `v1-int` at `9225d33` (0.10.8) · **Author:** Claude (systems designer-engineer sub-agent) · **Status:** built and measured; awaiting the lead's review and Tommy's playtest. Inputs: [the readiness audit](audits/2026-12-25-v1-readiness-experience.md) items 1, 2, 4, 9–12, the QA audit's V1-05 and the doc 43 decisions on readiness #1, #2 and #12.

### 6.1 How it was measured

- **Players:** the realistic player (`REAL_PLAYER`) on seeds `pace-a` to `pace-d`. "Continuous" plays 40 h straight (about 2 real days). "Idle" is the new `real-idle` policy in the balance runner: 3 sessions of 20 min a day (1 h of play a real day, 35 real days for 40 h). Supervisors pay offline exactly as `claimIncome` pays them.
- **Before** is the readiness audit's run on v0.10.6 (it reproduces §5.4) and, for fights, buyouts and the early walls, the same probes on a scratch worktree of `v1-int` without this change.
- **Runner:** `BALANCE_STUDY=1 BALANCE_PARTS=long,idle BALANCE_POLICIES=real,real-remodel npx vitest run --config tools/sim/vitest.config.ts tools/sim/balance.sim.ts` (JSON to `tools/sim/out/balance`). New in `tools/sim/balance.ts`: best depth at 10/20/30/40 h, the 8–12 h win rate, the gold peaks and real days in `longStudy`; `fightStudy` (each fight's playback seconds at 4×, from the battle screen's own beat timing in `ui/beats.ts`); `stanceSlot` (§5.5's per-party study, one row per slot). The driver (`tools/sim/marcus.ts`) records gold peaks.
- Paired probes are 24 raids per slot (48 for stances); one raid is 4.2 points per seed.
- The fight, stance, remodel and crew ×2 tables use 12, 20 and 40 h companies generated on this change's rules before the last early-wall step (D2 raid 4); that step changes nothing past D2.

### 6.2 Rules as built

| Item | Rule | Where |
|---|---|---|
| #1 offline taper | Supervisors pay full rate while the player is active (`CompanyState.lastActive`, stamped by the app after every action) and for **30 minutes** after; then each further 18 minutes pays half the one before, up to the offline cap (8 h, 12 from rank 4). A night away banks about **0.9 h** of pay (it banked 8–12). Gold, souls, XP, gems and gear all follow it; `Income.hours` stays the time paid for, so the clock-debt rules are unchanged. | `data05.ts` (`OFFLINE`, `offlinePayHours`), `dungeon.ts` (`pendingIncome`), `away.ts` (`markPresent`, `awayPayLine`), `V04App.tsx` (one line), `save.ts` (`lastActive`, optional) |
| #1 supervisor growth | Past Dungeon 4 a supervisor's income grows **×1.3** a dungeon (was the raid pot's ×1.42) and **+15%** a level (was +25%; ×2 every 10th level kept). D1–D4 are unchanged. | `data05.ts` (`SUPERVISOR_INCOME`, `supervisorDungeonMult`, `managerMult(level, n)`) |
| #1 guard | `LONG_GUARDS=1`: the idle player's frontier win at 30–40 h ≤ 80%, its depth at 40 h ≤ 1.5× the continuous player's, gold under 10¹² by day 35, at least 30 real days. | `tests/v10-balance.test.ts` |
| #2 first walls | A company that never sold meets raid 3 of D1 (the Pocket Patrol) and raid 3 of D2 (the Rival Interns) at **80% HP / 90% attack**, and raid 4 of D2 at **85% / 90%** (softening raid 3 alone moved the D2 wall to raid 4). Every other raid, replays, divisions, D3 on, and every company after a buyout are unchanged. | `firstSession.ts` (`FIRST_COMPANY`, `firstCompanySoft`), `raid.ts` (`startRaid`) |
| #2 autopilot | The statement of the 2nd loss in a row (and later ones) carries `autopilotPause: { losses }`; `AUTOPILOT.pauseAfterLosses` = 2; `autopilotShouldPause(c)`. The UX pass's own 2-loss pause (`ux2/LossPause.tsx`) agrees with it. | `raid.ts` |
| #4 sudden death | From Dungeon 5 (where board fatigue starts), from action 24 the fight's clock runs **6×** faster: every hit and heal on both sides counts 6 times, damage over time √6 times, and Overtime and the 120-action cap are read on that clock. A fight ends by action 40. The log says "SUDDEN DEATH!". D1–D4 fights are byte-identical. | `data.ts` (`TUNING.suddenDeath*`), `battle.ts`, `raid.ts` |
| #9 re-clears (R-073) | After a buyout every HQ dungeon up to the best depth ever cleared is a **one-raid re-clear** (its champion raid). The Buyout screen says "Your next run reaches D[best] in about [x] h" (4 minutes a dungeon plus 10, to the half hour). Home, Defend and the next-step helper show the 1-raid count. | `dungeon.ts` (`isReclear`, `raidsToClear`), `raid.ts`, `buyout.ts` (`NEXT_RUN`, `nextRunLine`), `Buyout.tsx`, `HomeScreen.tsx`, `defend.ts`, `goals.ts`, `nextStep.ts` |
| #10 stances | All-out +20/−15 → **+15/−35**; Hold −10/+25 → **−5/+35**; Protect ATK −10 → **−5**. Copy and doc 40 updated. | `battleControls.ts` |
| #10 autoRemodel | The designing player's plan is kept only if it scores at least as well as the old board on 16 paired scratch raids (counters far past any real raid, so it never peeks). The simulator's designer re-tries a refused plan only when the board, permits or a 20-raid window change. | `remodel.ts` (`boardScore`, `REMODEL_CHECK`), `simulate.ts` (`designerRemodel`) |
| #12 ethics | A finished but unclaimed Briefing objective is filed when the day turns (gems, and the Supply Crate when it completes the three; `daily.carried` says what). The streak is a punch card: complete days, never reset by a missed day; every 7th pays +20 gems. An Exit Interview voucher won with the stack full pays the dearest hire on offer in gold (`RaidOutcome.voucherGold`, a statement row). Copy: "Claim them before midnight" → "They wait for you"; Briefing, Handbook and glossary lines. | `daily.ts`, `raid.ts`, `nextStep.ts`, `DailyBriefing.tsx`, `DungeonsScreen.tsx`, `handbook.ts`, `content/daily.json` |
| QA V1-05 | A Leave pays no door toll (the party keeps its gear) and never counts toward the milestone crate; only raids played to the end count. | `raid.ts` (`finishRaid`), `data05.ts` comment, Handbook copy |

### 6.3 Idle against continuous (#1)

| | Continuous before | Continuous after | Idle before | Idle after |
|---|---|---|---|---|
| Best depth at 10 / 20 / 30 / 40 h of play (median) | D7 / D15 / D23 / D33 | D6 / D14.5 / D22 / D30 | D37 / D51 / D57 / D64 | **D10 / D23 / D33.5 / D41.5** |
| Idle ÷ continuous depth | — | — | 5.3 / 3.4 / 2.5 / 1.9× | **1.7 / 1.6 / 1.5 / 1.4×** |
| Frontier win, 8–12 h | 68.2% | 68.9% | 99.6% | **94.3%** (1.4× continuous) |
| Frontier win, 30–40 h | 77.8% | **74.2%** | 59.7% | **71.6%** |
| Most gold held by day 35 | 9 × 10⁶ – 1.9 × 10⁸ (at 40 h) | 1.1 – 2.3 × 10⁸ | 1.7 × 10¹³ – 1.3 × 10¹⁶ | **3.6 – 9.2 × 10⁹** |
| Clears per hour, 30–40 h ÷ 8–12 h | 1.2× | **1.07×** | — | 0.57× |
| Designing player (`real-remodel`) at 30–40 h | 82.9% | **74.0%** (D30 at 40 h, 1.0× the realistic player) | — | — |
| Gaps over 75 min in the first 10 h | none | none | — | none |

- **What drove the runaway:** offline pay. Three sessions a day banked up to 24 h of supervisor pay per hour of play; it bought training, supervisor levels and room levels faster than any price grew. With supervisor pay switched off between claims the idle player falls behind the continuous one (D6–D8 at 20 h), and switching the Briefing off for both moves nothing measurable (its 35 days against 2), so the taper is the lever; the slower late supervisor growth trims the compounding on top.
- **Taper sweep** (idle, 2 seeds, 10 / 20 h): full pay 2 h then half every 2 h D30 / D48; 1 h / 1 h D18 / D44; 30 min / 30 min with the supervisor change D10 / D24; 15 min / 30 min D9 / D22. The shipped 30 min / 18 min sits between the last two.
- **Copy is honest about it:** the away sheet says, once a stretch passes 30 minutes, "Supervisors earn full pay while you play and for 30 minutes after you leave, then less and less (half pay 48 minutes after you leave): a night away banks about 56 minutes of pay. They stop at 8 hours." The Handbook's manager page says the same.
- **Still short:** idle ÷ continuous is 1.5–1.7× at 10–30 h (1.4× at 40 h, where the guard sits). Closing it further means paying almost nothing offline; that is Tommy's call.
- The continuous player is about 3 dungeons shallower at 40 h (D30 against D33) because late supervisors pay less. Every pacing guard is green; the 12 h band (55–70%) and the 40 h ≤ 80% band hold.

### 6.4 Fight length (#4)

Each fight of 24 paired frontier raids, playback at 4× (intro not counted), the same companies with sudden death off and on:

| Company (4 seeds) | p90 / longest, off | p90 / longest, on | Raid win off → on (mean) | Per seed |
|---|---|---|---|---|
| 12 h (D8–D10) | 39.4–41 s / 41 s | **14.8–15.4 s / 15.4 s** | 55.2 → 53.1% (−2.1) | −8.4 to +4.1 |
| 20 h (D15–D16) | 40.7 s / 41 s | **15.1 s / 15.4 s** | 62.5 → 64.6% (+2.1) | −4.1 to +8.4 |
| 40 h (D30–D32) | 40.4–40.7 s / 41 s | **15.1–15.4 s / 15.4 s** | 84.4 → 84.4% (0) | −4.2 to +4.1 |
| v0.10.6 companies 12 / 20 / 40 h | 41 s | 15.4 s | 53.1 → 60.4 / 81.2 → 83.3 / 69.8 → 71.9 | |

- 60–95% of late fights used to run to the 120-action cap. They still time out as often (a timeout is still the crew's loss), just 2.6× sooner.
- **Tried:** escalating damage that doubles every 4 actions with fading heals turned every stalemate into a crew win (12 h company 53 → 100%). Compressing the clock with damage over time unscaled moved the late companies by −8 and −10; fully scaled, the v0.10.6 12 h company by +24. √6 is the middle.

### 6.5 Buyouts worth taking (#9, R-073)

| | Before | After |
|---|---|---|
| Back to D15 after selling at D15 (first sale, ~20 h) | 4.1–4.6 h, 139 raids, 100% won | **1.0–1.4 h**, 16–20 raids, 75–100% won |
| Back to D20 after a sale at D20 (repeat sales) | 4.2–4.3 h, 189 raids | **0.6–0.85 h**, 20 raids, 100% |
| Sell once at D15, then never: overtakes never selling | (the audit's ladder: back to D21–D37 within 3–5 h of the 4th sale) | **2.9–3.8 h** after the sale; D36–40 at 36 h against D25–28 |
| First-frontier win after the re-clear | — | 96–97% (the shares) |

The forecast line reads "about 1 h" at D15 and "about 1.5 h" at D20; measured, 0.6–1.4 h.

### 6.6 Late choices (#10, #11)

**Stances, best per party slot** (48 paired raids, every post on one stance, incidents on; the 3 h companies and the 12, 20 and 40 h companies of this change; Balanced when every stance ties):

| | All-out | Focus healer | Hold | Protect | Balanced (ties) |
|---|---|---|---|---|---|
| Doc 40 values (+20/−15, −10/+25) | **12 of 16** | 2 | 0 | 0 | 2 |
| Shipped (+15/−35, −5/+35, Protect −5) | **7** (+1 tie) | 2 (+1 tie) | 1 (+1 tie) | 0 | 5 |

- All-out still leads where fights time out (most late fights). Hold now wins a 3 h tank party (Paladin/Rogue +4); Focus the healer wins the healer parties at 20 h (+6, +15). Protect wins none outright; it ties Balanced. The next lever is the same as §5.7's: fights that end before the cap.
- **autoRemodel:** on this change's 12 companies the free plan averages +5.9 points (12 h +10.4, 20 h +1.0, 40 h +6.3 on 24-raid probes); one 20 h slot reads −8.4 there (two raids, inside the probe's noise), and by its own 16-raid paired check the plan never scores lower than the board it replaces (the regression test).
- **A second Director seat at D20+:** not built. Nothing in these numbers needs it; it stays in R-079.
- **Crew-proof parties** (crew ×2 and crew levels halved both move nothing): a Ranger/Mage duo at D10, a Mage/Mage duo and a Ranger/Barbarian/Bard trio at D31 (100% for any crew); on the D8 mid-frontier companies a solo Ranger (100%). On v0.10.6 companies, a solo Bard at D16 and a Knight/Rogue duo at D34. The common thread: no tank and no healer, so nothing holds the crew up. **Tried, not shipped:** small parties closing the gap to a full party's total HP and hits (½ to all of it): the solo Ranger and Bard stayed at 100% and two other slots went flat. Next knob for the lead: a frontline for these templates, or retire them past D8. Elsewhere crew ×2 moves the median slot +44 (12 h), +23 (20 h) and +6 (40 h, with two crew-proof slots).

### 6.7 The early walls (#2)

16 seeds (`pace-a`…`pace-p`), the realistic player, to the D2 clear:

| | Before | After |
|---|---|---|
| D1 raid 3: attempts (16 seeds) / most on one seed / seeds needing 4+ attempts | 34 / 6 / 2 | **23 / 3 / 0** |
| D2 raid 3: attempts / most / seeds needing 4+ | 42 / 7 / 3 | **35 / 4 / 3** |
| D2 raid 4: attempts / most / seeds needing 4+ | 45 / 8 / 4 | **26 / 3 / 0** |
| D1 median / D2 median (min) | 38.1 / 111.7 | 39.0 / **94.0** |

- −15% HP alone at D2 moved nothing (42 → 41 attempts). 70% / 85% at raid 3 alone took raid 3 to 32 attempts but left raid 4 at 44, and on `pace-a` it moved the 20th hire past the 3.05 h pacing guard (3.16 h): the stock player won raid 3 early and then lost at raid 4. The shipped split keeps every pacing guard green (20th hire 1.60 h on `pace-a`).

### 6.8 Ethics (#12) and QA V1-05

- Briefing: finished, unclaimed objectives are filed at midnight; a missed day keeps the streak. Vouchers past the cap pay a hire's worth of gold.
- **Leave loop** (the QA probe `MC`, same companies): item worth a minute from Leaving after the first fight, D2 **4.71 → 0** and D9 **2.45 → 0**; playing out pays 1.28 and 0.53. Crates from the Leave loop 4 → 0.

### 6.9 Saves, determinism and copy

- **Saves:** new optional fields `CompanyState.lastActive` (kept when finite and ≥ 0), `DailyState.carried` (kept when well formed), `RaidOutcome.voucherGold` and `RaidOutcome.autopilotPause`. Absent stays absent; golden saves round-trip unchanged.
- **Determinism:** no rng stream moved. Sudden death is off below D5 and before action 24. The remodel check plays scratch raids on counters past 1,000,000.
- **UI edits** (another team owns the UI): copy lines in AwayGoals, DailyBriefing, DungeonsScreen (the voucher row), Buyout (the forecast line), Handbook; the raid count in HomeScreen and defend.ts; the supervisor multiplier label in HomeScreen; and one line in V04App (`markPresent` after every action, which the taper needs).

### 6.10 Re-ruled with evidence

- v06-forge: supervisor levels +25% → +15% past D4 (D1–D4 unchanged); gem and level tests model a present player.
- audit-regressions A-04, v061-quality gear, v08-first-session interim: model a present player (`lastActive`), since an absent one now gets the taper.
- v07-daily: a missed day keeps the streak (Priya's rule 2).
- v10-battle-controls: the stance numbers (§6.6).
- v1-polish: the away sheet's cap line now states the taper.
- audit-invariants: a locked item named as stolen on the statement may leave (R-054, Decision 13a; the fuzz path now reaches it).

## 7. Tests and guards

- **tests/v10-balance.test.ts:** one block per rule above, plus no non-finite value to D200 and the `LONG_GUARDS=1` 40 h guards (continuous and, from §6, the idle schedule).
- **Re-ruled with evidence** (the old rule changed by decision, never loosened silently):
  - v08-threat-advice "stat cards count double" → ×3 (R-064);
  - v05-raid theft: the locked mythic is now taken (Decision 13a);
  - v08-franchise synergy income per kind and the one-neighbour chain (R-025);
  - v08-unlocks, v09-remodel, v092-gameplay-ui, v10-int, v09-decisions, v07b-divisions(-ui): the rollout table (Decision 12).
- Every pacing guard (D1 median, rank 3, D2/D3 clears, monster #20, starved desks, WP-01 HP at the final boss) stayed green with no threshold moved.

### 7.1 v1.0 readiness #11: crew-proof parties (change `20261225-claude-v1-perfqa-001`)

**Probe:** `tools/sim/crewProof.sim.ts` (`CREW_PROOF=1`, usage in its header). The realistic player's companies on `pace-a`…`pace-d` at the D8 mid-frontier and at 12, 20 and 40 h; at each frontier every generated party template is forced in turn (the template list narrowed to it, so the slot's own rng still rolls names, gear and personalities) and 24 paired raids are played with the crew as it is, crew ×2 (shares +50) and crew levels halved. "Move" is the larger of ×2 − base and base − halved. 48 templates × 16 companies.

**Why they were crew-proof.** 17 of the 48 templates have no tank (no taunting class: Knight, Paladin) and no healer (Cleric, Paladin): Ranger, Mage, Rogue, Barbarian and Bard in any mix. Played fight by fight (D8 and D15), such a party wins most room fights (the crew falls or the fight times out at action 40) but loses 5–25% of its HP in each, recovers nothing between fights, and dies at the next gate. It is attrition, not kiting, crits or the gate maths: a doubled crew only kills it sooner and a halved one later, so it was won 100% for any crew. Paladin parties, which heal 20% a fight, are the opposite (29–43%, the threshold fights of §5.7).

**Rule** (`data05.ts` `RAID.sustainlessFromDungeon` 5, `sustainlessToughness` 2.5; `heroes.ts` `isSustainless`, `sustainlessAt`, `generateRaidParty`): from Dungeon 5 (where board fatigue and sudden death start) a party with no tank and no healer is 2.5× tougher: HP, defence and resistance, the stats the small-party size bonus scales. Attack, magic, speed, crit, names, looks and gear are unchanged. Headquarters parties only (division parties are unchanged); D1–D4 parties are byte-identical, so the early pacing guards cannot move.

| | D8 mid-frontier | 12 h (D8–D9) | 20 h (D14–D15) | 40 h (D27–D31) |
|---|---|---|---|---|
| No tank, no healer, before: base / ×2 / halved (move) | 100 / 100 / 99.7 (0.3) | 100 / 100 / 99.7 (0.3) | 100 / 100 / 100 (0) | 95.7 / 100 / 88.5 (7.9) |
| … after: base / ×2 / halved (move) | 76.7 / 97.8 / 67.3 (**23.3**) | 68.1 / 97.6 / 59.7 (**29.9**) | 75.9 / 98.8 / 63.8 (**24.4**) | 74.7 / 96.5 / 65.1 (**22.4**) |
| Parties with a tank or a healer, after (base, move) | 73.1, 21.1 | 69.2, 25.4 | 74.6, 22.1 | 82.4, 16.0 |

- "Before" plays the shipped v0.10.9 rules on its own companies; "after" regenerates the companies on the new rule (the realistic player is about one to three dungeons shallower at 40 h: D27–D28 against D29–D31). Mean over all ages: no tank and no healer 73.9% won, move 25.0 (was 100%, move ≤ 8); the other templates 74.8%, move 21.1.
- **The four named in the readiness audit**, move after (16 companies): Ranger/Mage 27.4, Mage/Mage 25.3, Ranger/Barbarian/Bard 31.0, solo Ranger 17.7. Every sustainless template moves at least 17 points except the solo Bard (13.5) and the solo Barbarian (14.3), which stay just under the 15-point bar (their size bonus already doubles their HP).
- **Sweep** (older companies, sustainless templates, 12–24 raids): toughness ×2 moves D8–D20 by 11–20 (12 h and 20 h under 15), ×2.25 by 14–28, ×2.5 by 17–35 (shipped), ×2.75 and ×3 by 19–41 but make D8 harder than the tank parties (50–56% won). HP alone (×3 to ×6, armour unchanged) needed ×6 to move the 12 h company 15 points, and then won D8 only 47% of the time. A patch-up after each fight (15–30% of max HP) moved them less than toughness.
- **Guards:** `LONG_GUARDS=1` on `tests/v10-balance.test.ts` (results in the ledger entry); the pacing guards (D1 median, rank 3, D2/D3 clears, monster #20, starved desks, WP-01) are D1–D4 and cannot move. Tests: `tests/v1-perfqa.test.ts` (#11 block).

## 8. Package B "Lite + R6" crew economy (change `20261225-claude-crew-econ-004`)

**Status:** built behind one flag (`ECON.liteR6`, `src/v04/engine/econFlag.ts`; switch with `setEconLiteR6`), **on by default** under the lead's delegated rule: every guard and band below passed on 4 seeds. Inputs: [Package B](proposals/pkg-B/PROPOSAL.md) §9 and the B2 audit §6 (both in the design worktree, commits b56c50d and 7ee1fc9). Tommy's complaints it answers: staffing is too expensive, merging hurts staffing, souls are scarce.

### 8.1 Rules as built

| # | Rule | Shipped (flag off) | Lite + R6 as built | B2 proposed | Where |
|---|---|---|---|---|---|
| R1 | Back-office hiring: once head count reaches the frontier dungeon's desks, a hire costs min(today's price, max(today's price at the frontier's desk count, **3%** of the frontier's first-raid pot)) × rarity | ×1.07 a head forever | **3%** (4% before v0.16, §8.4) | 5% | `roster.ts` `hireCostFor`, `frontierDesks`, `backOfficeRate` |
| R2 | Severance referral: one free-hire voucher a Merger (held up to the cap) | none | 1 | 1 | `roster.ts` `promoteMonster` |
| R3 | Exit Interviews | 25%, hold 3 | **30%**, hold 6 (40% before v0.16) | 50%, hold 6 | `data07.ts` `EXIT_INTERVIEW` (set by `setEconLiteR6`) |
| R4 | Souls a downed hero | 1 | 1.5 | 1.5 | `data05.ts` `RAID.soulsPerHero` |
| R6 | Supervisor staff bonus +10% a posted monster | no cap | **capped at 6 (+60%)** (+70% before v0.16) | +100% | `data05.ts` `incomePerHour` (`staffForBonus`) |

**Three numbers moved off B2's, each within its own lever** (the Merger stat step was never touched):
- **R1 5% → 4%:** at 5%, `pace-c`'s dedicated player starved 92.3 min in a row (D10, hours 14–16), over the new 90-min guard. 4%: 66.8 min at worst.
- **R3 50% → 40%:** at 50%, the WP-01 board-share guard (`tests/v08-board-bites`, mean tile share at 1 h / 3 h ≥ 0.33) read 0.315: the early crew grew strong enough that bosses took most of the damage. Without R3 it read 0.374; R4 alone 0.334; 40%/6 reads 0.346.
- **R6 +100% → +70%:** at +100% the dedicated player won 74.3% of frontier raids at 8–12 h (band 55–70%). +50%: 65.9%; souls 1.25: 68.3%; **+70%: 61.6%**, with the dedicated staffing guard green.

**Prices (8 h golden save):** the next hire 315 → **107** gold (the "frontier's last price" term wins until about D9; 4% of the pot is 58); 60 commons to fill every desk 256,922 → **6,420**. Through the Tavern's Max (the cheapest seat each time, rarities as rolled): 60 hires for about 10.1K. 3 h save: 172 → 76; 20 h save: 244 (head count equals the frontier's 30 desks), 60 more 198,686 → 36,377 (rate 672).

### 8.2 The 4-seed run

`pace-a`…`pace-d`, `REAL_PLAYER`. Roaming is the doc 44 player; dedicated (`crew: 'dedicated'`, Tommy's way) keeps every dungeon it owns staffed. Continuous is 40 h straight; idle is 3 × 20 min a day (35 real days). The dedicated staffing guard is 20 h continuous (`dedicatedStudy`). Runner: `ECON_STUDY=1 ECON_FLAG=on|off npx vitest run --config tools/sim/vitest.config.ts tools/sim/econ.sim.ts` (usage in its header).

| Guard / band | Rule | Flag off (shipped) | Flag on (Lite + R6) |
|---|---|---|---|
| Roaming continuous: frontier win 8–12 h | 55–70% | 66.7 ✓ | 65 ✓ |
| Roaming continuous: frontier win 30–40 h | ≤ 80% | 68.5 ✓ | 62.8 ✓ |
| Roaming continuous: clears/h 30–40 ÷ 8–12 | ≤ 1.2× | 0.93 ✓ | 1.04 ✓ |
| Roaming continuous: depth at 40 h (median) | report | 27.5 | 27.5 |
| Roaming idle: frontier win 30–40 h | ≤ 80% | 65.5 ✓ | 62 ✓ |
| Roaming idle: depth 40 h ÷ continuous | ≤ 1.5× | 1.42 ✓ | 1.42 ✓ |
| Roaming idle: most gold by day 35 (max of 4) | < 1e12 | 4.5e+09 ✓ | 4.2e+09 ✓ |
| Roaming idle: real days (min) | ≥ 30 | 34 ✓ | 34.3 ✓ |
| Dedicated continuous: frontier win 8–12 h | report | 62.3 ✓ | 61.6 ✓ |
| Dedicated continuous: frontier win 30–40 h | ≤ 80% | 58.3 ✓ | 64 ✓ |
| Dedicated continuous: clears/h ratio | report | 0.96 ✓ | 1.2 ✓ |
| Dedicated continuous: depth 40 h ÷ roaming | ≤ 1.2× | 0.87 ✓ | 0.96 ✓ |
| Dedicated idle: frontier win 30–40 h | ≤ 80% | 68.2 ✓ | 60.1 ✓ |
| Dedicated idle: depth 40 h ÷ continuous (doc 44 player) | ≤ 1.5× | 1.38 ✓ | 1.44 ✓ |
| Dedicated idle: depth 40 h ÷ dedicated continuous (info) | info | 1.58 | 1.49 |
| Dedicated idle: real days (min) | ≥ 30 | 34.3 ✓ | 34.7 ✓ |
| Dedicated idle: most gold by day 35 (max of 4) | < 1e12 | 3.8e+09 ✓ | 6e+09 ✓ |
| Dedicated 20 h: longest starved (max of 4, min) | ≤ 90 min | 831 ✗ | 66.8 ✓ |
| Dedicated 20 h: desks filled at 8 h (min of 4) | ≥ 90% | 72.4 ✗ | 100 ✓ |
| Dedicated 20 h: desks filled at 20 h (min of 4) | ≥ 90% | 37.9 ✗ | 99.3 ✓ |
| Dedicated 20 h: gold at 20 h (max of 4) | < 1e9 | 1.6e+05 ✓ | 2e+05 ✓ |
real off 812 66.7 3040 68.5 ratio 0.93 h40 [29, 27, 27, 28] peak35 1e+08 sec 141

- **Shipped economy fails the dedicated guard badly:** it starves 13 h at a stretch and fills 38–50% of its desks at 20 h. Lite + R6: 37–67 min, 99–100% filled, no runaway (gold 2 × 10⁵ at 20 h; 10⁹ is the bound).
- The idle dedicated player's depth against its own continuous run (info row) is 1.58× shipped and 1.49× with the flag; against the doc 44 continuous player (the guard as written) 1.38× and 1.44×.
- **Early pacing guards** (`tests/v05-economy`, `tests/economy-audit`, `tests/v09-decisions` D1 median, `tests/v08-board-bites`): green with the flag on, no threshold moved.
- **Also tried and dropped:** the parked gold-find-aware auto-equip (`tools/sim/proposals/equip.goldfind-aware.ts.txt`). With the flag on it passes the board-bites smart-vs-random guard (+8.3 points; +6.25 with the flag off), but the 20 h dedicated player then fills only 84.5% of its desks at 8 h (guard ≥ 90%), because less gold find means less gold. It stays parked.

### 8.3 Guards and old tests

- New `LONG_GUARDS=1` guard in `tests/v10-balance.test.ts`: the dedicated player, 20 h, 4 seeds: longest starved ≤ 90 min, ≥ 90% of desks filled at 8 h and 20 h, gold < 10⁹ at 20 h.
- `tests/v08-recruiting.test.ts` documents the v0.8 Exit Interview rule (25%, hold 3), so it runs on the old path (`setEconLiteR6(false)` for the file). `tests/pkgB-econ.test.ts` covers the new values. No other test changed.
- Saves: no new field. `exitVouchers` is clamped to the cap on load, so a save with 6 vouchers loses 3 if the flag is ever switched off.

### 8.4 Re-run on v0.16 (merge of 1bbdf7a and ef7461a, changes `20261225-claude-crew-econ-006` / `-007`)

v0.13's board shapes and v0.16's 13-theme cycle changed the boards under the guards. On the merged tree the §8.1 numbers (R1 4%, R3 40%, R6 +70%) passed every simulator guard and band. They failed `tests/v08-board-bites`: smart forks beat random by +1.4 points (guard 6). That probe is 12 seeds × 6 raids at 1 h and 3 h, so one raid moves it 1.4 points.
- R3 30% passes the probe: board share 0.364, HP at the final boss 0.627, smart − random +8.3. R3 at 35–45%, and souls 1.25–1.45, each failed one of its four bounds (`worklogs/claude/20261225-claude-crew-econ-006.md`).
- R3 30% alone pushed the idle player to 1.51× continuous and dropped the dedicated player's desks filled at 8 h to 81.7%. **R1 3% and R6 +60%** fix both. Neither moves the 1–3 h probe; they act later.
- Prices with the flag on: the 8 h next hire is still **107**, because the frontier's last price wins over 3% of the pot (43). 60 commons cost **6,420**. 3 h: 76; 20 h: 60 more cost 28,550 (198,686 off).

4 seeds, flag off (the v0.16 economy) against flag on (as built):

| Guard / band | Rule | Flag off (shipped) | Flag on (Lite + R6) |
|---|---|---|---|
| Roaming continuous: frontier win 8–12 h | 55–70% | 65.2 ✓ | 68.2 ✓ |
| Roaming continuous: frontier win 30–40 h | ≤ 80% | 68.1 ✓ | 67.8 ✓ |
| Roaming continuous: clears/h 30–40 ÷ 8–12 | ≤ 1.2× | 0.96 ✓ | 0.93 ✓ |
| Roaming continuous: depth at 40 h (median) | report | 26.5 | 28 |
| Roaming idle: frontier win 30–40 h | ≤ 80% | 66.8 ✓ | 66.7 ✓ |
| Roaming idle: depth 40 h ÷ continuous | ≤ 1.5× | 1.45 ✓ | 1.41 ✓ |
| Roaming idle: most gold by day 35 (max of 4) | < 1e12 | 1.9e+10 ✓ | 1e+10 ✓ |
| Roaming idle: real days (min) | ≥ 30 | 34 ✓ | 34.3 ✓ |
| Dedicated continuous: frontier win 8–12 h | report | 64.3 ✓ | 66.7 ✓ |
| Dedicated continuous: frontier win 30–40 h | ≤ 80% | 54.5 ✓ | 66.7 ✓ |
| Dedicated continuous: clears/h ratio | report | 0.67 ✓ | 1.04 ✓ |
| Dedicated continuous: depth 40 h ÷ roaming | ≤ 1.2× | 0.89 ✓ | 0.98 ✓ |
| Dedicated idle: frontier win 30–40 h | ≤ 80% | 66.4 ✓ | 63.4 ✓ |
| Dedicated idle: depth 40 h ÷ continuous (doc 44 player) | ≤ 1.5× | 1.38 ✓ | 1.48 ✓ |
| Dedicated idle: depth 40 h ÷ dedicated continuous (info) | info | 1.55 | 1.51 |
| Dedicated idle: real days (min) | ≥ 30 | 34.7 ✓ | 34.3 ✓ |
| Dedicated idle: most gold by day 35 (max of 4) | < 1e12 | 4.5e+09 ✓ | 1.6e+10 ✓ |
| Dedicated 20 h: longest starved (max of 4, min) | ≤ 90 min | 867.1 ✗ | 39 ✓ |
| Dedicated 20 h: desks filled at 8 h (min of 4) | ≥ 90% | 83.9 ✗ | 100 ✓ |
| Dedicated 20 h: desks filled at 20 h (min of 4) | ≥ 90% | 37.5 ✗ | 94.3 ✓ |
| Dedicated 20 h: gold at 20 h (max of 4) | < 1e9 | 1.2e+05 ✓ | 2e+05 ✓ |
real off 812 65.2 3040 68.1 ratio 0.96 h40 [28, 26, 25, 27] peak35 8.7e+07 sec 305

`LONG_GUARDS=1` `tests/v10-balance.test.ts`: 54 passed with the flag on, on the merged tree.

## 9. Package A: Performance Stars, Petty Cash and Special Projects (changes `20261225-claude-pkgA-build-002`, `-003`)

**Author:** Claude (game systems engineer sub-agent) · **Status:** built and measured; for the lead's review. New sources:
review crates and perks, star chests (gear and souls), Petty Cash gold, Takeover milestone crates, the Overtime bank
(souls, bones, crates). The simulator's player takes every review (Heart desk, then pay, then permit), opens every star
chest and spends every project ticket on a whole run without charging its time (an upper bound).

### 9.1 Values that moved (the proposal's levers)

| Knob | Proposal | Built | Why |
|---|---|---|---|
| Reviews | 6 / 15 / 24 | **9 / 18 / 27** | 8–12 h frontier win rate (below) |
| Review crates | a crate | supply ×3 | same |
| Star chests | 10 / 20 / 30: supply, rare, legendary | 10 / 20 / 30: supply, rare, **rare** | same |
| Star-chest souls (a-hero units) | 20 / 60 / 150 souls (mock, D6) | 3 / 10 / 25 | 6 / 20 / 50 came to 78% of raid souls over 40 h |
| Reviews and chests from | — | **Dungeon 4** | D1–D2: D2 clear 1.38 → 1.13 h (guard ≥ 1.2); D3: board-bites smart forks +4.2 (guard ≥ 6) |
| Petty Cash from | every frontier win | **Dungeon 3** | D1–D2 envelopes broke the board-bites probe (HP at the final boss 0.678, guard ≤ 0.66) |
| Petty Cash base | "the raid's pot" | the gold the win paid | the pot alone paid 0.3% of raid gold |
| Takeover crates (10 / 25 / 50 / 75 / 100%) | supply, supply, rare, rare, legendary | supply ×3, rare ×2 | 8–12 h band |
| Overtime | +8% a floor | +8% a floor; floor 1 a raid-1 party from 4 dungeons back at 50% HP; a crate every 8th floor; 6 bone-actions a floor | the climb, and the 8–12 h band |
| Tickets | 3 at most, +1 a day | 3 at most, +1 a day, **one of each to start**; Projects at the **Dungeon 4 clear** | six runs at the unlock: 8–12 h 59.5% → 84.8% |
| Raider HP | — | his champion party's whole HP | damage 6–100%, median ~21% |

### 9.2 The guards, before → after

Before: `claude/focused-ptolemy-0g8hln` 7e87fd4 (v0.14.0). After: Package A at 5f2831a. `longStudy` on `pace-a`–`pace-d`,
40 h; the LONG_GUARDS assertions are the same numbers.

| Guard | Limit | Before | After |
|---|---|---|---|
| Frontier win 30–40 h (continuous) | ≤ 80% | 66.9% | 64.1% |
| Clears an hour 30–40 h ÷ 8–12 h | ≤ 1.2 | 0.96 | 0.63 |
| Frontier win 30–40 h (idle, 3 × 20 min a day) | ≤ 80% | 63.2% | 64.6% |
| Idle depth at 40 h ÷ continuous | ≤ 1.5× | 38.5 ÷ 26 = 1.48 | 39 ÷ 27.5 = 1.42 |
| Idle gold by day 35 | < 10¹² | ≤ 3.6 × 10⁹ | ≤ 4.2 × 10⁹ |
| Idle real days | ≥ 30 | 34.0–34.7 | 34.3–35.0 |
| Greedy envelopes: continuous win 30–40 h / ratio | ≤ 80% / ≤ 1.2 | 62.7% / 0.88 | 68.1% / 0.87 |
| Greedy envelopes: idle win 30–40 h | ≤ 80% | 67.8% | 65.0% |
| Greedy envelopes: idle depth ÷ continuous | ≤ 1.5× | 38.5 ÷ 25 = **1.54 (fails at the base)** | 39.5 ÷ 27.5 = 1.44 |
| Greedy envelopes: idle gold by day 35 | < 10¹² | ≤ 6.5 × 10⁹ | ≤ 1.0 × 10¹⁰ |
| **Frontier win 8–12 h (doc 44's 12 h band)** | 55–70% | 65.6% (8 fresh seeds `pace-e`–`l`: 66.1%) | **73.8% (8 fresh seeds: 70.4%)** |
| Continuous depth at 40 h | — | D26 | D27.5 |
| Early pacing, `pace-a` (D1 / D2 / D3 clear, rank 3, monster 20) | v05-economy bands | 0.49 / 1.38 / 2.88 / 3.23 / 1.94 h | 0.49 / 1.38 / 2.98 / 2.98 / 1.94 h |
| Board-bites probe (heal ÷ damage, tile share, HP at the final boss, smart forks) | ≤ 0.5, ≥ 0.33, ≤ 0.66, ≥ +6 | 0.405, 0.370, 0.625, +12.5 | 0.366, 0.390, 0.639, +6.9 |
| New: Petty Cash share of raid gold (`tests/pkgA-balance.test.ts`) | ≤ 4% | — | 1.8% |
| New: star and project souls ÷ raid souls | ≤ 50% | — | 40.3% |
| New: star and project gear ÷ raid gear | ≤ 45% | — | 23.0% |

### 9.3 Still short

- **The 8–12 h band is over** (73.8% on the pace seeds, 70.4% on eight fresh ones). Attribution on the pace seeds at
  12 h: Special Projects off 59.5%, Projects with no pay 66.0%, all of Package A with three tickets at the unlock 84.8%,
  with one 73.8%. The rest is the Projects' early pay to a player who spends no time on it. Next levers: Takeover
  milestone pay at 10 / 25 / 50% as bones and souls instead of crates, or Projects at the Dungeon 6 clear; and charge
  the simulator's player the time a run takes.
- The greedy-envelope idle ratio fails at the base (1.54×) and passes after (1.44×); the change did not set out to fix it.
- Petty Cash pays 1.8% of raid gold (the lead expected 2–3%).

### 9.4 Re-tune on v0.18 (the Crew economy; changes `20261225-claude-pkgA-build-005` / `-006`)

The merge of v0.18.0 (8d2d865) put Package A on top of the Crew economy (Lite + R6 on). At the old values the 8–12 h frontier win rate on `pace-a`–`pace-d` was over the band for both crew policies. **The Crew economy's levers were not touched.**

**The simulator now pays for project runs** (small and honest, so it went in): `playTakeover` and `playOvertime` count a person's time at simulate.ts's rates, and both drivers (`simulatePacing`, `tools/sim/marcus.ts`) add it after each raid. The screens show a fight's result, not the fight, so a Takeover turn costs 5 s (a roll and its landing) and an Overtime floor 6 s (a choice). A first version also charged 22 s for each fight. That cost the 8–12 h window about 20 minutes at the Dungeon 6 unlock and pushed two clears past 12 h, so clears/h 30–40 ÷ 8–12 read 1.28 (guard ≤ 1.2). It charged for fights that no screen plays, so it was dropped.

**Levers, in the lead's order** (12 h runs with the first, per-fight time charge; "G4" is `pace-a`–`d`, the guard seeds; "X12" is 12 fresh seeds `x-1`–`x-12`; frontier win 8–12 h, roaming / dedicated, %):

| Step | G4 | X12 | Kept? |
|---|---|---|---|
| Tip (no Package A) | 68.2 / 66.7 | 68.3 / 62.7 | — |
| (a) Projects at the D6 clear (with the time charge) | 70.3 / 73.7 | 76.3 / 73.1 | **yes** |
| (b) + Takeover 10 / 25 / 50% pay souls and bones (4 and 6 a-hero / bone-action units) | 74.6 / 77.0 | 76.2 / 73.6 | no |
| (b) at a quarter of that pay (1 and 3) | 75.6 / 74.5 | — | no |
| (c) + Overtime crate every 12th floor / 16th / none (on top of (b)) | 74.4 / 75.2 · 78.6 / 73.6 · 74.0 / 71.7 | 74.9 / 74.2 (none) | no |

(b) and (c) did not bring the band down, because the cause was elsewhere. Switching one source off at a time on X12: Takeover milestones off 75.8 / 73.0, Overtime crates off 74.9 / 74.2, Overtime bones off 76.4 / 72.8 (these three with (b) in place, which reads the same as the built crates on X12), **Overtime souls off 70.6 / 69.9**, all Overtime pay off 70.9 / 70.4, Projects off 67.2 / 70.6. The Overtime bank's souls were the cause: 4 a-hero units a floor, growing 8% a floor, came to about a raid win's souls per floor. **Overtime pay was re-tuned instead (a Package A lever): 1 a-hero unit of souls a floor, with flat pay (`payStepPct` 8 → 0).** Bones (6 bone-actions) and the crate every 8th floor stay. Takeover crates stay as built (supply ×3, rare ×2). G4 at 12 h: 69.8 / 63.8 (per-fight charge) → **66.2 / 68.4** (per-tap charge, the shipped rule); X12: **68.4 / 68.6**.

4 seeds, 40 h (idle: 3 × 20 min a day), `ECON_STUDY=1 ECON_FLAG=on npx vitest run --config tools/sim/vitest.config.ts tools/sim/econ.sim.ts`, with the parts `real,real-idle,real-env-greedy,real-idle-env-greedy,real-dedicated,real-idle-dedicated,dedicated`:

| Guard / band | Rule | Before (tip 8d2d865) | After (Package A, re-tuned) |
|---|---|---|---|
| Roaming continuous: frontier win 8–12 h | 55–70% | 68.2 ✓ | 66.2 ✓ |
| Roaming continuous: frontier win 30–40 h | ≤ 80% | 67.8 ✓ | 71.9 ✓ |
| Roaming continuous: clears/h 30–40 ÷ 8–12 | ≤ 1.2× | 0.93 ✓ | 1.12 ✓ |
| Roaming continuous: depth at 40 h (median) | report | 28 | 28 |
| Roaming idle: frontier win 30–40 h | ≤ 80% | 66.7 ✓ | 71.8 ✓ |
| Roaming idle: depth 40 h ÷ continuous | ≤ 1.5× | 1.41 ✓ | 1.43 ✓ |
| Roaming idle: most gold by day 35 (max of 4) | < 1e12 | 1e+10 ✓ | 6.8e+9 ✓ |
| Roaming idle: real days (min) | ≥ 30 | 34.3 ✓ | 34 ✓ |
| Greedy envelopes continuous: frontier win 8–12 h | 55–70% | 69.6 ✓ | 66.9 ✓ |
| Greedy envelopes continuous: frontier win 30–40 h | ≤ 80% | 65.4 ✓ | 72.1 ✓ |
| Greedy envelopes continuous: clears/h ratio | ≤ 1.2× | 0.8 ✓ | 1.12 ✓ |
| Greedy envelopes idle: frontier win 30–40 h | ≤ 80% | 66.8 ✓ | 70.9 ✓ |
| Greedy envelopes idle: depth 40 h ÷ continuous | ≤ 1.5× | 1.42 ✓ | 1.44 ✓ |
| Greedy envelopes idle: most gold by day 35 (max of 4) | < 1e12 | 9.1e+9 ✓ | 7.6e+9 ✓ |
| Dedicated continuous: frontier win 8–12 h | 55–70% (lead) | 66.7 ✓ | 68.4 ✓ |
| Dedicated continuous: frontier win 30–40 h | ≤ 80% | 66.7 ✓ | 63.2 ✓ |
| Dedicated continuous: clears/h ratio | ≤ 1.2× | 1.04 ✓ | 0.96 ✓ |
| Dedicated continuous: depth 40 h ÷ roaming | ≤ 1.2× | 0.98 ✓ | 0.93 ✓ |
| Dedicated idle: frontier win 30–40 h | ≤ 80% | 63.4 ✓ | 61.4 ✓ |
| Dedicated idle: depth 40 h ÷ continuous (doc 44 player) | ≤ 1.5× | 1.48 ✓ | 1.39 ✓ |
| Dedicated idle: depth 40 h ÷ dedicated continuous (info) | info | 1.51 | 1.5 |
| Dedicated idle: real days (min) | ≥ 30 | 34.3 ✓ | 34 ✓ |
| Dedicated idle: most gold by day 35 (max of 4) | < 1e12 | 1.6e+10 ✓ | 5.9e+9 ✓ |
| Dedicated 20 h: longest starved (max of 4, min) | ≤ 90 min | 39 ✓ | 60.3 ✓ |
| Dedicated 20 h: desks filled at 8 h (min of 4) | ≥ 90% | 100 ✓ | 100 ✓ |
| Dedicated 20 h: desks filled at 20 h (min of 4) | ≥ 90% | 94.3 ✓ | 91.5 ✓ |
| Dedicated 20 h: gold at 20 h (max of 4) | < 1e9 | 2e+5 ✓ | 4.9e+5 ✓ |

| Other guard | Rule | Before (tip) | After |
|---|---|---|---|
| Board-bites probe (12 seeds × 6 raids at 1 h and 3 h): heal ÷ damage, tile share, HP at the final boss, smart − random | ≤ 0.5, ≥ 0.33, ≤ 0.66, ≥ +6 | 0.362, 0.364, 0.627, +8.3 ✓ | 0.353, 0.376, 0.629, +11.8 ✓ |
| Early pacing, roaming `pace-a`–`d`: D1 / D2 / D3 clear (h) | v05-economy bands | a 0.49 / 1.76 / 3.48 · b 0.68 / 1.74 / 3.64 · c 0.64 / 2.22 / 4.16 · d 0.86 / 2.13 / 3.36 | a 0.49 / 1.76 / 3.48 · b 0.68 / 1.74 / 3.56 · c 0.64 / 2.22 / 4.07 · d 0.86 / 2.13 / 3.36 |
| Early pacing, roaming: rank 3 / monster 20 (h, a–d) | report | 3.07 / 1.58 · 3.19 / 1.56 · 3.5 / 1.42 · 3.75 / 1.86 | 3.07 / 1.58 · 3.19 / 1.56 · 3.52 / 1.42 · 3.75 / 1.86 |
| Early pacing, dedicated: D3 clear / D6 clear (h, a–d) | report | 3.69 / 8.76 · 3.27 / 9.02 · 4.12 / 10.98 · 3.58 / 7.96 | 3.69 / 9.14 · 3.27 / 8.72 · 3.78 / 10.17 · 3.58 / 8.92 |
| New: Petty Cash ÷ raid gold (`tests/pkgA-balance.test.ts`) | ≤ 4% | — | 1.4% ✓ |
| New: star and project souls ÷ raid souls | ≤ 50% | — | 35.1% ✓ (projects 0.2–0.9% of it) |
| New: star and project gear ÷ raid gear | ≤ 45% | — | 21.8% ✓ |
| `LONG_GUARDS=1` `tests/v10-balance.test.ts` + `tests/pkgA-balance.test.ts` | all | — | 55 passed |

- **What moved:** Projects at the **Dungeon 6** clear (was 4). The Overtime floor pays **1** a-hero unit of souls (was 4) and pays the same on every floor (was +8% a floor). The simulator charges 5 s a Takeover turn and 6 s an Overtime floor. Nothing else changed: stars, chests, perks, Petty Cash, tickets and Takeover crates are as in §9.1.
- **Still short:** Petty Cash pays 1.4% of raid gold (expected 2–3%; 1.8% before the merge). The 8–12 h rate moves 3–5 points between configurations that differ by a single source (at 12 h, 4 seeds see about 200 frontier raids), so the band was checked on 12 fresh seeds as well as the guard seeds.

## 10. v1.0 C5: the 12 h frontier band on 8 seeds (change `20261225-claude-v1-balance-001`)

**Base:** `claude/v1-next` 478f79c (v0.26.0 + Dungeons board first). **Author:** Claude (balance engineer, delegated by the lead). **Question:** Vera's 4-seed exploit pass (roaming 70.4%) and the ladder team (dedicated 71.6% on 4 seeds, 75.1% on 8) read the 12 h frontier win at or over doc 41's 55–70% band, while `LONG_GUARDS=1` passed 54–55/55.

**Runner:** `tools/sim/c5.sim.ts` (one `drive` per process, whole run dumped) and `tools/sim/c5-report.mjs` (pools any window and seed set). The driver's first 12 hours are identical to a 40 h run's (checked hour by hour on `pace-b`, dedicated), so the band screens are 12 h runs. Usage is in the files' headers.

### 10.1 Why the guard passed

1. **No guard asserts the band.** The `LONG_GUARDS` blocks assert 30–40 h ≤ 80%, the clears-an-hour ratio, the idle bounds and the dedicated staffing bounds. The 8–12 h and 10–12 h rates were only ever read off the §8 and §9 tables. So "55/55" said nothing about the band.
2. **The guard seeds are the hard ones for the roaming player.** `pace-a` and `pace-b` win 44% and 50% of their frontier raids at 10–12 h, the lowest two of the first sixteen seeds. Their 4-seed set reads 59.2% where 48 seeds read 71.5%.
3. **The windows are small.** One seed plays about 38 frontier raids at 8–12 h and 19 at 10–12 h. Across seeds the per-seed rate has a standard deviation of 7.5 points (8–12 h) and 13 points (10–12 h). Disjoint 4-seed sets of the same 48 seeds read 64.6–76.3% (8–12 h) and 59.2–83.1% (10–12 h); 8-seed sets 68.6–73.2% and 66.2–77.4%.
4. **Under the noise the band is exceeded, by a little.** On 48 seeds (`pace-a`…`x`, `x-a`…`x`; 900+ frontier raids a cell) the roaming player wins 71.3% at 8–12 h and 71.5% at 10–12 h; the dedicated player 68.2% and 69.0%. Both teams' readings are inside the seed spread around those values.

Base, 40 h continuous (idle: 3 × 20 min a day), frontier win % pooled over the seeds:

| Player | Seeds | 8–12 h | 10–12 h | 30–40 h | Clears/h 8–12 → 30–40 | Best depth at 40 h (median) | D1 / D2 clear (min, per seed) |
|---|---|---|---|---|---|---|---|
| Roaming | `pace-a`–`d` (the guard's) | 64.6 | 59.2 | 69.9 | 0.75 → 0.8 (1.07×) | D29 | 29/40/38/52 · 88/104/109/104 |
| Roaming | `pace-a`–`h` | 69.1 | **72.1** | 71.2 | 0.75 → 0.7 (0.93×) | D29 | + 31/31/36/39 · 76/64/91/95 |
| Roaming | 16 (`pace-a`–`p`) | **71.1** | **74.8** | 71.4 | 0.75 → 0.7 (0.93×) | D29 | |
| Dedicated | `pace-a`–`d` | **70.6** | **71.6** | 64.6 | 0.75 → 0.6 (0.8×) | D27 | 29/40/38/52 · 99/104/128/123 |
| Dedicated | `pace-a`–`h` | **70.9** | **75.1** | 65.9 | 0.75 → 0.6 (0.8×) | D27 | + 31/31/36/39 · 88/74/96/110 |
| Dedicated | 16 | 68.3 | **71.3** | 66.3 | 0.75 → 0.6 (0.8×) | D27 | |
| Idle roaming | `pace-a`–`h` | (97.6) | (98.7) | 67.8 | — | D39 (1.34× continuous) | |
| Idle dedicated | `pace-a`–`h` | (97.5) | (98.4) | 62.9 | — | D39 | |

- The idle player's 8–12 h is 8–12 active hours on day 3–4, after the offline pay; it is not the band's player.
- The dedicated D2 clear on the guard seeds is 99–128 min, as Vera measured (105–133); the roaming player's is 64–109 min.

### 10.2 Why the hero curve barely moves it

Past Dungeon 4 every dungeon has 10 parties (`partiesCap`), and each party is 8% stronger than the last (`raidPower`): raid 10 is ×1.72 raid 1. The next dungeon's step is ×1.3, so its first party is about three quarters of the last one beaten. The frontier win rate follows that saw-tooth: easy openings, a wall at raids 8–10. A steeper step moves the player to a shallower frontier at 12 h but leaves the saw-tooth, and so the rate, nearly as it was.

### 10.3 Levers screened (in the lead's order)

12 h runs on 48 seeds (24 for two rows), frontier win %, roaming / dedicated; 40 h rows are 8 seeds.

| Lever | 8–12 h | 10–12 h | Note |
|---|---|---|---|
| Base | 71.3 / 68.2 | 71.5 / 69.0 | 48 seeds |
| Streak cap +10% → **+5%** | **67.5 / 67.1** | **68.8 / 67.8** | 48 seeds; **shipped** |
| Streak off (+0%) | 68.7 / 67.4 | 68.8 / 70.4 | 48 seeds; no better than +5% |
| Loot pools off (every theme on the original six pools) | 70.1 / 69.7 | 70.3 / 72.3 | 8 seeds, 40 h; base on the same seeds 69.1 / 70.9: no effect |
| HP growth 1.33 → 1.34 | 67.3 / 70.8 | 73.0 / 73.8 | 8 seeds, 40 h; clears/h ratio 1.2 (at the guard) |
| HP growth 1.33 → 1.40 | 68.0 / 65.2 | 68.2 / 64.7 | 48 seeds; HP ×3.4 at D28, a far larger change for the same effect on the roaming player |
| Attack growth 1.30 → 1.33 | 70.1 / 67.0 | 74.8 / 68.1 | 8 seeds, 40 h |
| Attack growth 1.30 → 1.38 | 68.7 / 68.0 | 71.9 / 67.2 | 24 seeds (base 70.3 / 67.6, 72.1 / 68.8) |
| Armour growth 1.05 → 1.12 | 67.7 / 66.3 | 71.2 / 66.9 | 24 seeds |

- **The streak cap is the cause the guard missed and the smallest lever.** The continuous player holds the cap from its first hour on, so +10% raid gold lifts the whole 8–12 h stretch; the roaming player loses about 4 points at +5%, the dedicated player about 1. Idle sessions are 20 minutes (+3% at most), so the idle player is byte-identical.
- The loot pools (doc 57) changed nothing measurable. The hero growth numbers needed very large steps to move the roaming player and change every D5+ fight, so none was taken.

### 10.4 As built: the streak cap at +5%

`ACTIVE_STREAK.maxPct` 10 → **5** (`engine/activeStreak.ts`): +1% raid gold every 6 minutes at the desk, full after half an hour. The step, the 30-minute cool-off and the no-loss rules are unchanged; the statement row shows the smaller percent. The streak never enters a fight, so the battle replay fixture is unchanged (not re-recorded).

40 h continuous (idle: 3 × 20 min a day), before → after:

| Guard / band | Rule | `pace-a`–`d` before → after | `pace-a`–`h` before → after |
|---|---|---|---|
| Roaming: frontier win 8–12 h | 55–70% | 64.6 → 66.9 | 69.1 → **68.3** ✓ |
| Roaming: frontier win 10–12 h | report (§10.1) | 59.2 → 67.1 | 72.1 → 73.4 |
| Roaming: frontier win 30–40 h | ≤ 80% | 69.9 → 66.8 ✓ | 71.2 → 69.2 ✓ |
| Roaming: clears/h 30–40 ÷ 8–12 | ≤ 1.2× | 1.07 → 0.8 ✓ | 0.93 → 0.8 ✓ |
| Roaming: best depth at 40 h (median) | report | D29 → D27 | D29 → D28 |
| Dedicated: frontier win 8–12 h | 55–70% | 70.6 → 65.8 ✓ | 70.9 → **69.0** ✓ |
| Dedicated: frontier win 10–12 h | report (§10.1) | 71.6 → 76.3 | 75.1 → 75.5 |
| Dedicated: frontier win 30–40 h | ≤ 80% | 64.6 → 66.2 ✓ | 65.9 → 68.1 ✓ |
| Dedicated: clears/h ratio | ≤ 1.2× | 0.8 → 0.8 ✓ | 0.8 → 0.8 ✓ |
| Dedicated: best depth at 40 h (median) | report | D27 → D27 | D27 → D27 |
| Idle roaming: depth 40 h ÷ continuous (guard) | ≤ 1.5× | 39 ÷ 29 = 1.34 → 39 ÷ 27 = **1.44** ✓ | 39 ÷ 29 → 39 ÷ 28 = 1.39 ✓ |
| Idle roaming / dedicated: frontier win 30–40 h | ≤ 80% | 68.7 / 60.9 (runs identical hour by hour) ✓ | 67.8 / 62.9 (identical; dedicated after run on the 4 guard seeds only) ✓ |
| Idle: real days (min), gold by day 35 (max) | ≥ 30, < 10¹² | 34.0, 5.9 × 10⁹ (unchanged) ✓ | 34.0, 5.9 × 10⁹ ✓ |
| First hour: D1 clear (min) | v05-economy bands | 29/40/38/52 (unchanged) | + 31/31/36/39 (unchanged) |
| D2 clear, roaming / dedicated (min) | v05-economy bands | 88–109 → 88–130 / 99–128 → 103–131 | |

48 seeds, 12 h, after: roaming 67.5% (8–12 h) / 68.8% (10–12 h), dedicated 67.1% / 67.8%. The idle guard keeps the smallest margin (1.44 against 1.5): the continuous player's 40 h median on the guard seeds fell two dungeons, inside its seed spread (D26–D28).

### 10.5 The new guard

`tests/v10-balance.test.ts`, `LONG_GUARDS=1`: **doc 41 band: frontier win at 8–12 h, 8 seeds, roaming and dedicated** — `pace-a`…`pace-h`, 12 h each, pooled; both players in 55–70%. It fails on the base (dedicated 70.9%) and passes after (68.3% / 69.0%). The 10–12 h window is reported here, not guarded: on 8 seeds its 95% range is about ±9 points, wider than the band's half-width. Runtime is about 2 minutes.
