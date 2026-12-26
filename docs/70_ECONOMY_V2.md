# 70 · Economy v2: every dungeon pays more, the money smokes the next one, the investors are on the front page, all on one magnitude ladder

**Changes:** `20261226-claude-econ-v2-001` (measurements, options A–C, B2), `20261226-claude-econ-v2-002` (Option D, the magnitude ladder: Tommy's direction; now recommended) · **Base:** v0.30.0 (`7e901f9`) · **Author:** Claude (economy designer, at the lead's request) · **Status:** PROPOSAL. **Nothing here ships until Tommy decides.** Shipped values are unchanged: the engine additions (`engine/econV2.ts`, and the cap checks in `actions.ts`) are switches that ship off and are byte-identical while off (`tests/econv2-flag.test.ts`, `tests/econv2-ladder.test.ts`).

Tommy's feedback (2026-12-26, verbatim): *"Money is STILL an issue in the game, and I can't help but wonder if [we] need to pull more from AdVenture Capitalist? Right now the earnings from each dungeon are about the same, it doesn't seem to increase and they don't earn enough to smoke the next dungeon, and the angel investors are mad hidden."*

What follows takes the idle-tycoon genre's **mechanics**: exponential tier income, geometric level prices with ×2 milestones, managers that automate, and a prestige currency with a visible count and a live "sell now" estimate. It takes none of AdVenture Capitalist's names, art, businesses or numbers. Every rule is this game's own: raids, Branch Offices, Silent Partners.

**Rule changes are marked ⚑** throughout. Each one needs Tommy's yes.

---

## 1. The problem, measured

### 1.1 How it was measured

- **Simulator:** the realistic driver (`tools/sim/marcus.ts` `drive`, `REAL_PLAYER`: the rollout respected, Directors seated), 40 h of active play.
- **Seeds:** `pace-a`…`pace-h` (8) for the continuous and seller players; idle players on `pace-a`…`pace-d` (4), because one idle 40 h run takes about 9 minutes.
- **Players:**
  - **roaming:** the realistic player;
  - **dedicated:** every open dungeon keeps a full crew;
  - **idle:** 3 × 20 min a day, 35 real days;
  - **seller:** sells the company when the sale at least doubles its partners' bonus (§3.4).
- **Harness:** `tools/sim/proposals/economy-v2/`:
  - `econv2.ts`: the measuring wrapper. It reads every gold booking through a new read-only `onBook` hook in `marcus.ts`, then attributes it to the frontier dungeon and to the dungeon that paid it.
  - `variants.ts`: the options.
  - `run.sh`: the grid.
  - `report.mjs`, `compare.mjs`, `chart.mjs`: tables and charts.
  - Usage is in each file's header.

**Per-dungeon metrics:**

- **min at frontier:** from the first raid as frontier to the first clear.
- **gold/min:** everything earned in that stretch (raids + supervisors + the rest), per minute.
- **spent:** gold spent in that stretch, i.e. the cost to be ready for the dungeon.
- **minutes of income it costs:** spent ÷ gold/min.

### 1.2 Tommy is right: what a dungeon is worth never changes

Today, roaming player, 8 seeds, medians:

| D | Min at frontier | Gold / min while frontier | × previous | Spent to be ready | Minutes of income that costs | Frontier win |
|---|---|---|---|---|---|---|
| 5 | 91 | 1,837 | 2.22 | 1.7e5 | 86 | 61% |
| 8 | 80 | 9,094 | 1.67 | 6.7e5 | 74 | 76% |
| 10 | 75 | 21,183 | 1.45 | 1.4e6 | 70 | 76% |
| 12 | 79 | 38,358 | 1.34 | 2.9e6 | 76 | 73% |
| 15 | 75 | 1.1e5 | 1.53 | 7.4e6 | 69 | 81% |
| 18 | 77 | 2.8e5 | 1.47 | 2.0e7 | 73 | 76% |
| 20 | 74 | 4.8e5 | 1.41 | 3.4e7 | 70 | 75% |
| 22 | 101 | 7.3e5 | 1.08 | 7.2e7 | 95 | 66% |
| 25 | 88 | 1.9e6 | 1.25 | 1.5e8 | 85 | 71% |
| 28 | 82 | 4.7e6 | 1.42 | 3.6e8 | 86 | 76% |

![Minutes to clear each dungeon](econ-v2/minutes-per-dungeon-roaming.svg)

