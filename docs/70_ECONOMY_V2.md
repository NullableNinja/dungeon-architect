# 70 · Economy v2: every dungeon pays more, the money smokes the next one, the investors are on the front page

**Change:** `20261226-claude-econ-v2-001` · **Base:** v0.30.0 (`7e901f9`) · **Author:** Claude (economy designer, at the lead's request) · **Status:** PROPOSAL. **Nothing here ships until Tommy decides.** Shipped values are unchanged: the one engine addition (`engine/econV2.ts`) is a switch that ships off and is byte-identical while off (`tests/econv2-flag.test.ts`).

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

| | Today | **A · Raises** (conservative) | **B · Branch ladder** | **B2 · Branch ladder, as-built levels** (recommended) | **C · Full tycoon** |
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

---

## 5. Recommendation

**B2 · Branch ladder (as-built levels), with the investor layer of §3.4.** It is the only option that passes every proposed band (§3.3) on both crews and meets all three of Tommy's asks:

1. **Each dungeon earns clearly more.**
   - Gold per minute steps ×1.7–2.3 a dungeon past D4 (today ×1.3–1.5).
   - Each new branch pays ×1.9 the one before. Today the rows run flat or upside down.
   - The branches carry 37.5% of the gold.
2. **The money smokes the next dungeon.**
   - D9–D25 take 37–56 min each, against today's flat 75–100, with 87–98% frontier wins. The 8–12 h band is 91.6% (roaming) and 82.7% (dedicated).
   - D1–D4 are unchanged except for Branch Offices' Interim (see §8).
3. **The investors are visible, and timed to the wall.**
   - The first sale that doubles the bonus comes at about 9 h (D8: +34 partners, +102%).
   - A player who never sells hits a wall around D27 (25–30 h, 52.5% wins).
   - A player who sells at each doubling reaches D51 by 40 h, and its late game still bites (54%).

**Why not the others:**

- **A** needs no Branch Offices and is the smallest build (about 1.5 days). It meets asks 1 and 2, but it has no wall: 92% wins and D40 at 40 h, clears per hour up 1.9×. So the investors never matter. It is the fallback if Tommy wants raises without the prestige loop.
- **B** is B2 with a pricier ladder that leaves the branches at 8% of the gold.
- **C** smokes too hard (94% at 8–12 h, 100% at some depths). Its wall is a crawl (94–150 min a dungeon at D25–D32), and gold reaches 1e14–1e15 in a month of idle play.

**Tommy's decisions, in order:**

1. The loop itself. The doc 41 band becomes the smoke and wall bands of §3.3.
2. B2's numbers: raids ×1.9 and branches ×1.9 past D4; hero ×1.5 / ×1.53 past D4; partners ⌊(D−3)^2.2⌋ at +3%.
3. Branch Offices on (Package C batch 1, already built).
4. Partners in the header, with the "doubles your bonus" advice.
5. Shares converted at equal value, or the bump taken (§7).

Then a playtest past D25.

---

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
| Simulator | `tools/sim/proposals/economy-v2/*`, `marcus.ts` (`onBook`, `sell: 'bonus2x'`) | already in this change |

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
- **Simulator limits.** The realistic player follows fixed policies. Only 4 idle seeds were run; idle dedicated runs were still in flight at writing and are not reported. Hours past 40 are unmeasured. The seller sells the moment the bonus doubles. Fun is Tommy's call (AGENTS.md).

## 9. Build estimate (after Tommy's yes)

| Step | Who | Estimate |
|---|---|---|
| Flip the switches, set the values, `econV2From` offset + migration + tests | lead | 0.5 day |
| Branch Offices on (Package C batch 1: rows and migration built; re-rule its 12 tests) | lead | 0.5 day |
| Partners: formula, conversion, advice rule, copy (shares → partners), Handbook | lead | 0.5 day |
| Header / wallet chip and the live estimate | Redesign v2 Lanes 3 and 4 (already prototyping) | 0.5–1 day |
| Re-rule the doc 44 guards (§4) as LONG_GUARDS, 8 seeds; the D200 finite test with the switch on | lead + QA | 0.5 day |
| Confirmation pass on 16 seeds + idle 8 seeds, e2e, phone check | QA | 0.5 day |
| **Total** | | **about 3–3.5 days** of lead time, plus the lanes' screen work and Tommy's playtest |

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
