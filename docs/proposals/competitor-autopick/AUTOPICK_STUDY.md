# Competitor Analysis: one card dominates under Auto (ChatGPT queue item 25)

**Change:** `20261225-claude-autopick-001` · **Author:** Claude (taking ChatGPT's queue item 25, docs/63 §2) · **Status:** measured. **No policy reaches the guard, and neither does a one-number nerf. The runtime Auto-pick is unchanged.** Tommy decides between a nerf package and re-ruling the guard (§4).

## 1. How it was measured

- **Engine:** the shipped engine (v0.21.0 tree). Each policy replaces only the pick step (`tools/sim/siteVisit.ts` `study`, option `pick`); every other step is `autoStep`.
- **Runner:** `tools/sim/proposals/siteVisitV2AutoPick.sim.ts`, with the policies in `siteVisitV2AutoPick.ts`. Every draw comes from the visit's own seeded stream (`createRng(v.seed, …)`), so a visit replays from its seed.
- **Rows:** 240 seeds × 8 classes = **1,920 visits a row**. P7–P9 used 60 seeds (480 visits).
- **Why more seeds:** at 60 seeds a row has about 130 CEO wins. The top card's share then has a standard error near 4.5 points. It is also the largest of about 12 noisy shares, so it reads high. At 240 seeds the shipped Auto reads **51.5%**; at 60 it read 53.4%.
- **The guard** (doc 58 §14.3 #3): among chapter 1 first visits that beat the CEO, the share whose build (the cards held at day 30) holds a given card. The guard is met when the largest such share is 40% or less.
- **Reproduce:**
  `AUTOPICK_STUDY=1 AUTOPICK_FULL=1 AUTOPICK_POLICIES=ship,sm8,set15,set10-sm10,k:l15_t10_a30,k:a30_s30,k:j25 SITE_VISIT_SEEDS=240 npx vitest run --config tools/sim/vitest.config.ts tools/sim/proposals/siteVisitV2AutoPick.sim.ts`
- **Numbers:** [2026-12-25-autopick-guards.json](2026-12-25-autopick-guards.json).

## 2. The policies

| Name | Policy |
|---|---|
| `ship` | Auto as shipped: the best `autoScore`. Ties within 6 points are broken by the hand's stream; reroll below 40. |
| `random` | Each pick is one of the three at random, never a reroll. This is doc 63's "the guard measured on random builds". |
| `smT` | **Score-weighted pick:** P(card) ∝ exp(score / T) over the hand. Mergers (score 200) and anything Auto scores ≥ 150 are still taken. |
| `setB`, `setB-smT` | **Prefer the set you're building:** +B per member of the card's policy set already held, then greedy or softmax. |
| `k:…` | **A per-visit plan:** one policy set and one of the 12 actives, drawn at the visit's first pick from its own stream. Optional knobs: s (plan set bonus), a (plan active bonus), d (plan department bonus), l (set lean), t (softmax), o (off-plan active penalty), j (a per-visit taste of ±j per card, fixed for the visit), e (deeper, not wider: a bonus to an active already held). |

## 3. Results (chapter 1 first visit, 1,920 visits; the P9 rows from `AUTOPICK_FULL`)

| Policy | Top card share (guard ≤ 40%) | Top cards | First-visit CEO (15–35%) | Class spread (≤ 20) | RE/min below a raid at 1×/2×/4× | Chapters 2–8 top share | Full meta ch 8 (≥ 20%) | Visits for the tree (36–46) |
|---|---|---|---|---|---|---|---|---|
| **ship (before)** | **51.5%** ✗ | Chain Lightning 51.5, Blood Donation 49.2, Middle Management 47.3 | 22.5% ✓ | 8.4 ✓ | yes ✓ | 45.0–51.8 | 39.6% ✓ | 45.1 ✓ |
| random | 50.0% ✗ | Chain Lightning 50, Audit Trail 47 | 15.5% | – | yes | – | – | – |
| sm8 | 54.8% ✗ | Chain Lightning | 21.6% | 7.1 | yes | 41.2–54.8 | 39.1% | 46.5 ✗ |
| set15 | 49.4% ✗ | Chain Lightning, Paper Shield 44.7 | 20.1% | 8.3 | yes | 42.1–46.0 | 36.8% | 44.5 |
| set10-sm10 | 46.6% ✗ | Chain Lightning, Corner Office Plant 41.6 | 20.8% | 6.2 | yes | 37.7–51.5 | 39.2% | 46.4 ✗ |
| set15-sm10 | 45.2% ✗ | Chain Lightning, Hold Music 38.6 | 20.6% | 7.5 | yes | – | – | 40.8 |
| k:a30_s30 (plan) | 48.6% ✗ | Chain Lightning, Corner Office Plant 45.8 | 22.4% | 9.6 | yes | 37.1–43.5 | 38.9% | 46.2 ✗ |
| pa40-30 (plan by active) | 45.0% ✗ | Chain Lightning, Corner Office Plant 45 | 21.9% | 10.4 | yes | – | – | 40.4 |
| **k:l15_t10_a30 (best)** | **41.8%** ✗ | Paper Shield 41.8, Corner Office Plant 40.3 | 22.1% ✓ | 8.3 ✓ | yes ✓ | 38.8–48.9 | 40.0% ✓ | 44.5 ✓ |
| k:j25 (per-visit taste) | 52.9% ✗ | Chain Lightning, Middle Management 41.3 | 17.9% | 8.8 | yes | 38.9–53.8 | 35.0% | 49.3 ✗ |

**Screened at 120–240 seeds and also short:**
- plan, set and softmax mixes: 41–53%;
- an off-plan active penalty (o20–o40): 48–56%; Blood Donation takes over when Auto holds fewer actives;
- per-visit taste j10–j40: 44–51%;
- deeper, not wider (e15–e50): 50–57%.

At 60 seeds a few rows read 40.5–41.5%. Their neighbours, and the same rows at 240 seeds, are 43–47%; that is the noise in §1.

**Why no policy gets there.** Per card under the shipped Auto (1,920 visits):

| Card | Share of all builds | Share of CEO wins | CEO rate with it | without it |
|---|---|---|---|---|
| Chain Lightning | 27% | 52% | 43% | 15% |
| Blood Donation | 36% | 49% | 31% | 18% |
| Middle Management | 27% | 47% | 39% | 16% |
| Hold Music | 33% | 41% | 28% | 20% |
| Corner Office Plant | 23% | 40% | 38% | 18% |

- **The lift is large:** with Chain Lightning a visit beats the CEO almost three times as often. At that lift a card's share of wins stays at or under 40% only if Auto takes it in at most about 19% of visits.
- **Random builds take it 31% of the time** and read 50%. A policy that spreads its picks also spreads them onto the next strong card: Paper Shield, Corner Office Plant, Middle Management, Blood Donation.
- **The cause is the cards' power, not the pick rule.** At a ~20% win rate with about 7 distinct cards a build, five cards sit at 40–50% under every rule tried.

## 4. A one-number nerf, and what it would take

These nerfs were modelled in-process only; none of them ships.

| Nerf (study only) | Policy | Top card share | First-visit CEO |
|---|---|---|---|
| Chain Lightning fires every 4th swing in Competitor Analysis (raids keep 3) | ship | **49.6%** ✗ (Middle Management 49.6, Blood Donation 49.4; Chain Lightning 45.7) | 20.1% |
| the same | set15-sm10 | 40.5% ✗ (three cards at 40.2–40.5) | 18.9% |
| the same | k:l15_t10_a30 | 44.8% ✗ | 20.4% |
| plus Middle Management +8% → +6% and Blood Donation lifesteal 8 → 6 (three numbers) | ship | 47.0% ✗ | 18.2% |
| the same three | k:l15_t10_s15 | 41.8% ✗ | 17.6% |

- **One number does not pass.** A Chain Lightning nerf hands the top spot to Middle Management and Blood Donation. Under the brief a nerf is only allowed as one number, so **none is applied**.
- **Three numbers do not pass either.** With three nerfs the win rate falls and the next cards' shares rise.

**For Tommy (material; not done):**
1. **A nerf package** across the five cards above: Chain Lightning, Blood Donation, Middle Management, Corner Office Plant and Paper Shield, then a policy such as `k:l15_t10_a30`. This is a doc 58 card-line change for the card designer, with a re-run of the P7–P9 guards.
2. **Or re-rule the guard** so it measures dominance rather than strength, for example "no card's CEO rate with it is more than 2× without it", or "the top card's share of wins is at most 1.5× its share of all builds". Under the shipped Auto, Chain Lightning reads 2.9× and 1.9×, so both would still flag it, but neither punishes the next five cards for being good.
3. **Or accept** the shipped Auto at 51.5% (the P7 decision row), as now.

## 5. As built

- **Runtime:** unchanged. `src/v04/engine/siteVisit.ts` `autoPick` is the P7 rule. No save, replay or copy change.
- **Simulator:**
  - `tools/sim/proposals/siteVisitV2AutoPick.ts` holds the policies;
  - `…AutoPick.sim.ts` holds the runner, the per-card diagnostics and the study-only nerfs.
- **Tests:**
  - the ≤ 40% assertion is **not** added, because no policy passes it;
  - `tools/sim/siteVisitMeta.sim.ts` keeps reporting `topCardShare`, with a note on where this study lives.

## 6. Re-run on the merged tree (origin/claude/v1-next, change `20261225-claude-autopick-002`)

Package A, the raid redesign, the new Lords and Competitor Analysis's build rules 3 retune (`ca-rest-003`: `VISIT.dayGrowth` 1.047 and others) landed after this study. `autoPick` itself is unchanged there. Same runner, 240 seeds unless noted:

| Policy | Top card share (≤ 40%) | First-visit CEO | Class spread | RE/min below a raid | Chapters 2–8 top share | Full meta ch 8 | Visits for the tree |
|---|---|---|---|---|---|---|---|
| ship | **50.8%** ✗ (Chain Lightning, Middle Management 48.0) | 20.9% | 9.2 | yes | 45.8–51.4 | 37.8% | 45.9 |
| random | 55.0% ✗ | 13.7% | 8.8 | yes | – | – | – |
| sm8 | 54.6% ✗ | 20.1% | 7.9 | yes | – | – | 42.0 |
| set15 | 47.4% ✗ | 19.1% | 10.0 | yes | – | – | 41.5 |
| set10-sm10 | 45.3% ✗ | 19.2% | 5.8 | yes | 38.1–47.9 | 38.7% | 47.7 ✗ |
| k:a30_s30 | 46.6% ✗ | 21.9% | 7.1 | yes | – | – | 40.1 |
| **k:l15_t10_a30** | **40.05%** ✗ at 240 seeds; **47.5%** ✗ at 480 seeds (Chain Lightning) | 20.2% (18.8% at 480) | 8.7 | yes | 40.1–51.7 | 38.8% | 45.3 |
| ship, Chain Lightning every 4th swing (study only) | 51.0% ✗ (Middle Management) | 18.6% | 7.4 | yes | – | – | 43.5 |
| k:l15_t10_a30, the same nerf | 43.9% ✗ | 18.0% | 6.6 | yes | – | – | 43.4 |
| ship at 480 seeds | 54.0% ✗ | 19.8% | 7.9 | yes | – | – | 41.7 |

**Reading:** the best policy's 40.05% at 240 seeds is the noise floor from §1. At twice the visits it reads 47.5%, with chapters 2–4 at 44–52%. **The conclusion holds on the merged tree:** no policy and no one-number nerf meets the guard, and the runtime stays unchanged.