1. **The number on the screen grows; what it buys does not.** Gold per minute grows ×1.37 a dungeon from D8 to D28 (geometric mean). The cost of being ready for the next dungeon grows ×1.37 too.
2. **So every dungeon from D5 to D28 takes the same time.** Each one costs about 70–95 minutes of income and about 75–100 minutes of play. Nothing snowballs, and nothing gets smoked. The dedicated player's table is the same shape (D5–D27: 66–110 min each).
3. **Why it is flat:**
   - Raid pots grow ×1.42 a dungeon. Supervisors past D4 grow ×1.3 (v1.0 readiness #1). The hero curve past D4 grows ×1.3 attack and ×1.33 HP.
   - A gold-bought power step costs about as much more each dungeon as the gold grows:
     - training compounds +4% a level at ×1.1 a level, plus ×1.6 a rank;
     - room and trap prices grow ×1.45 a dungeon;
     - supervisor hires grow ×1.5 a dungeon.
   - The balance passes tuned it this way on purpose. Doc 44 §3.2 picked the ×1.3 hero step so that the 12 h frontier win sits in doc 41's 55–70% band, and doc 44 §10 trimmed the streak to hold it there.
   - **The flat feeling is the band working as designed.** Fixing the feeling means moving the band (§3.3).
4. **A new supervisor earns less than an old one.** "Own supervisor gold / h" for the roaming player: D19's supervisor pays 3.4e6 an hour, and D20's, hired later, 2.0e6. A level-30 supervisor in an old dungeon out-earns a fresh one in the new dungeon. The rows on the Branch Offices screen look flat or upside down.

### 1.3 The investors really are hidden

| | Roaming | Dedicated | Idle (roaming) |
|---|---|---|---|
| Buyout opens (D5 clear), median | 6.9 h (8/8 seeds) | 7.4 h | 5.4 h |
| First "Good time to sell" advice (`partnersView`: +25% or more) | 11.9 h, at D8 | 11.9 h, at D8 | 8.6 h, at D8 |
| First sale that doubles the bonus (today ⌊(D−3)^1.8⌋ × 2%) | D12, 17.3 h (seller) | | |
| Sales by 40 h, a player who never opens the screen | 0 | 0 | 0 |

- The only way in is one row on the Company screen ("Silent Partners · sell to investors"), behind the Company tab.
- Nothing on Home, the header or the wallet says you hold partners, what they do, or what a sale would bring.
- The first offer is +3 shares (+6%) at D5.
- A player who sells whenever the offer doubles their shares sells at D5 for +6% and then walks a 7–9 h payback (Package C SIMULATOR_PASS §2).
- A player who waits for a sale that doubles their bonus sells first at **17 h**. After that its late game is trivial: 97% frontier wins at 30–40 h, against doc 44's ≤ 80% (§3.5).

---

## 2. What the options aim for (the idle-tycoon loop, in this game's terms)

1. **Each dungeon pays clearly more than the last.**
   - Raids and branches step ×1.6–2.2 a dungeon past D4, up from ×1.42 and ×1.3.
   - A new branch at its hire level out-earns the previous one.
   - D1–D4 keep today's numbers: the on-ramp, its walls and every early pacing guard.
2. **The money smokes the next dungeon, for a stretch.** Within a run, time per dungeon falls (each clear funds a faster next one) and the frontier win rises into the 80–95% range.
3. **Then a wall, and the investors are the answer.**
   - Hero growth past D4 is retuned so that, past some depth, gold no longer keeps up: time per dungeon climbs and the win rate falls to 45–65%.
   - Selling to the Silent Partners resets the run. Re-clears are one raid each (v1.0 readiness #9). The partners' bonus then carries you past the old wall.
   - This loop replaces today's flat 75–90 minutes a dungeon.
4. **The partners are always on screen.** A count in the header or wallet, a live "Sell now: +N partners" estimate, a clear moment when it is worth it, and one line saying what they do.

---

## 3. The options

All options keep:

- D1–D4 on today's growth;
- the offline taper and the 30-minute in-tray;
- the one-raid re-clear after a sale;
- the depth-based offer.

**Where they live:**

- The pot, tickets and Supply Crate split at D4 in `engine/econV2.ts` (`ECON_V2.potLateGrowth`), off today.
- Supervisors split already (`SUPERVISOR_INCOME.lateGrowth`).
- Branch Offices are Package C's rules batch 1 (`EMPIRE_RULES.branches`), with the branch base split at D4 (`ECON_V2.branchLateGrowth`).
- The hero step is `RAID.lateDungeonPower` / `lateHpPower`.
- The offer is `BUYOUT.power` / `sharePct`.

| | Today | **A · Raises** (conservative) | **B · Branch ladder** | **B2 · Branch ladder, as-built levels** (D's economy) | **C · Full tycoon** |
|---|---|---|---|---|---|
| ⚑ Raid pot, tickets, Supply Crate, a dungeon past D4 | ×1.42 | **×1.6** | **×1.9** | **×1.9** | **×2.2** |
| ⚑ Idle layer | supervisors ×1.3 past D4, +15%/level, ×2 every 10th; hire ×1.5/D, levels ×1.32 | supervisors **×1.6** past D4 (rest as today) | **Branch Offices on** (Package C batch 1): takings B·L·2^(milestones + grade), ×2 at L25/50/100 then 200–500, 3 promotions; base **×1.9** a dungeon past D4; levels **×1.10** | Branch Offices on, base **×1.9** past D4, levels **×1.06** (as built) | Branch Offices on, base **×2.2** past D4, levels ×1.06 (as built) |
| ⚑ Hero step past D4 (attack / HP; armour unchanged) | ×1.30 / ×1.33 | unchanged | **×1.50 / ×1.53** | **×1.50 / ×1.53** | **×1.60 / ×1.63** |
| ⚑ Partners offered at a sale | ⌊(D−3)^1.8⌋ | ⌊(D−3)^**2.0**⌋ | ⌊(D−3)^**2.2**⌋ | ⌊(D−3)^**2.2**⌋ | ⌊(D−3)^**2.5**⌋ |
| ⚑ Each partner adds | +2% | +2% | **+3%** | **+3%** | **+4%** |
| Offer at D8 / D12 / D20 | 18 (+36%) / 52 / 163 | 25 (+50%) / 81 / 289 | **34 (+102%)** / 125 / 509 | 34 (+102%) / 125 / 509 | 55 (+220%) / 243 / 1,191 |
| First sale that doubles the bonus | D12 | D11 | **D8** | D8 | D7 |
| ⚑ doc 41 band, replaced by (§3.3) | 55–70% at 12 h | 60–80% at 8–12 h, ≤ 90% at 30–40 h | smoke + wall bands | smoke + wall bands | smoke + wall bands |

### 3.1 Results (40 h; continuous 8 seeds, idle 4 seeds)

| Player | Metric | Today | A | B | B2 | C |
|---|---|---|---|---|---|---|
| Roaming | Frontier win 1–2 h | 43.9% | 43.9% | 55.8% | 57.0% | 57.0% |
| Roaming | Frontier win 8–12 h | 68.3% | 72.2% | 89.8% | **91.6%** | 94.0% |
| Roaming | Frontier win 30–40 h | 69.2% | **91.8%** | 54.5% | **52.5%** | 50.2% |
| Roaming | Best depth at 10 / 20 / 30 / 40 h | D6 / 14 / 21 / 28 | D6 / 15 / 27 / 40 | D8 / 21 / 29.5 / 34.5 | D8.5 / 21 / 30 / 35 | D9 / 22 / 27.5 / 32 |
| Roaming | Clears/h 8–12 → 30–40 h | 0.75 → 0.6 | 0.75 → 1.4 (1.9×) | 1.13 → 0.5 | 1.25 → 0.5 | 1.25 → 0.45 |
| Dedicated | Frontier win 8–12 / 30–40 h | 69.0 / 68.1% | 71.0 / 91.6% | 82.5 / 58.8% | 82.7 / 56.7% | 87.6 / 48.2% |
| Dedicated | Best depth at 40 h | D27 | D39 | D32 | D32 | D30 |
| Seller (2× bonus) | First worth-it sale | 17.3 h, D12, +52 | 15.4 h, D11, +64 | **9.2 h, D8, +34** | **9.3 h, D8, +34** | 8.3 h, D7, +32 |
| Seller | Sales by 40 h (median gap) | 5 (4.2 h) | 7 (2.7 h) | 7 (1.5 h) | 7 (1.6 h) | 9 (1.25 h) |
| Seller | Frontier win 30–40 h | 97.0% | 92.0% | 56.7% | 54.1% | 65.8% |
| Seller | Best depth at 40 h | D53 | D68 | D51 | D51 | D50 |
| Idle roaming | Frontier win 30–40 h | 67.8% | 59.6% | 50.7% | 52.1% | 48.2% |
| Idle roaming | Depth at 40 h ÷ continuous | 39 ÷ 28 = 1.39× | 54 ÷ 40 = 1.35× | 35.5 ÷ 34.5 = 1.03× | 36.5 ÷ 35 = 1.04× | 34.5 ÷ 32 = 1.08× |
| Idle | Peak gold by day 35 (÷ continuous peak) | 5.9e9 (39×) | 6.2e20 (4×10⁶×) | 4.6e13 (3.5×) | 2.8e14 (7×) | 3.3e15 (3.7×) |
| Gold finite | Every booking and balance, every run | yes (peak 1.2e13, seller) | yes (peak 1.1e26, seller) | yes | yes (peak 5.8e20, seller) | yes |
| Branches | Share of all gold, 8–20 h (roaming) | 63% (supervisors) | 75% | **8%** | **37.5%** | 34% |

**Per dungeon** (roaming, first run, medians). Each cell is min at frontier · gold/min (× previous) · frontier win:

| D | today: min · gold/min (×prev) · win | A: min · gold/min (×prev) · win | B2: min · gold/min (×prev) · win | C: min · gold/min (×prev) · win |
|---|---|---|---|---|
| 1 | 37 · 101 · 66% | 37 · 101 · 66% | 37 · 101 · 66% | 37 · 101 · 66% |
| 3 | 103 · 327 (×1.91) · 45% | 103 · 327 (×1.91) · 45% | 65 · 421 (×2.15) · 63% | 65 · 421 (×2.15) · 63% |
| 5 | 91 · 1,837 (×2.22) · 61% | 99 · 1,961 (×2.37) · 59% | 74 · 2,417 (×2.88) · 72% | 80 · 2,745 (×3.27) · 70% |
| 6 | 85 · 3,305 (×1.80) · 59% | 86 · 3,752 (×1.91) · 64% | 88 · 5,314 (×2.20) · 66% | 74 · 6,403 (×2.33) · 71% |
| 8 | 80 · 9,094 (×1.67) · 76% | 85 · 14,085 (×1.84) · 73% | 57 · 22,575 (×2.14) · 90% | 55 · 38,901 (×2.66) · 89% |
| 10 | 75 · 21,183 (×1.45) · 76% | 67 · 48,153 (×1.65) · 78% | 45 · 97,280 (×1.75) · 89% | 49 · 2.0e+5 (×1.84) · 89% |
| 12 | 79 · 38,358 (×1.34) · 73% | 81 · 1.5e+5 (×1.74) · 78% | 42 · 3.9e+5 (×1.87) · 98% | 41 · 1.2e+6 (×2.12) · 98% |
| 14 | 81 · 71,481 (×1.28) · 78% | 74 · 4.4e+5 (×1.52) · 76% | 42 · 1.4e+6 (×1.75) · 96% | 39 · 5.9e+6 (×2.16) · 99% |
| 16 | 75 · 1.4e+5 (×1.30) · 77% | 60 · 1.4e+6 (×1.84) · 85% | 50 · 4.8e+6 (×1.93) · 90% | 46 · 2.6e+7 (×2.11) · 93% |
| 18 | 77 · 2.8e+5 (×1.47) · 76% | 52 · 4.2e+6 (×1.73) · 90% | 49 · 1.8e+7 (×1.98) · 92% | 52 · 1.2e+8 (×2.23) · 92% |
| 20 | 74 · 4.8e+5 (×1.41) · 75% | 46 · 1.3e+7 (×1.87) · 95% | 37 · 7.3e+7 (×2.32) · 94% | 39 · 6.5e+8 (×2.33) · 100% |
| 22 | 101 · 7.3e+5 (×1.08) · 66% | 50 · 3.6e+7 (×1.65) · 95% | 56 · 2.1e+8 (×1.67) · 87% | 57 · 2.7e+9 (×1.85) · 89% |
| 24 | 79 · 1.5e+6 (×1.44) · 71% | 41 · 1.1e+8 (×1.64) · 98% | 43 · 9.1e+8 (×2.07) · 94% | 59 · 1.2e+10 (×2.40) · 82% |
| 26 | 92 · 2.6e+6 (×1.40) · 66% | 40 · 3.1e+8 (×1.74) · 95% | 53 · 2.9e+9 (×1.69) · 86% | 94 · 4.9e+10 (×2.23) · 56% |
| 28 | 82 · 4.7e+6 (×1.42) · 76% | 44 · 8.8e+8 (×1.82) · 95% | 92 · 8.7e+9 (×1.79) · 70% | 150 · 2.0e+11 (×2.10) · 47% |
| 30 | – | 45 · 2.6e+9 (×1.65) · 93% | 75 · 3.3e+10 (×2.05) · 68% | 134 · 1.1e+12 (×2.14) · 46% |
| 32 | – | 28 · 8.0e+9 (×1.80) · 98% | 119 · 1.1e+11 (×1.93) · 55% | 116 · 5.6e+12 (×2.28) · 51% |
| 35 | – | 38 · 4.1e+10 (×1.81) · 95% | 116 · 7.8e+11 (×2.04) · 58% | – |
| 38 | – | 52 · 3.2e+11 (×2.38) · 83% | – | – |

Branch takings by the dungeon that pays them (roaming, gold an hour over the rest of the run): today ×1.3 a dungeon with inversions (D18 2.6e6, D21 2.4e6); **B2 ×1.9 every dungeon** (D12 9.0e6, D15 6.2e7, D18 4.4e8, D21 3.0e9). A new branch out-earns the one before it.

![Gold per minute while each dungeon is the frontier](econ-v2/income-per-dungeon-roaming.svg)

**Reading the options:**

- **A · Raises.**
  - Gold per minute grows ×1.7 a dungeon instead of ×1.37, and time per dungeon falls from about 85 min (D5–D8) to about 40 min (D20–D30). Tommy's first two asks are met.
  - Nothing ever stops it. With today's ×1.3 hero step the money outgrows the heroes for good: 92% frontier wins at 30–40 h, clears per hour rising 1.9× (doc 44 guard ≤ 1.2×), D40 at 40 h.
  - A wall would need the hero step raised. The screen `x16-h135` (×1.35 / ×1.38) took 8–12 h back to 66% and gave the snowball back, so A has no sweet spot between "flat" and "runaway".
  - The partners stay weak: the first doubling sale is at 15 h.
- **B · Branch ladder.**
  - Shows the loop: 90% wins at 8–12 h, D9–D25 in 40–50 min each, then a wall from about D27 (80–134 min, 49–66% wins).
  - The seller's first doubling sale comes at 9.2 h (D8, +34 partners, +102%). It sells about every 1.3 h after that and reaches D51 by 40 h, against the never-seller's D34.5, while its own late game still bites (56.7% at 30–40 h).
  - Its ×1.10 level price starves the branches. They earn 8% of the gold at 8–20 h: Package C LADDER_TUNING's "closest" failure again. Tommy's "each dungeon earns more" then holds for raids, not for the Branch Offices screen.
- **B2 · as B, with the ladder as built (×1.06).**
  - The same loop as B: 91.6% wins at 8–12 h, D9–D25 in 37–56 min each, then a wall from about D27 (75–119 min, 55–70% wins).
  - The branches now carry **37.5%** of the gold, and each new branch pays ×1.9 the one before.
  - The seller's first doubling sale is at 9.3 h (D8, +34, +102%). It sells every 1.6 h after that, reaching D51 at 40 h against D35 for the never-seller, and wins 54% at 30–40 h, so the late game still bites.
  - The idle player reaches D36.5 against continuous play's D35 (1.04×; today 1.39×). The 30-minute in-tray holds the idle layer down even with branches at ×1.9.
- **C · Full tycoon.**
  - The steepest smoke: 94% at 8–12 h, D13 and D20 at 100%. The hardest wall: D25–D32 at 94–150 min a dungeon and 46–56% wins.
  - A player who never sells crawls from about 25 h. The +4% partners make the first sale worth it at D7 (+128%).
  - Money climbs to 1e14 by day 35 for the idle player (§3.5).

### 3.2 Combat difficulty: how much to smoke, and where the wall goes

- **Only the step past D4 moves** (`lateDungeonPower` ×1.5, `lateHpPower` ×1.53; armour keeps ×1.05). D1–D4 parties, their walls, board fatigue, sudden death, crew-proof parties and every hero rule stay as they are.
- **The step decides where the wall falls, not how hard the smoke is.** At 8–12 h, ×1.45, ×1.50 and ×1.60 all gave 92–94% wins (screens `x19-h145`, `x19-h150`, `x22-h160`). Inside a dungeon each party is 8% stronger than the last, and money that outruns that saw-tooth wins most of them (doc 44 §10.2). So the step is tuned on where the wall lands (B: about D27 at 25–30 h), and the depth curve of the partner offer (§3.4) is tuned to make selling there worth it.
- **If the smoke is too easy** (a median 98–99% at D12–D20 in B), the knob is `raidPower` 0.08 → 0.10, which makes the late raids of each dungeon tougher. It is not screened here.

### 3.3 ⚑ New bands to replace doc 41's 55–70%

| Band (realistic player, 8 seeds unless noted) | Today's rule | Proposed rule | A | B | B2 | C |
|---|---|---|---|---|---|---|
| **Smoke:** frontier win at 8–12 h, roaming and dedicated | 55–70% | **75–92%** | 72 / 71 ✗ | 89.8 / 82.5 ✓ | 91.6 / 82.7 ✓ | 94.0 / 87.6 (roaming ✗) |
| **Wall:** never-seller frontier win at 30–40 h | ≤ 80% | **45–70%** (selling should be the answer) | 92 ✗ | 54.5 / 58.8 ✓ | 52.5 / 56.7 ✓ | 50.2 / 48.2 ✓ |
| **Prestige pays:** seller (2× bonus) frontier win at 30–40 h | (Package C: ≤ 90%) | **≤ 80%** | 92 ✗ | 56.7 ✓ | 54.1 ✓ | 65.8 ✓ |
| **Investors seen:** first sale that doubles the bonus | (Package C: first sale ≥ 50 partners) | **by 12 h of play, worth ≥ +100%** | 15.4 h ✗ | 9.2 h, +102% ✓ | 9.3 h, +102% ✓ | 8.3 h, +128% ✓ |
| **Snowball:** median min at frontier, D16–D20 ÷ D5–D8 (today 0.88 / 0.78) | (none) | **≤ 0.75** | 0.61 / 0.60 ✓ | 0.66 / 0.72 ✓ | 0.69 / 0.71 ✓ | 0.65 / 0.74 ✓ |
| Clears/h 30–40 ÷ 8–12 h | ≤ 1.2× | keep | 1.9 ✗ | 0.44 ✓ | 0.4 ✓ | 0.36 ✓ |

### 3.4 The investor layer: visible, priced, and timed

The same layer for every option; only the numbers in the table above change. The screen work belongs to Redesign v2 (Lane 3: the wallet; Lane 4: Silent Partners). The engine read-outs already exist in `engine/partners.ts` (`partnersView`).

1. **⚑ The count, always on screen.**
   - A header and wallet chip: **"Partners 34 · +102%"**. Before the first sale it reads "Partners 0 · offer +34". Before D5 it reads "Investors: D5".
   - Tapping it opens Silent Partners. Today the only entry is a row on the Company screen.
   - The chip pulses once when the offer first doubles the bonus.
2. **The live estimate.**
   - **"Sell now: +34 partners → +102% on all gold, XP, bones and monster stats (×2.02)"**.
   - Below it, two forecasts that already exist (`forecasts`): "At D10: +72 (+216%)" and "At D15: +236 (+708%)", and "Your next run reaches D8 in about 0.5 h" (`nextRunLine`).
   - The estimate updates at every clear. The offer is depth-based, which keeps saves and replays simple. An earnings-based offer that ticks with every raid is the alternative (§6).
3. **⚑ The clear moment: when a sale at least doubles your bonus.**
   - In formula terms: (1 + p·(held + offer)) ≥ 2·(1 + p·held), with p the bonus per partner.
   - The advice line changes from "Worth waiting…" to **"Good time to sell: this sale doubles your partners' bonus."** Today the trigger is a flat +25%.
   - This is the rule the simulated seller follows. In B/B2 it first fires at D8, about 9 h in; after that, about every 1.3 h.
4. **What the bonus does, in one line:** *"Each Silent Partner adds +3% to all gold, XP, bones and monster stats, for good. They stay when you sell again."*

**Shares become partners.** The screen already says "Silent Partners". The save keeps `shares`, and the copy says partners everywhere. Today the Company row says "Offer on the table: N shares"; it changes to "partners".

### 3.5 Idle against continuous; gold stays finite

Idle players are 3 × 20 min a day, 35 real days, on 4 seeds (today's row: 8 seeds).

| | Today | A | B | B2 | C |
|---|---|---|---|---|---|
| Idle roaming: best depth at 10 / 20 / 30 / 40 h | D10 / 22.5 / 32 / 39 | D10 / 35 / 48 / 54 | D9 / 22.5 / 31 / 35.5 | D11 / 25 / 32 / 36.5 | D11 / 24 / 30 / 34.5 |
| Idle ÷ continuous depth at 40 h (guard ≤ 1.5×) | 1.39× | 1.35× | 1.03× | **1.04×** | 1.08× |
| Idle frontier win 8–12 / 30–40 h | 97.6 / 67.8% | 99.6 / 59.6% | 91.6 / 50.7% | 97.2 / 52.1% | 99.6 / 48.2% |
| Idle peak gold by day 35 | 5.9e9 | 6.2e20 | 4.6e13 | 2.8e14 | 3.3e15 |

- **B2's idle player is no faster than continuous play** (1.04×). The 30-minute in-tray (Package C) holds even with ×1.9 branches. Under A the supervisors keep today's taper but pay ×1.6 a dungeon, and the idle player banks 6e20 by day 35.
- The idle 8–12 h figure is 8–12 *active* hours on day 3–4, after the offline pay; it is not the band's player (doc 44 §10.1).

- **Every run, every option:** no non-finite gold booking or balance.
- **Highest balance:** 1.1e26 (A's doubling seller; it raises ×1.6 a dungeon for 60+ dungeons). B2's seller peaks at 5.8e20. `finiteCap` (1e300) is never near; D200 at ×2.2 is about 1e67 × the D4 pot.
- **Package B's "gold < 10⁹ at 20 h" guard (dedicated):**
  - The most gold held by 20 h rises from 3.5e5 (today) to 2.7e6 (A), 7.3e8 (B), 2.6e8 (B2) and 7.4e9 (C).
  - B and B2 pass it (B2's roaming player holds 1.4e10), and C fails it.
  - The guard measures hoarding, not wealth. With ×1.9 tiers the number on the screen is meant to be big. It should become "gold held ≤ 30 min of income at the frontier" (§4).

### 3.6 ⚑ Option D · The magnitude ladder (Tommy's direction; **the recommended option**)

Tommy's direction (relayed by the lead, 2026-12-26, verbatim):

> "Maybe the first dungeon deals in hundreds to thousands, the second in tens of thousands to hundreds of thousands, third in millions, 4th in billions, 5th in trillions and so on, and then the costs for upgrades need to be rebalanced and there is a line where it's obvious that you CAN level things up more but you're gonna be waiting forever unless you do the next dungeon and it should be smart enough to suggest the next dungeon when you're ready for it."
>
> "For dungeons that go above the threshold, they should inherit the next dungeons curve once they max their own…" — then: "I don't like it saying dungeon 3 is on the billions curve now, I'd rather it just keep leveling."
>
> "We need to use this same curve and system for the rest of the economy as well, like player rank and traps and crew and all the other stuff, it should all feel like ONE progression system at the end… Maybe each dungeon unlocks a new crew grade…"
>
> "…maybe d1 is only up to monster level 15 or something and d2 ups that to L30 or something? This keeps the monsters in check, same should probably be true of gear as well." Also player rank caps per dungeon, and an endless dungeon "used for gaining $$ and resources".

**What D is:**

- B2's economy: the same smoke-then-wall loop, Branch Offices, hero step ×1.5 and partners at +3%.
- Restated on a magnitude ladder: each dungeon deals in its own denomination.
- One level curve with a soft wall, for everything.
- Per-dungeon caps on crew level, gear level, rank and grade.
- A Ready prompt built on a read that is actually right.
- Overtime grown into the endless dungeon.

The pure tables live in `engine/econV2.ts` (`magnitudePot`, `levelCapAt`, `rankCapAt`, `crewGradeAt`, `gearGradeAt`, `LADDER`, `ladderSoftWall`), all off. Tests: `tests/econv2-ladder.test.ts`.

#### 3.6.1 Magnitudes: what each dungeon deals in

| Dungeon | Raid-1 win takings P(n) | × previous | A dungeon's numbers live in |
|---|---|---|---|
| D1 | 150 | – | hundreds to thousands (the intro's 150 / 250 / 400 / 600, clear 1,000) |
| D2 | 15K | ×100 | tens to hundreds of thousands |
| D3 | 1.5M | ×100 | millions |
| D4 | 1.5B | ×1,000 | billions |
| D5 | 1.5T | ×1,000 | trillions |
| D6–D12 | 1.5Qa, 1.5Qi, 1.5Sx, 1.5Sp, 1.5Oc, 1.5No, 1.5Dc | ×1,000 each | quadrillions … decillions |
| D13 | 1.5e36 ("1.5aa") | ×1,000 | end of cycle one |
| D14–D26 | ×100 a dungeon | | 1.5e62 at D26 |
| D27–D52 | ×10 a dungeon | | 1.5e88 at D52 |
| D53+ | ×1.42 a dungeon (today's step) | | D100 3e95 · D1000 **3.5e232** |

- **Bounded:**
  - The steps taper after the first cycle, so D1000 stays 68 orders of magnitude under the 1e300 clamp (`finite.ts`). That leaves room for in-dungeon levels (about ×1e10 at the soft wall plus two dozen levels) and the partners' bonus.
  - Selling to the partners is the natural ceiling in practice: the seller sells every 1.5 h.
  - Tested for every dungeon from D1 to D1000 (`econv2-ladder`: finite, under 1e250, increasing).
- **Number names:**
  - `format.ts` today prints K, M, B, T, then letter pairs from 1e15 (aa, ab, …).
  - Proposed: K, M, B, T, **Qa, Qi, Sx, Sp, Oc, No, Dc** (to 1e33), then **aa, ab, …** from 1e36. That is one change to `NAMED`.
  - The letter pairs cover 676 tiers (to 1e2061).
- **Why B2's simulation is D's pacing.** Inside a dungeon, the ladder multiplies every price and every payout by the same factor P(n) ÷ B2's pot. So no ratio the player decides on changes: payback, time to afford, the soft wall. What changes is that gold carried from Dungeon n is worth 1/100–1/1,000 at Dungeon n + 1 (in B2, 1/1.9). The run's own income dominates within one frontier raid, because raid 1 of the new dungeon pays the new magnitude. The build will re-run the 8-seed grid on the literal prices to confirm. Until then D's money rows are B2's.

#### 3.6.2 One level curve, a soft wall, and no seam

- **Every levelled thing in Dungeon n prices level L → L + 1 at P(n) × 0.25 × 1.10^(L−1).** That covers the branch, its rooms and traps, and the dungeon's Remodel fit-outs. Company-wide tracks (rank training, crew training, the Forge, the stockroom) use the P(n) of the deepest dungeon open.
- **One rate for every level, past any "max" too.** A dungeon never stops levelling, and the price step is ×1.10 at every level (tested to 200 levels past the wall).
  - The inheritance Tommy asked for is just this curve continuing. There is no label and no "curve" wording anywhere: the costs and takings keep climbing into the next magnitude.
  - Takings keep Package C's shape (B·L, ×2 at L25 / 50 / 100 / 200–500), with L25 ≈ two raid-1 wins an hour.
- **⚑ The soft wall** is the first level that costs more than an hour of frontier raid income (10 raid-1 wins an hour, the measured clear time of the next dungeon).
  - It falls at **level 40 in every dungeon**: scale-free, the same in D1 and D200.
  - Each level after costs ×1.10 more. Two dozen levels on, a level costs about 10 h.
- **⚑ The soft-wall line** shows on a level button when the next level costs more time than the next dungeon takes to clear: price ÷ current gold per hour (raids + branches) > the estimated clear time.
  - Copy: **"Each level now takes ~X h · Dungeon N+1 pays ×100"** (×1,000 from D4 to D13; ×100, ×10, ×1.42 later).
  - It is hidden while the next dungeon is not open.
- **Levelling on never beats moving on.** Levelling a branch until its extra takings equal what moving on adds costs 2.6e1 h of income at D53+ and 8e15 h or more at D1–D26. The next raid's ×1.42 to ×1,000 plus a fresh branch takes about 1 h to clear. Tested at every depth to D200 (≥ 20 h).

#### 3.6.3 One progression system: every source and sink on the ladder

The currency set is Gold, Souls, Red Tape, Partners and Gems (bones merge into gold, per the other designs).

| Thing | Currency today | On the ladder |
|---|---|---|
| Raid pot, consolation, ticket booth, memos | gold | P(n) of the dungeon raided (§3.6.1) |
| Supervisor / branch takings | gold | P(n) × 0.04 × L × 2^m an hour; in-tray 30 min |
| Branch hire, levels, promotions | gold | P(n) × 0.25 × 1.10^(L−1); hire = 5 × the level-15 price |
| Room and trap levels, new traps, build sites | gold | the same curve, keyed to that dungeon |
| Remodel fit-outs | gold | the same curve, keyed to that dungeon |
| Rank training (attributes), promotion fee | gold | the same curve at P(deepest open). Training cap 10 × rank, never above 10 × dungeon |
| Crew hires, Mergers, crew levels | gold | P(deepest open) × the same curve; level cap per dungeon (§3.6.5) |
| Forge (gear levels), Supply Crate | gold | P(deepest open); gear level cap per dungeon |
| Fine-tuning, careers, Directors, Strategy Board | souls | souls stay off-ladder (today's ×1.25 a dungeon): a slow second track, not a denomination |
| Item Audits, Case Files, daily, events | gold, gems | gold rewards are multiples of `frontierWinGold(c)` = P(frontier) × (1 + 0.08 (raid − 1)) × gold find; gems flat (monetization: about 50 a week earned) |
| Rare / Legendary Chest, Hiring / Mythic Contract | gems | **⚑** earned currency: 20 / 60 frontier raids' gold, or 150 / 600 frontier wins' souls; drops capped at the frontier's grade (monetization T2) |
| Supervisor gem dust (0.125 an hour) | gems | **⚑ removed**; gems already held are kept |
| Theft, Temp salaries | gold | the same share of P(n) as today |
| Partners | partners | ⌊(D−3)^2.2⌋ at +3% each; sell when the sale doubles the bonus |

Each system's soft wall arrives at the same moment because each is priced on the same curve in the same denomination.

#### 3.6.4 ⚑ Grades unlock with the dungeon

The highest grade you can hire, merge into, promote to, or get from a chest, voucher, contract or Competitor Analysis reward, by the deepest dungeon open:

| Dungeon | D1 | D3 | D5 | D7 | D9 | D11 | D13 |
|---|---|---|---|---|---|---|---|
| Crew | common | uncommon | rare | epic | legendary | mythic | (all) |
| Gear | common | uncommon | rare | epic | legendary | mythic | absurd |

- **The shape.** One grade every two dungeons, spread over the 13-dungeon cycle (Tommy's final call). Past D13 everything stays unlocked, on every later cycle and after a sale (the gates read the best depth ever reached, `milestones.cleared`).
- **Lock chip:** "Rare unlocks at Dungeon 5".
- **Where the cap applies:**
  - the Tavern rate card (`rollTavernType`, `recruitRarity`);
  - Mergers (`promotionTarget`);
  - Hiring and Mythic Contracts and Exit Interview vouchers (`roster.ts`);
  - chests and supervisor gear (`treasury.ts` `drawRarity`);
  - hero drops and Competitor Analysis rewards.
  - A drop rolled above the cap is re-rolled down to the cap, so it stays seeded: the same item, a lower grade.
- **Old saves:** monsters and items above the cap are kept, at their grade, working at full strength. Nothing new is made above the cap until it catches up. A Merger may not produce a grade above the cap, even with donors already above it.
- **Not simulated** (the engine needs the cap at those six entry points). Today's merges already stop at epic and Tavern tiers already rise with rank, so in the realistic player's runs grades arrive at about this pace anyway. The gate's job is the grinder who buys legendaries in the first hour with gems: Tommy's complaint.

#### 3.6.5 ⚑ Level and rank caps per dungeon

| Deepest dungeon open | D1 | D2 | D3 | D4 | D5 | D6 | D7 | D9 | D11 | D13 | D17 | then |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Crew and gear level cap | 15 | 30 | 45 | 60 | 75 | 90 | **100** | 120 | 140 | 160 | **200** | +10 a dungeon |
| Rank cap (training cap = 10 × rank) | 2 | 2 | 3 | 3 | 4 | 4 | 5 | 6 | 7 | 8 | 10 | 1 + ⌈n/2⌉ |

- **Lock chips:** "Level cap 30 · rises at Dungeon 3" · "Rank cap 3 · rises at Dungeon 5".
- **The cap and the soft wall agree.** The soft wall is a price; the cap is the hard ceiling a few levels past it. Today's rank cap (25 levels a rank, plus 25 per Renewal star) still applies; the dungeon cap is a `min` on top.
- **The unlocks still arrive in a sensible order:**
  - Case Files at the D2 clear (no cap involved).
  - The Forge at rank 4, which arrives at D5: today it comes at D4–D5.
  - The L100 promotion and Item Audits (the first L100 item) open at D7. The L200 mastery opens at D17.
  - Careers at the D5 clear.
  - Divisions at D10.
- **Old saves:** a level or rank above its cap is kept, never lowered, and doesn't rise until the cap catches up. Every golden save (`tests/fixtures/saves`) loads with the caps on, keeps every level and its rank, gains no level past its cap, and still plays a raid (`econv2-ladder`).
- **Simulated:** crew level and rank caps behind `ECON_V2.caps`. The gear level cap is not simulated.

#### 3.6.6 ⚑ "Ready for Dungeon N+1", on a read that's right

- **The existing threat read can't drive it.** On 8 seeds, the final-gate read (`threat.ts`, 4 sims at turn 0) said **Risky before 98% of frontier raids**. Those raids were won 64% of the time (today) and 83% (D). It simulates a full-health party at the final boss, and the board seldom lets one arrive.
- **⚑ Rule:**
  - Ready fires when Dungeon N is cleared and a **full-raid scratch read** wins ≥ 60%: 16 scratch raids of Dungeon N+1's next party, the read Remodel already uses (`remodel.ts` `boardScore`).
  - It outranks every other suggestion in the next-step helper, and Endless/Overtime.
  - Copy: **"Ready for Dungeon 5 · it pays ×1,000"**.
- **Calibration** (D, 8 seeds, 308 reads):

| Scratch win | under 20% | 20–40% | 40–60% | 60–80% | 80%+ |
|---|---|---|---|---|---|
| Raid actually won | 34% | 41% | 67% | 87% | 99% |

- **Timing, at the first raid of each new dungeon:**
  - D: Ready at the clear **84%** of the time (142 of 170). Those raids were won 96%; the 28 not-ready ones 64%.
  - Today: 57% of the time; won 94% against 57%.
  - Not too early: a Ready raid is won 94–96%.
  - Not missed: when it isn't Ready at the clear, it fires a median **3 raids** later (at most 20–21).
- **It errs late** (in 25 of 28 cases the player had already won once). A 50% threshold fires sooner, at about 67% wins; that is Tommy's call.

#### 3.6.7 ⚑ The endless dungeon is Overtime, grown

**Yes, grow Overtime (`projects.ts`) into the endless dungeon** rather than add a second floor-after-floor mode. It already banks pay floor by floor, and has tickets, a raider every 10th floor and a Nemesis every 25th. One mode is easier to explain. Its design is the Endless designer's (doc 71). On the ladder:

| Item | Rule |
|---|---|
| Tier | k = the deepest dungeon cleared; it rises only by clearing a real one |
| Gold per floor | 10% of P(k) × (1 + 4% × (f − 1)) |
| Other pay | souls as today; a Supply Crate every 5th floor; no gems |
| Tickets | 3, +1 every 8 h |

- **It can never out-earn moving on.** Once Ready fires, the frontier pays P(k + 1): ×100–1,000 through cycle one. The endless dungeon then pays about 0.1–1% of the frontier's rate, so doc 71's guards hold by construction.
- **On the Dungeons tab:** under the frontier, with the Ready prompt above it.

#### 3.6.8 Results (8 seeds, 40 h)

| | B2 | **D** |
|---|---|---|
| Frontier win 1–2 / 8–12 / 30–40 h, roaming | 57.0 / 91.6 / 52.5% | 57.0 / **92.4** / **54.1%** |
| Frontier win 8–12 / 30–40 h, dedicated | 82.7 / 56.7% | 82.0 / 58.1% |
| Best depth at 10 / 20 / 30 / 40 h, roaming | D8.5 / 21 / 30 / 35 | D8.5 / 21 / 29 / 35 |
| First clears D1 / D2 / D3 / D4 / D5 (min, roaming) | 36 / 86 / 151 / 242 / 333 | 36 / 86 / 151 / 242 / 333 (the first hour is unchanged) |
| Seller (2× bonus): first sale; 30–40 h win; depth at 40 h | 9.3 h, D8, +34; 54.1%; D51 | 9.3 h, D8, +34; 60.3%; D51 |
| Ready at the clear / won when Ready | – | 84% / 96% (§3.6.6) |
| Gold finite | yes | yes (to D1000 by test) |

**Moving on beats grinding.** The grinders play 10 or 30 extra raids on each dungeon they have just cleared before moving on. Best depth at 20 / 40 h, roaming, 8 seeds:

| Player | Today | D |
|---|---|---|
| Moves on (the realistic player) | D14 / D28 | D21 / D35 |
| Grinds 10 raids a clear | D14 / D26.5 (−5%) | **D17.5 / D30.5 (−13%)** |
| Grinds 30 raids a clear | D14 / D24.5 (−12%) | **D13 / D25.5 (−27%)** |

- **Today, grinding costs nothing for the first 20 hours** (D14 every way). That is the "max out before moving on" Tommy described.
- On the ladder it costs 4–8 dungeons at 20 h and 4.5–9.5 at 40 h, because the cleared dungeon's money is 1/100–1/1,000 of the next one's.
- The grinders' frontier win (99–100%) shows they aren't stuck. They are just slow.


- The 8–12 h band (92.4%) sits at the top of the smoke band (75–92%). If Tommy finds the smoke too easy, `raidPower` 0.08 → 0.10 is the knob (§3.2).
- **The caps barely touch the realistic player.** Every row is within a seed of B2's, so they are guards against grinding, not a pacing change. The grinder runs above test that.

---

## 4. ⚑ Doc 44 guards each option breaks, and what they should become

| Guard (where) | Today | A | B / B2 | C | Becomes |
|---|---|---|---|---|---|
| doc 41 band: frontier win 8–12 h 55–70%, 8 seeds (`v10-balance`, LONG_GUARDS) | pass | ✗ (72 / 71) | ✗ (90 / 83) | ✗ | **Smoke band 75–92%** (§3.3) |
| 40 h frontier win ≤ 80% (`v10-balance`) | pass | ✗ (92) | pass | pass | **Wall band 45–70%** (never-seller) + **seller ≤ 80%** |
| clears/h 30–40 ≤ 1.2× 8–12 (`v10-balance`) | pass | ✗ (1.9×) | pass | pass | keep |
| idle: 30–40 h ≤ 80%, depth ≤ 1.5× continuous, gold < 10¹² by day 35 (`v10-balance`) | pass | win, depth pass; gold ✗ (6e20) | win, depth pass; gold ✗ (4.6e13 / 2.8e14) | win, depth pass; gold ✗ (3.3e15) | depth and win keep; gold → **≤ 10⁴ × the continuous player's peak** (nominal gold is meant to grow with tiers) |
| Package B dedicated: gold < 10⁹ at 20 h (`v10-balance`) | pass | pass | B pass (7.3e8) / B2 pass (2.6e8; roaming 1.4e10) | ✗ (7.4e9) | **gold held ≤ 30 min of frontier income** |
| supervisor hire growth 1.5 (`v10-balance` R-082) | pass | pass | n/a (branch hire price) | n/a | re-ruled with Package C batch 1 (its SIMULATOR_PASS §4 list) |
| Early pacing: D1 median, rank 3, D2/D3 clears, monster #20 (`v05-economy`) | pass | unchanged (D1–D4 untouched) | D1 same; **D3 clear 65 min vs 103** (Branch Offices' level-25 Interim) | as B | re-run on the switch; rank 3 window was already re-ruled by Package C (1–3.5 h) |
| `pkgA-balance` (Petty Cash ≤ x% of raid gold, …) | pass | ratios, expected to hold | ratios | ratios | re-run |
| Package C added guards (first sale ≥ 50 partners, payback ≤ 1 h, seller ≤ 90%) | ✗ | ✗ / – / ✗ | pass / – / pass | – | **first doubling sale by 12 h, ≥ +100%**; seller ≤ 80% |
| No non-finite to D200 (`v10-balance`) | pass | pass | pass | pass | keep |

Shipped values are untouched, so every guard is green today. This table is what the switch would trip.

**D** trips the same guards as B2, with D's own values (§3.6.8). It adds four guards:

- the grinder (10 extra raids a clear) at least 10% shallower at 40 h (D: −13%);
- Ready calibration: at least 90% of Ready raids won (D: 96%);
- every ladder value finite to D1000;
- golden saves never lowered by a cap.

The early pacing guards hold: D's first clears match B2's.

---

## 5. Recommendation

**D · the magnitude ladder (§3.6), with B2's economy underneath and the investor layer of §3.4.** It is Tommy's own direction, and it meets every ask:

1. **Each dungeon earns clearly more.**
   - D1 deals in hundreds, D2 in tens of thousands, D3 in millions, D4 in billions, D5 in trillions.
   - The steps are ×100 to D3 and ×1,000 to D13, tapering after the first cycle so D1000 stays finite.
   - Every branch out-earns the one before it.
2. **The money smokes the next dungeon.**
   - D9–D25 take 39–60 min each, with 89–98% wins.
   - The 8–12 h band is at 92.4% (roaming) and 82.0% (dedicated). Today it is 68–69%.
3. **There is a line, and the game says when to move on.**
   - Every level from level 40 costs more than an hour of income, and the button says so: "Each level now takes ~X h · Dungeon N+1 pays ×1,000".
   - "Ready for Dungeon N+1" fires at the clear 84% of the time, on a read that wins 96%.
   - Grinding costs 13–27% of the depth at 40 h. Today it costs nothing for 20 h.
4. **One progression system.**
   - Every gold sink is priced on the same curve, in the denomination of the dungeon it belongs to.
   - Grades unlock one every two dungeons (common D1 … mythic D11, absurd D13).
   - Crew and gear levels cap at 15 a dungeon to 90, then +10; rank caps at 1 + ⌈n/2⌉.
5. **The investors are visible and timed.**
   - The first sale that doubles the bonus comes at 9.3 h (D8, +34 partners, +102%).
   - The wall at about D27 makes them the answer.
6. **The endless dungeon is Overtime, grown.** It pays the deepest cleared dungeon's magnitude, so it can't out-earn moving on.

If Tommy wants the loop without the new denominations, B2 is the same economy on today's number scale.

**Why not the rest:**

- **A** has no wall: 92% wins late, so the investors never matter.
- **B** starves the branches (8% of the gold).
- **C** smokes too hard, then crawls.

**Tommy's decisions, in order:**

1. The loop, with the smoke and wall bands replacing doc 41's 55–70% (§3.3).
2. The magnitude ladder (§3.6.1) and the number names.
3. One level curve, with the soft wall at level 40 and the line on the button.
4. The grade table and the level and rank caps.
5. Ready at a 60% scratch read (or 50%).
6. B2's numbers underneath: hero ×1.5 past D4, partners ⌊(D−3)^2.2⌋ at +3%, Branch Offices on.
7. Shares converted at equal value (§7).
8. Overtime becomes the endless dungeon.
9. The gem changes: dust removed, chests and contracts priced in gold and souls.

Then a playtest past D25.

## 6. What changes in which files (if Tommy says yes)

| Area | Files | Change |
|---|---|---|
| Tier growth (built, off) | `engine/econV2.ts`, `data05.ts` (`potStep`, `raidPot`, `ticketGold`), `treasury.ts` (`chestPrice`), `branchRules.ts` (`branchBase`) | flip `ECON_V2.enabled`, set the late growths |
| Branch Offices | `branchRules.ts` (`EMPIRE_RULES.branches = true`), `branches.ts`, `dungeon.ts`, `save.ts` (`migrateBranches`, already built) | Package C batch 1 on, as its SIMULATOR_PASS §4 describes |
| Hero step | `data05.ts` `RAID.lateDungeonPower` 1.3 → 1.5, `lateHpPower` 1.33 → 1.53 | + the save offset below |
| Partners | `data07.ts` `BUYOUT` (power 2.2, sharePct 3); `partners.ts` (advice: "doubles your bonus"; copy shares → partners); `Buyout.tsx` | |
| Header / wallet chip | Redesign v2 Lane 3 (wallet), Lane 4 (Silent Partners) | `partnersView` already gives every number |
| Handbook, Store copy | `handbook.json` buyout / branch pages, glossary "partners" | |
| Tests | `v10-balance` (the band guards, §4), `v06-forge`, `v08-first-session`, `v08-franchise`, `v09-remodel` (Package C's list), `econv2-flag` (on/off), the D200 finite test re-run with the switch on | re-ruled with this doc's evidence |
| Magnitude ladder | `econV2.ts` (`magnitudePot`, `LADDER`, caps tables: built, off); every price function in `data05.ts`, `economy.ts` (`attributeCost`, `hireCost`, `gearLevelCost`), `branchRules.ts`, `remodel.ts`, `forge.ts`, `treasury.ts` re-keyed to P(n); `format.ts` (`NAMED` to Dc) | the literal rescale of each price; re-run the grid on it |
| Caps | `actions.ts` (`addXp`, `promote`: built behind `ECON_V2.caps`); the training cap (`rankCap` call sites: `actions`, `advice`, `goals`, `nextStep`, `promotion`, `simulate`); the gear level cap (`forge.ts`) | lock chips via `levelCapAt` / `rankCapRisesAt` |
| Grade gates | `recruit.ts`, `roster.ts` (`rollTavernType`, `promotionTarget`, contracts, vouchers), `treasury.ts` (`drawRarity`), `heroes.ts` drops, Competitor Analysis rewards | re-roll down to the cap, seeded |
| Ready | `nextStep.ts`, `forecast.ts` (a `readyFor(c, n)` on `boardScore`'s scratch raids, cached per company state) | outranks Overtime/Endless |
| Endless | `projects.ts` Overtime → Endless (doc 71) | pay from P(deepest cleared) |
| Gems | `data05.ts` `GEMS_PER_MANAGER_HOUR` → 0; `treasury.ts` / `roster.ts` chest and contract prices in gold / souls | monetization T2 |
| Simulator | `tools/sim/proposals/economy-v2/*`, `marcus.ts` (`onBook`, `beforeRaid`, `grindRaids`, `sell: 'bonus2x'`) | already in this change |

**An alternative not built:** offers keyed to gold earned this run (⌊k·√(run gold)⌋), which tick with every raid. It is closer to the genre, but it needs a new save field and a migration for runs already in progress. Depth-based offers re-tuned get the same moment with no new state.

## 7. ⚑ Save migration

1. **Gold, partners, branches.** Gold stays. `shares` stays the field, and the bonus moves from +2% to +3% each.
   - Proposed: convert to keep the bonus equal. Partners = ⌈shares × 2 / 3⌉ (never lower), with a one-time note: "Your 90 shares are now 60 Silent Partners, worth the same +180%."
   - Taking the bump instead (+50% for every existing holder) is the generous alternative. It is Tommy's call.
   - Branch Offices migrate with Package C's `migrateBranches` (built and tested; never below today's rate).
2. **The new hero step must not ambush deep saves.** A save at D25 would meet heroes (1.5/1.3)^21 ≈ 20× tougher with a crew bought on old prices.
   - The rule: the late growth counts from the depth the save reached when it migrated. Store `econV2From = max(4, deepest cleared)`.
   - Hero scale and pot are today's up to that dungeon and grow at the new steps past it. The next dungeon is one new step harder and pays one new step more.
   - The next buyout resets `econV2From` to 4: a fresh run on the new curve.
   - New companies start at 4.
   - The offset is one field and one `max` in `tierStep`. Not built here.
3. **Determinism.** No rng stream moves: pots, prices and hero stats are arithmetic. Replays of saved raids re-run at the save's own offset.

## 8. Risks

- **The smoke can tip into trivial.** B's median frontier win is 98–99% at D12 and D20. The smoke band's 92% ceiling is the guard, and `raidPower` is the knob.
- **The wall is the point, but a player who never opens Silent Partners will feel it as a stall** (B: 80–134 min a dungeon from about D27). The header chip, the advice line and the "doubles your bonus" pulse exist so that nobody meets the wall without the answer on screen. Tommy should play past D25 before approving.
- **Branch Offices change the first hours** (D3 in 65 min against 103; 1–2 h frontier win 56% against 44%). That comes from Package C's Interim at level 25, not from this proposal's numbers. A playtest should confirm the D3–D5 walls the owner likes still feel like walls.
- **Big numbers.** ×1.9 a dungeon reaches 1e20 by D50. `abbreviate` already formats them. Long play should be checked on the device for layout overflow.
- **The idle player.** It is held by Package C's 30-minute in-tray (B2: 1.04× continuous play). A 1 h tray broke the idle guard in Package C's pass and would here too. The idle gold cap has to move from an absolute 10¹² to a ratio (§4).
- **The literal rescale is argued, not yet simulated.** D's money rows are B2's, by scale invariance (§3.6.1). Grade gates and the gear level cap are specified, not simulated. Both are build steps with a re-run.
- **Ready costs 16 scratch raids a read.** Cache it per company state and compute it after a clear, not on every screen.
- **Simulator limits.** The realistic player follows fixed policies. Only 4 idle seeds were run; idle dedicated runs were still in flight at writing and are not reported. Hours past 40 are unmeasured. The seller sells the moment the bonus doubles. Fun is Tommy's call (AGENTS.md).

## 9. Build estimate (after Tommy's yes)

| Step | Who | Estimate |
|---|---|---|
| B2's economy: switches, values, `econV2From` offset and migration, Branch Offices on (Package C batch 1 built; re-rule its 12 tests) | lead | 1 day |
| The magnitude ladder: re-key every price and payout to P(n) (about 15 functions), number names, the literal-price 8-seed re-run | lead + sim | 2 days |
| Caps (crew, gear, training, rank) and grade gates at the six entry points, grandfathering, lock chips | lead | 1.5 days |
| Ready (`readyFor` on scratch raids, cached) and the soft-wall line in the next-step helper and on level buttons | lead | 1 day |
| Partners: formula, conversion, advice, copy; gem changes (dust off, chests and contracts in gold / souls) | lead | 0.5 day |
| Overtime → Endless pay on the ladder (with doc 71's build) | lead | 0.5 day (pay only) |
| Re-rule the doc 44 guards (§4) as LONG_GUARDS, 8 seeds; new guards: the grinder (−10% depth at 40 h or worse), Ready calibration (≥ 90% won when Ready), finite to D1000 | lead + QA | 1 day |
| Confirmation pass: 16 seeds + idle 8 seeds, golden saves, e2e, phone check | QA | 1 day |
| **Total** | | **about 8–9 days** of lead time, plus Redesign v2's screens (lock chips, soft-wall line, Ready, partner chip) and Tommy's playtest |

## 10. Reproduce

```sh
# one run
ECON2_STUDY=1 ECON2_VARIANT=B2 ECON2_PLAYER=roaming ECON2_SEED=pace-a ECON2_HOURS=40 ECON2_OUT=out/econv2 \
  npx vitest run --config tools/sim/vitest.config.ts tools/sim/proposals/economy-v2/econv2.sim.ts
# the grid (4 at a time; idle players are slow: ~9 min a run)
VARIANTS="today A B B2 C" PLAYERS="roaming dedicated roaming-seller2x" HOURS=40 OUT=out/econv2 tools/sim/proposals/economy-v2/run.sh
VARIANTS="today A B B2 C" PLAYERS="roaming-idle dedicated-idle" SEEDS="pace-a pace-b pace-c pace-d" OUT=out/econv2 tools/sim/proposals/economy-v2/run.sh
node tools/sim/proposals/economy-v2/report.mjs out/econv2 > tables.md
node tools/sim/proposals/economy-v2/compare.mjs out/econv2 roaming today A B B2 C
node tools/sim/proposals/economy-v2/chart.mjs out/econv2 roaming docs/econ-v2
```

The pooled tables of this pass are in [econ-v2/tables.md](econ-v2/tables.md).
