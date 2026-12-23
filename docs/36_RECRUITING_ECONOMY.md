# 36 — Recruiting economy: Mergers, hire prices and more ways to get monsters

Status: **simulation study + proposal; D1 and D2 approved and shipped in v0.8 (see the note below).** Change `20261223-claude-recruiting-econ-001`, built on `v08-int` (`362e9b1`). The package in §6 is a material gameplay change and needs **Tommy's approval** (§8).

> **Approved and shipped in v0.8** (change `20261223-claude-v08-recruiting-001`). Tommy, 2026-12-23: "Approve the fee cut and Exit Interview." D1 and D2 below are in the game; D3 (temp-to-perm) and D4 (targets) are not approved and nothing of them was built.
>
> - **D1:** `PROMOTE.feeBase` 250 → 150 (`data07.ts`); tier ×3 and rank ×1.42 unchanged. Every fee shown (Promote panel, Auto-merge preview, handbook, advice and goal cards) reads `promoteFee`, so all copy follows.
> - **D2, Exit Interview** (`EXIT_INTERVIEW = { chance: 0.25, cap: 3 }`, `data07.ts`):
>   - `finishRaid` rolls once on a **win** at a dungeon not cleared before that raid (the clearing win counts; division frontier dungeons of the active division count too). The roll is `createRng(raid.seed, 'v08-exit-interview')`, so the same raid always gives the same answer. Replays, losses and Leaves never roll; at 3 held no fourth is awarded.
>   - Save field `exitVouchers?: number`: absent on old saves (reads as 0), repaired in `save.ts` to a whole number 0–3.
>   - `hire(c, i, { voucher: true })` spends one voucher instead of gold: same recruit, same level, counts toward head count, stationed by `stationBest`. It is refused when the hire is already free (fewer than 5 on staff), so a voucher is never wasted.
>   - UI: the raid statement adds an "Exit Interview voucher n/3" ledger row and the line "Exit Interview: one of the heroes wants a job. Voucher for a free hire (n/3)." The raid statement is not a `withReward` action, so there is no reward reveal. The Hire tab shows "Exit Interview vouchers: n/3" and, while any are held, a "Hire free (voucher)" button under each candidate's paid button (44 px tall).
>   - Rollout: earnable from the first raid and hiring is always unlocked. This differs from §6 item 4 and §8 D2 ("from dungeon 2"): the integration brief chose "from the start". Tommy can still move it to dungeon 2.
>   - Copy: "voucher" rather than §6's "referral"/"Next hire is free" (ChatGPT/doc 33 copy pass still to come).
> - **Simulator:** the default policy player spends a voucher whenever it wants a desk filled, or when it holds 3, on the highest-tier, then dearest, candidate (`voucherCandidate`). `tools/sim/recruiting.ts` now reads the engine's vouchers; the doc 36 variants below run on `PRE_V08` (fee 250, no vouchers) and reproduce their pre-v0.8 numbers seed for seed; `v08/*` variants are the shipped rules.
> - **Measured on v08-int cbc1e8a, before → after** (12 seeds `pace-a`–`pace-l`, 20 h, medians; paired Δ as better/worse seeds):
>
> | Player | First Rare | First Epic | Dungeon 1 | Dungeon 5 (buyout) | Dungeon 8 | Free recruits |
> |---|---|---|---|---|---|---|
> | default (shipped policy) | 17.1 → 15.9 h (−1.0, 12/0) | 1 of 12 seeds (19.6 h) → 6 of 12 (18.6–19.8 h) | 0.62 → 0.63 h | 7.81 → 7.89 h (−0.22 paired, 8/4) | 13.38 → 13.21 h (−0.27, 7/5) | 0 → 33 |
> | balanced merger | 3.75 → 2.36 h | 11.39 → 8.19 h (−3.4, 9/3) | 0.67 → 0.61 h | 8.38 → 8.12 h | 12.82 → 12.85 h | 0 → 36 |
> | merge-focused | 1.89 → 1.41 h | 6.53 → 4.26 h (−1.8, 9/3) | 0.60 → 0.60 h | 9.12 → 8.69 h | 14.01 → 12.70 h | 0 → 38 |
>
> The buyout stays near the doc 26 floor: the default player's median is 7.89 h, but its fastest seed reaches dungeon 5 at 6.94 h (was 7.36 h). Gold-starved time in the first 3 h: default 6.0 → 4.7%, balanced 7.4 → 14.0%, merge-focused 33 → 42% (the stress case was already over the 25% target; cheaper fees mean it merges more: 73 → 78 Mergers in 20 h). Desks filled 0–3 h stay at 92–99%. The repository's pacing tests are unchanged and green.

