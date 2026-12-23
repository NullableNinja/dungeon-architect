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
| **D13 (a), R-054** | A lock no longer protects from theft. Never a worn item, never loot from this raid, never the item under audit. Locks keep their sale, salvage and merge protection. | `raid.ts` (`escapeTheft`), Handbook copy |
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
| `SYNERGY_TUNING.chainPct` | 50, every neighbour | 25, the strongest neighbour | Decision 3 |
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

## 5. Tests and guards

- **tests/v10-balance.test.ts:** one block per rule above, plus no non-finite value to D200 and the `LONG_GUARDS=1` 40 h guards.
- **Re-ruled with evidence** (the old rule changed by decision, never loosened silently):
  - v08-threat-advice "stat cards count double" → ×3 (R-064);
  - v05-raid theft: the locked mythic is now taken (Decision 13a);
  - v08-franchise synergy income per kind and the one-neighbour chain (R-025);
  - v08-unlocks, v09-remodel, v092-gameplay-ui, v10-int, v09-decisions, v07b-divisions(-ui): the rollout table (Decision 12).
- Every pacing guard (D1 median, rank 3, D2/D3 clears, monster #20, starved desks, WP-01 HP at the final boss) stayed green with no threshold moved.