Source: Tommy, 2026-12-23: "things like merging the monsters, well, we need to find a way of recruiting more monsters, and the cost is still a problem there because it still gets up there the more you recruit and now that we want to do merging on monsters to make them more powerful the money gets harder and harder to get (good thing I think, but still)." Read with [doc 26](26_ECONOMY_AUDIT.md) (hire curve, desks, Temp Agency, buyout).

## 1. The short version (for Tommy)

- **What makes hires "get up there" is head count.** A hire costs 50 × 1.07^(monsters on staff − 5), times 2 / 4 / 8 for uncommon / rare / epic recruits. A player who keeps old crews in place (like you) had **71 monsters at 8 h**. Their next common hire cost **4,348 gold** and an uncommon 8,696. At 20 h they had 104 monsters, a common hire cost 41k, and hiring took 24% of all gold.
- **Merging is the only way to bring the head count down, and it works.** Each Merger removes two monsters from staff, so every later hire is **12.7% cheaper**. A merge-focused keep-crews player held **32 monsters at 8 h**, and the next common hire cost **311 gold** rather than 4,348. Across all play styles, merging players paid less per recruit (139 vs 176 gold at 8 h for a roaming player) while recruiting four times as many.
- **The cost of merging is the Merger fee, not the recruits.**
  - In the first 3 hours a merge-focused player spends **24–42% of its income on Merger fees** and 11–26% on hires.
  - Each option that made recruits free or cheaper (walk-ins, referrals, duplicate discounts, a Job Fair, rarity pricing) left the time to the first Epic unchanged or later. More copies meant more triples and so more fees.
  - Only a fee cut moved it: with the fee base at 150, the first Epic came **2.7 h sooner** in 12 of 12 seeds.
- **Merging is good for progress in moderation.** A balanced merger (merges when the fee is at most half its gold, and buys only the copy that completes a triple) reached dungeon 8 **0.7 h sooner** than a non-merger (9 of 12 seeds). Its first hour is slower, though: dungeon 1 took 64 min, outside the 45–60 min target. A player who merges at every chance reached dungeon 5 (the buyout) **1 h later**.
- **Recommendation (two changes, money stays tight):**
  1. **Merger fee base 250 → 150.** The tier and rank growth stay as they are.
     - Fees by rank are 150 / 450 / 1,350 × 1.42^(rank − 1).
     - At rank 3 a full Epic from 27 commons costs 8.2k gold in fees (was 13.6k).
  2. **Exit Interview.** Each won raid at a dungeon you hadn't cleared before has a **25%** chance that a beaten hero leaves a referral.
     - A referral is a voucher for **one free hire** at the Rusty Contract: any candidate on offer.
     - You can hold up to **3**. Replays of cleared dungeons never pay out, so farming them earns nothing.
     - The simulated player got about **23–33 free monsters in 20 h**.
- **What the package does** (medians of 12 seeds, paired against the same seed without it):
  - **Merging players:**
    - the first Epic arrives 2.5–2.7 h sooner (balanced ~8.7 h, focused ~3.9 h);
    - the first Rare arrives in 1.4–1.9 h;
    - a focused merger reaches dungeon 5 0.3 h sooner and dungeon 8 0.4 h sooner; a balanced merger's pace is unchanged (+0.1 h, 5 of 12 seeds better) and its dungeon 1 drops from 64 to 56 min.
  - **Non-merging player:** nothing measurable moves (dungeon 5 within 0.03 h, dungeon 8 within 0.12 h) apart from 28 free monsters.
  - **Keep-crews merger:** dungeon 5 is 0.8 h sooner and the first Epic 1.5 h sooner.
  - **Doc 26 targets:** they still hold for the non-merging and balanced players (dungeon 1 in 49–56 min, starved ≤ 13% of the first 3 h, desks ≥ 97% filled).
- **Not recommended:** pricing by rarity instead of head count, duplicate discounts, a referral for every Merger, a Job Fair, a head-count price cap, and Merger fees paid 1:1 in bones (§7).
- **Side findings for the lead (§9):**
  - the Daily Briefing "merge" objective counts Forge item merges, not monster Mergers;
  - the simulated pacing player almost never merges (first Rare ~17.6 h, no Epic in 20 h), so the pacing tests don't exercise Mergers.

## 2. The rules today (v08-int)

| Rule | Formula | Where |
|---|---|---|
| Hire price | `hireCost(N) = N < 5 ? 0 : round(50 × 1.07^(N − 5))`, N = monsters on staff | `economy.ts`, `TUNING.hireBase/hireGrowth/freeHires` |
| …by recruit rarity | × `RARITY_HIRE_MULT` common 1, uncommon 2, rare 4, epic 8 (legendary 16); less Recruitment careers (max 30%) and the Strategy Board HR discount | `roster.ts hireCostFor`, `data07.ts` |
| Tavern | 3 candidates, new ones after every raid; tier odds by rank (rank 6: 50/30/15/5); 3–8% chance a recruit arrives one rarity up | `actions.ts`, `data07.ts` |
| Recruit level | tavern hires join at ½ of the top-5 average level; contracts at the average | `roster.ts recruitLevel` |
| Merger | 3 of a type and rarity → 1 of the next rarity, up to Epic; the kept monster takes the highest level of the three; the other two leave | `roster.ts promoteMonster` |
| Merger fee | `round(250 × 3^tier × 1.42^(rank − 1))`, tier 0 = common→uncommon | `data07.ts PROMOTE` |
| Rarity power | hp/atk/def/mag/res × 1 / 1.15 / 1.32 / 1.52 (common→epic) | `data07.ts RARITY_STAT_MULT` |
| Temps | 70% strength at the crew's median level, salary 3% of a pot per raid; never staff for hire prices | `data05.ts TEMPS` |
| Leaving | there is no way to fire a monster; only Mergers lower N | — |

Hire price by head count (common; ×2 uncommon, ×4 rare, ×8 epic):

| On staff | 6 | 10 | 15 | 20 | 25 | 30 | 35 | 40 | 50 | 60 | 77 | 100 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Next common hire | 54 | 70 | 98 | 138 | 193 | 271 | 381 | 534 | 1,050 | 2,066 | 6,525 | 30,933 |

Merger fee by company rank (today → package):

| Rank | Common→Uncommon | Uncommon→Rare | Rare→Epic | An Epic from 27 commons (9 + 3 + 1 Mergers) |
|---|---|---|---|---|
| 1 | 250 → 150 | 750 → 450 | 2,250 → 1,350 | 6,750 → 4,050 |
| 2 | 355 → 213 | 1,065 → 639 | 3,195 → 1,917 | 9,585 → 5,751 |
| 3 | 504 → 302 | 1,512 → 907 | 4,537 → 2,722 | 13,609 → 8,165 |
| 4 | 716 → 429 | 2,147 → 1,288 | 6,442 → 3,865 | 19,327 → 11,596 |
| 6 | 1,443 → 866 | 4,330 → 2,598 | 12,990 → 7,794 | 38,967 → 23,380 |
| 8 | 2,910 → 1,746 | 8,731 → 5,239 | 26,194 → 15,716 | 78,577 → 47,146 |

## 3. Method

- **Simulator.** `simulatePacing` (`src/v04/engine/simulate.ts`) now has optional `SimPolicy` hooks. They are off by default, and a test (`tests/sim-policy-hooks.test.ts`) checks that an empty policy plays identically. The hooks are `beforeSpend`, `hirePrice` (settled around the engine's own `hire` by `hireAt`), `merge`, `afterRaid` and `onBook`.
- **Bookkeeping fix:** Merger fees now go to their own `merge` sink. They were booked as `hire` before.
- **Harness:** `tools/sim/recruiting.ts` builds every option as a policy, or as a temporary patch of `PROMOTE` that is restored after each run. No engine default changes.
- **Three merging habits**, each on top of the shipped spending policy:
  - **current:** the shipped policy player. It merges only after all other spending, when the fee is under half its leftover gold.
  - **balanced:** merges whenever the fee is ≤ 50% of gold, before training, and buys only the tavern copy that completes a triple, at ≤ 30% of gold.
  - **merge-focus:** merges every triple it can pay for, before anything else. It buys every tavern copy of its focus type (the type with the most merge progress) and any copy that completes a triple, at ≤ 60% of gold. This is the stress case: "always merge when possible".
- **Two staffing habits** (doc 26): **roam** (best monsters follow the raided dungeon; the default) and **sticky** (keep crews in place, like Tommy; boss-room temps on).
- **Runs:** seeds `pace-a` to `pace-l` (12), 20 h of active play each, checkpoints at 0.5 / 1 / 3 / 8 / 20 h; a simulated day is 4 h; offline time is not simulated.
  - Variance between seeds is large (dungeon 5 ranges 7.0–8.8 h for the same habit), so options are judged by **paired differences**: the same seed with and without the option.
  - Paired results are given as "median Δ (seeds better / seeds worse)".
- **Caveats.**
  - The policy player spends every coin, so "gold tight" shows up as slower progress, not as idle gold.
  - "Monster #20" in doc 26 counts head count, which merging pulls down. For merging players read recruits instead.
- **Reproduce:** `RECRUIT_STUDY=1 RECRUIT_SEEDS=pace-a,…,pace-l npx vitest run --config tools/sim/vitest.config.ts tools/sim/recruiting.sim.ts`. See `tools/sim/README.md`.

## 4. Measured today

### 4.1 Gold in and out (medians, cumulative from the start, roaming)
| Habit | h | Gold in | → hires | → Mergers | → training | → supervisors | hires % of in | Mergers % of in | on staff | recruits | Mergers | next common hire | gold per recruit |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| current | 0.5 | 2,160 | 358 | 0 | 1,459 | 0 | 17% | 0% | 11 | 8 | 0 | 75 | 45 |
| current | 1 | 6,105 | 433 | 0 | 2,296 | 2,279 | 8% | 0% | 12 | 9 | 0 | 80 | 48 |
| current | 3 | 39k | 2,013 | 0 | 12k | 21k | 5% | 0% | 24 | 21 | 0 | 181 | 96 |
| current | 8 | 357k | 5,370 | 0 | 59k | 201k | 1% | 0% | 33 | 30 | 0 | 332 | 176 |
| current | 20 | 23.3M | 13k | 15k | 6.0M | 2.5M | 0% | 0% | 30 | 45 | 9 | 271 | 282 |
| balanced | 0.5 | 1,926 | 499 | 250 | 893 | 0 | 27% | 9% | 11 | 10 | 1 | 75 | 50 |
| balanced | 1 | 3,778 | 541 | 250 | 1,686 | 0 | 15% | 9% | 11 | 11 | 1 | 75 | 51 |
| balanced | 3 | 35k | 2,838 | 2,598 | 8,413 | 17k | 8% | 7% | 19 | 32 | 8 | 125 | 89 |
| balanced | 8 | 362k | 14k | 23k | 46k | 204k | 4% | 6% | 25 | 82 | 30 | 193 | 181 |
| balanced | 20 | 25.7M | 32k | 67k | 5.7M | 2.6M | 0% | 0% | 30 | 117 | 42 | 271 | 265 |
| merge-focus | 0.5 | 2,046 | 570 | 1,000 | 340 | 0 | 26% | 42% | 10 | 15 | 4 | 70 | 39 |
| merge-focus | 1 | 4,425 | 785 | 1,250 | 648 | 606 | 17% | 29% | 12 | 18 | 5 | 78 | 45 |
| merge-focus | 3 | 28k | 3,198 | 6,033 | 2,994 | 12k | 11% | 24% | 13 | 48 | 18 | 83 | 63 |
| merge-focus | 8 | 303k | 17k | 36k | 25k | 162k | 6% | 12% | 30 | 130 | 46 | 272 | 139 |
| merge-focus | 20 | 21.9M | 47k | 153k | 4.7M | 2.5M | 0% | 1% | 31 | 201 | 74 | 281 | 229 |

Keep-crews (sticky, boss-room temps):

| Habit | h | Gold in | hires % of in | Mergers % of in | on staff | recruits | Mergers | next common hire | gold per recruit |
|---|---|---|---|---|---|---|---|---|---|
| current/sticky | 3 | 43k | 11% | 0% | 35 | 32 | 0 | 381 | 160 |
| current/sticky | 8 | 594k | 13% | 0% | 71 | 68 | 0 | 4,348 | 1,110 |
| current/sticky | 20 | 13.9M | 24% | 0% | 104 | 171 | 37 | 41k | 19k |
| merge-focus/sticky | 3 | 23k | 19% | 34% | 15 | 60 | 24 | 98 | 73 |
| merge-focus/sticky | 8 | 263k | 11% | 20% | 32 | 164 | 63 | 311 | 188 |
| merge-focus/sticky | 20 | 4.6M | 19% | 9% | 72 | 480 | 174 | 4,663 | 1,745 |

- Gold is tight in the first ~8 h and in the first hours of each new dungeon. After that, raid pots grow faster than any recruiting sink for a roaming player (doc 26 §3.3 saw the same).
- For a keep-crews player hiring stays a real sink all game: **13–24% of income**, because every new dungeon needs a new crew and N keeps rising. This is the curve Tommy is describing.

### 4.2 Time to Rare and Epic, and the targets (medians of 12 seeds)
| Habit | first Rare (Merger) | first Epic (Merger) | Mergers in 20 h | Dungeon 1 clear | Dungeon 5 (buyout) | Dungeon 8 | Frontier @ 20 h | starved 0–3 h | desks filled 0–3 h |
|---|---|---|---|---|---|---|---|---|---|
| current | 17.6 h (8 of 12 seeds; 4 never) | never (11 of 12 seeds) | 9 | 0.82 h | 7.71 h | 13.6 h | 14 | 6% | 98% |
| balanced | 3.6 h | 10.3 h | 42 | 1.06 h | 8.19 h | 13.6 h | 15 | 6% | 98% |
| merge-focus | 1.9 h | 6.6 h | 74 | 1.00 h | 8.79 h | 14.4 h | 15 | 43% | 92% |
| current/sticky | never (all 12 seeds) | never | 37 | 0.95 h | 8.26 h | 13.1 h | 13 | 39% | 81% |
| merge-focus/sticky | 1.9 h | 5.2 h | 174 | 0.89 h | 10.79 h | 17.4 h | 10 | 80% | 65% |

Paired against `current` (same seed): balanced is +0.18 h at dungeon 1 (7 of 12 seeds worse), +0.16 h at dungeon 5 (6/6) and **−0.73 h at dungeon 8 (9 better / 3 worse)**. Merge-focus is **+1.01 h at dungeon 5 (0/12)** and +0.90 h at dungeon 8 (3/9). Merging pays off in moderation. Merging at every chance costs the early game: dungeon 5 comes an hour late, and 43% of the first 3 h is spent with unaffordable desks, because gold goes to fees and copies before training.

### 4.3 Does merging lower hire prices? Yes.
- Each Merger takes two monsters off staff, so every later hire is ×1.07^−2 = **0.873** (−12.7%). There is no other way to shrink the staff (monsters can't be fired).
- **Roaming:** the merge-focused player recruited 130 monsters by 8 h but held 30, so its next common hire cost 272 gold. If merged-away monsters still counted toward N it would cost ~142k. It paid **139 gold per recruit, vs 176** for the non-merger that recruited 30.
- **Keep-crews:** at 8 h, merging kept the staff at 32 instead of 71. The next common hire was **311 instead of 4,348 gold (−93%)**, and the average recruit cost 188 instead of 1,110.
- **So head-count pricing and merging already cooperate.** Pricing hires by rarity alone (option F) would remove this rebate (§5).

## 5. Options evaluated

Each option sits on top of the merge-focused player (the most monster-hungry habit) unless noted. Paired against the same seeds without the option, the Δ columns give the median change in hours, negative = sooner/better. Counts are seeds (better / worse) out of 12.

| # | Option (as simulated) | First Epic Δ | Dungeon 5 Δ | Dungeon 8 Δ | Dungeon 1 Δ | Free monsters in 20 h | Verdict |
|---|---|---|---|---|---|---|---|
| A1 | **Walk-in**: a free recruit of your focus type every 2 h of play | +0.13 (5/7) | −0.15 (8/4) | −0.19 (8/4) | 0 | 9 | neutral; fine as a first-session beat, not a fix |
| A2 | Walk-in every 1 h | +0.15 (5/7) | +0.21 (4/8) | +0.15 (5/7) | 0 | 19 | neutral |
| A3 | **Referral per Merger**: every Merger brings a free recruit of that type | −0.12 (7/5) | **+0.37 (2/10)** | +0.32 (5/7) | 0 | 92 | **reject**: floods the roster, more triples → more fees, frontier −1 at 20 h (1/7) |
| B1 | **Exit Interview** 15%: frontier win → one free tavern hire (hold 3) | +0.03 (6/6) | −0.03 (6/6) | −0.52 (7/5) | 0 | 18 | neutral to slightly good |
| B2 | **Exit Interview** 25% (hold 3) | +0.07 (6/6) | **−0.30 (10/2)** | −0.20 (7/5) | 0 | 35 | **recommend** (supply without loosening gold) |
| C | **Job Fair**: once a day, 3 of the focus type for ⅔ of their summed price | −0.03 (6/6) | −0.06 (7/5) | +0.29 (5/7) | 0 | — | reject: no measurable gain for a new screen |
| D1 | **Duplicate discount** 30% (type and rarity you own) | +0.47 (3/9) | +0.21 (5/7) | −0.32 (8/4) | +0.16 (3/9) | — | reject: Epic later, dungeon 1 slower |
| D2 | Duplicate discount 50% | +0.32 (4/8) | +0.15 (5/7) | +0.17 (4/8) | +0.04 (3/9) | — | reject (it does cut starved desks −21%, 11/1) |
| E1 | **Merger fee ×0.5** (base 125) | **−2.63 (12/0)** | **−0.64 (11/1)** | −0.77 (9/3) | 0 | — | strong |
| E2 | **Merger fee base 150** (×0.6) | **−2.67 (12/0)** | **−0.67 (10/2)** | **−0.76 (9/3)** | −0.04 (7/5) | — | **recommend** (as strong as ×0.5, keeps more tightness) |
| E3 | Fee rank growth 1.42 → 1.30 | −0.54 (9/2) | −0.05 (7/5) | −0.31 (8/4) | 0 | — | mild; a later lever if late fees bite |
| E4 | **Fee half gold, half bones** (1 bone per gold) | −2.68 (12/0) | −0.68 (10/2) | −0.86 (9/3) | 0 | — | reject at 1:1: Epics at 20 h fall to 1 (from 10) as bones run out, and the Forge's bones are starved |
| F | **Rarity pricing**: 50 × rarity × 1.5^(rank − 1), no head count | +0.18 (6/6) | +0.21 (5/7) | −0.65 (8/4) | **+0.05 (1/8)** | — | reject: removes the −12.7% Merger rebate, dungeon 1 slower |
| G | **Temp-to-perm**: after a raid, sign one temp for 50% of a common hire (joins at the crew's median level); sticky + boss temps | +0.25 (3/9) | **−0.46 (10/2)** | **−0.75 (9/3)** | +0.01 | — | helps keep-crews players. A roaming non-merger with temp-to-perm (bundled with the fee cut and a cap of 40, neither of which moves that player) was +0.39 / +0.34 h at dungeons 5 / 8 (9 of 12 seeds worse): its temps' commons displace better tavern hires → optional (D3) |
| H | **Head-count cap**: hire price stops growing at 40 on staff; sticky | 0 | 0 (5/0) | −0.75 (10/2) | 0 | — | reject: keep-crews rosters reach 84 (merging) to 186 (non-merging) monsters by 20 h and hiring drops to 1.5–6% of income; money stops being tight |

Feel, complexity and exploit risk:

| # | Player feel | Build cost | Exploit risk |
|---|---|---|---|
| A walk-in | "someone's at the door": pleasant, but players can't steer it | small: timer, one save field, a card | none (fixed rate); it lets a type the player didn't choose take a desk |
| A3 referral | strong merge loop | small | roster bloat (92 extra monsters), phone performance (doc 26 §3.4.6) |
| B Exit Interview | a story moment at the end of a raid ("the knight quit adventuring and referred a cousin"); free hires feel earned | small: roll in `finishRaid`, `recruitVouchers` save field (0–3), tavern badge, outcome line | low: frontier only, capped at 3; replays of cleared dungeons never pay |
| C Job Fair | a shopping event, but the discount is a few hundred gold | medium: new screen, daily timer | low |
| D duplicate discount | rewards collecting | small | low; makes merging cost more overall (more fees) |
| E fee cut | the Merger button lights up more often | constant change | none |
| E4 bones | a second currency for Mergers | small | none, but it competes with the Forge |
| F rarity pricing | prices read simply | medium: rework `hireCost` and the badge copy, re-tune doc 26 | removes the head-count brake: rosters can grow without limit |
| G temp-to-perm | "the temp did great, offer them a job" | medium: a temp-token button, temp type and level shown | low; can fill rosters with commons that displace better tavern hires |
| H cap | hiring stops mattering late | constant change | rosters of 150–200 (performance, clutter) |

## 6. Recommendation

**Package (two changes):**

1. **Merger fee base 250 → 150.**
   - `PROMOTE = { maxRarity: 'epic', feeBase: 150, feeTierGrowth: 3, feeRankGrowth: 1.42 }`.
   - The fee is `round(150 × 3^tier × 1.42^(rank − 1))`, table in §2.
   - Nothing else about Mergers changes: 3 → 1, up to Epic, highest level kept, donors leave.
2. **Exit Interview (recruit vouchers).**
   - When a raid is won at a dungeon that was not cleared before that raid (including the win that clears it), roll once.
   - With **25%** chance, add one voucher, up to **3** held. The roll is seeded by company seed and raid counter, so a reload gives the same result.
   - A voucher makes **one tavern hire free**: any of the three candidates, at its shown rarity.
   - The recruit is otherwise a normal tavern hire. It joins at half the top-5 level and **counts toward head count**.
   - Vouchers never expire.
   - Raid outcome line: "Exit interview: {hero} quit adventuring and referred a friend. Next hire is free." The Rusty Contract shows "Referral ×n" with a FREE stamp on every price.

**Expected curves** (medians of 12 seeds; package vs today, same habit):

| Habit | First Rare | First Epic | Dungeon 1 | Dungeon 5 (buyout) | Dungeon 8 | Frontier @ 20 h | Free monsters | starved 0–3 h | desks filled 0–3 h |
|---|---|---|---|---|---|---|---|---|---|
| current (non-merger) | 17.6 → 17.5 h (rares from free uncommons, −1.0 h paired) | never → never | 0.82 → 0.82 h | 7.71 → 7.68 h | 13.6 → 14.2 h (+0.12 paired, 5/7) | 14 → 13 | 28 | 5% | 98% |
| balanced | 3.6 → 1.9 h | 10.3 → **8.7 h** | 1.06 → **0.93 h** | 8.19 → 7.84 h (+0.10 paired, 5/7) | 13.6 → 13.6 h | 15 → 15 | 33 | 6 → 13% | 98 → 97% |
| merge-focus | 1.9 → 1.4 h | 6.6 → **3.9 h** | 1.00 → 0.90 h | 8.79 → 8.49 h | 14.4 → 13.6 h | 15 → 14 | 31 | 43 → 39% | 92 → 91% |
| merge-focus/sticky | 1.9 → 1.5 h | 5.2 → 3.7 h | 0.89 → 0.88 h | 10.79 → **10.20 h** (−0.82 paired, 11/1) | 17.4 → 16.7 h | 10 → 11 | 23 | 80 → 89% | 65 → 66% |
| balanced/sticky | 3.4 → 2.1 h | 8.5 → 6.7 h | 0.87 → 1.08 h (+0.15 paired, 2/10) | 9.86 → 9.78 h | 16.3 → 16.2 h | 10 → 11 | 23 | 50 → 65% | 78 → 75% |

Gold for a balanced merger with the package (roaming): hires take 21% of income in hour 1 and 8% by 3 h, Mergers 15% and 9%. That compares with 15/8% and 9/7% today. Money stays as tight as today (every coin is still spent), and more of it turns into monsters.

Targets:

| Target (doc 26 / this doc) | Today | Package |
|---|---|---|
| Dungeon 1 in 45–60 min | 49 min (non-merger), 64 min (balanced) ✗ | 49 min, 56 min ✓ |
| Starved ≤ 25% of the first 3 h; ≥ 90% of desks filled | ✓ for non-merger and balanced | ✓ (5–13%; 97–98%) |
| Buyout (dungeon 5) not faster than ~7.5 h | 7.7–8.8 h | 7.7–8.5 h ✓ |
| First Rare in session 2–3 (~1.5–2.5 h) for a player who merges | 1.9–3.6 h | 1.4–1.9 h ✓ |
| First Epic of one type around dungeons 4–5 (~4–9 h) for a player who merges | 6.6–10.3 h | 3.9–8.7 h ✓ |
| Money tight: no idle gold before ~8 h | ✓ | ✓ (the merge-focused stress case is still 39% starved) |

**Why these values:**
- **Fee base 150, not 125.** Both reach the same first-Epic time (−2.6 to −2.7 h, 12/12). 150 keeps 20% more of the fee as a sink.
- **Exit Interview chance 25%, not 15%.** 15% gave 18 free monsters and no measurable effect. 25% gave 31–35 and moved dungeon 5 by −0.30 h for the merge-focused player (10/2). On top of the fee cut it is neutral to progress. Its job is the feel ("more ways to get monsters"), not the pacing.
- **Cap of 3 vouchers.** It holds a lucky streak to three free hires and keeps a non-merging player's roster from bloating.

**Order of work for the lead:**
1. `PROMOTE.feeBase` 150, with tests for the new fee table.
2. `recruitVouchers` on `CompanyState` (save repair: whole number 0–3), the roll in `finishRaid`, and a `hire(c, i, { voucher: true })` path.
3. Rusty Contract badge, outcome line and handbook text (ChatGPT, doc 33 vocabulary: "referral", "Exit Interview").
4. With the tiered rollout: the first referral can only roll from dungeon 2 on, so it appears after the first Merger tutorial.

## 7. What NOT to do

- **Don't price hires by rarity alone (F).** Head-count pricing is what makes merging pay back: each Merger cuts every later hire by 12.7%. Without it, rosters have no brake. Dungeon 1 was slower in 8 of 12 seeds.
- **Don't discount duplicates (D) or give a referral per Merger (A3).** More copies mean more triples and more fees. The first Epic came later (D, 8–9 of 12 seeds), and A3 put dungeon 5 0.37 h later (10 of 12) with 92 extra monsters.
- **Don't cap the head-count price (H).** Keep-crews rosters reach 84–186 monsters by 20 h and hiring falls to 1.5–6% of income. Money stops being tight, and phones carry the roster cost. The keep-crews problem is better solved structurally (doc 26 D2, "Transfer team").
- **Don't lower `hireGrowth` again.** Doc 26 found that 1.05 grows the roster to ~200 by 30 h.
- **Don't make Mergers cost bones 1:1 (E4).** It times the same as the gold cut early, but bones run out for rare→epic later (1 Epic at 20 h instead of 10), and the Forge goes short.
- **Don't build a Job Fair (C).** It is a new screen for a discount worth a few hundred gold.
- **Don't let replays pay vouchers.** That opens a farm on the easiest cleared dungeon.

## 8. Decisions for Tommy

- **D1. Merger fee base 250 → 150** (fee tier ×3 and rank ×1.42 unchanged). Yes / no / other value (125 tested equal; 200 untested).
- **D2. Exit Interview:** 25% per frontier win, one free tavern hire, hold up to 3, counts toward head count, from dungeon 2. Yes / no / different chance or cap.
- **D3. Temp-to-perm (optional, my lean: not now).**
  - It would offer a temp a permanent job for 50% of a common hire, at the temp's level.
  - It helps keep-crews players (dungeon 8 −0.75 h, 9 of 12 seeds) but slows a roaming non-merger (+0.35 h).
  - Revisit with doc 26 D2 (Transfer team), which aims at the same problem.
- **D4. Targets.** First Rare around session 2–3 (~1.5–2.5 h) and first Epic of one type around dungeons 4–5 (~4–9 h) for a player who merges. Is a ~4 h Epic for an all-in merger too early? If so, keep the rare→epic fee higher, for example a fee tier growth of 3.5 (150 / 525 / 1,838); that is untested.

## 9. Side findings for the lead

1. **The Daily Briefing "merge" objective counts Forge item merges, not monster Mergers.**
   - `daily.ts` reads `stats.merges`, which only `mergeItems` (Forge) increments; `promoteMonster` never does.
   - Doc 33's text calls the objective a Merger ("three of a kind become one of the next rank").
   - Either bump a stat in `promoteMonster` and count it, or keep the Forge meaning and fix the copy.
2. **The pacing player doesn't merge.** `spend()` trains first and merges only when the fee is under half the leftover gold, so the first Rare comes at ~17.6 h and no seed reaches an Epic in 20 h. Pacing tests therefore never exercise Mergers. The `balanced` habit (in `tools/sim/recruiting.ts`) would be a better default once D1 is decided. It was net positive at dungeon 8 (−0.73 h, 9 of 12 seeds).
3. **Merger fees were booked as hires** in the simulator. They now have their own `merge` sink, and doc 26's tables (which lumped them in) are unaffected because that player rarely merged.
