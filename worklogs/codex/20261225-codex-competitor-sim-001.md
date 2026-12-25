# 20261225-codex-competitor-sim-001

- Change ID: 20261225-codex-competitor-sim-001
- Date: 2026-12-25 UTC
- Actor: Codex, queue item 19
- Topic branch: `codex/competitor-sim`
- Integration base: `ec28f7b`

## Implementation

- Doc 58 §14 now drives a P7–P9 visit through the released `simulateBattle`. The v1 proposal, runtime and shipping content are untouched.
- The draft catalog contains 77 distinct cards and all six sets. Offers support directed Merger requirements, level-4 clearance, Executive hands, rarity weights, four-pick Epic pity, pins, rerolls and Shred. Pacts, Red Tape and secret rooms require explicit choices.
- The outcome catalog contains all 91 Doc 58 event IDs, probability branches and walk-past options. Rival signatures, general Mystery events, rare-event pity, protected days and the day-15 Stationery Cupboard are modeled. Simulator-only Field Kit effects, personality perks, Chaperone level and Contract Terms contribute to results. Each contract adds 10% to Intel and has no gold multiplier.
- Root game TypeScript excludes `tools/sim`; ran a separate strict TypeScript check on the six proposal files using the same compiler flags as the root config.

## Measurement assumptions

- The battle engine has no `marked` status or per-skill cadence hook. New actives use related released skills, and Mergers and some set effects use bounded skill, shield and stat proxies. Chaperone Goblin, Spider and Imp use turn-budget proxies. Slime counts every fourth real agent turn (second with Unpaid Intern) and returns the healing after a survived fight. Per-action effects that could independently prevent a knockout need a rerun after P7 engine support.
- This retains the prior simulator's CEO profile per campaign cycle. Phase chaining and rival encounter retunes are outside this P7–P9 study. The Time Clock schedules an alternate room roll, and information and recruitment outcomes record model state. Neither reproduces future runtime save transitions. Compact Field Kit models source slots, rarity, effects and merging. It does not enumerate every existing piece of crew gear.
- Event EV values convert petty cash, HP, drafts and short effects into marginal supply equivalents. Intel and information have no gold conversion. This does not measure a paired causal gold payout for each event. The raid comparison uses the actual simulated capped expense claim and projected UI pacing.
- The Merger comparison includes same-class/rival/seed pairs whose directed build completes a Merger before day 30. This measures realized builds with survivorship selection. The report also shows the unconditioned strategy comparison. Winning-card frequency uses the build the agent brought to the first CEO, before reward cards.
- Strict guard mode is intentionally separate from the ordinary tests. It writes the measured results and fails if any balance threshold misses. No production balance acceptance is implied when guarded thresholds miss.

## Commands

```sh
npx tsc --target ES2022 --lib ES2022,DOM,DOM.Iterable --module ESNext --moduleResolution Bundler --resolveJsonModule --isolatedModules --strict --noUncheckedIndexedAccess --skipLibCheck --noEmit tools/sim/proposals/siteVisitV2*.ts
npx vitest run --config tools/sim/vitest.config.ts tools/sim/proposals/siteVisitV2.sim.ts --maxWorkers=1
SITE_VISIT_V2=1 SITE_VISIT_SEEDS=20 SITE_VISIT_OUT=/tmp/site-visit-v2 npx vitest run --config tools/sim/vitest.config.ts tools/sim/proposals/siteVisitV2.sim.ts --maxWorkers=1
```

## Evidence and open balance work

Exact current-source study uses 20 seeds per class, 160 visits per campaign row and 1,280 per drafting strategy. The Vitest run reports 5/5 tests passed, including the measured study. The ordinary run passes four specification tests and skips the study. The focused TypeScript command exits 0. The JSON receipt SHA-256 is `cbc1872d75130605e7ab716fd2774fed6b2964c2a7d14adbc5c37a6382ec43f0`.

- All eight first-try CEO rows pass at 21.25–32.50%. Full meta passes with 51.88% in chapter 1 and 26.88% in chapter 8. The highest pay rates are 0.14 RE/min at 1× and 0.38 at 4×, against a raid's 0.20 and 0.79. Auto spends no Red Tape and signs no pacts or opens secrets in the test sample.
- 31 directed builds completed a Merger before the first CEO. Their win rate is 48.39% against 29.03% for the matching random seeds (+19.36 points). Across all attempts, the directed policy wins 26.17% against 16.56% random (+9.61 points). Both comparisons are reported because reaching a Merger selects survivors.
- All 223 non-pact choices, including walk-past, fall inside the ±0.03 RE band of the marginal-supply model. The largest absolute modeled change is 0.025 RE.
- **15 of 40 balance guards still miss.** Class spread is 20–40 points across the eight expected-meta rivals and reaches 45 at full meta. The cleric ranges from 5% to 25% at expected meta. Hostile Takeover appears in 85.37% of winning directed-policy builds. Burnout Culture and Middle Management each appear in 74.63%, and Paper Cut in 69.85%.
- Each term pays +10% Intel. No Break Room (−3.75 points) and Extra Elite Aide (−4.38) hit the intended −3 to −6 band. Stronger Foes (−7.50), One Fewer Reroll (−1.25) and Mystery HP Cost (0.00) miss in the Gildmaw cohort.
- At 69.23 Intel/visit and four visits a chapter, the model predicts ~1.85 Field Ops nodes, ~5.54% stats plus 3% seniority, or +8.54% a chapter against the +7% assumption. The 2,400-Intel tree takes about 35 visits at that income.
- A separate 18-seed class-rate trial with cleric 1.40/1.25, ranger 1.30/1.06, and mage 1.55/1.04 put all eight CEO rows in range but still had 22.22–50.00 point class spreads. The shipped proposal keeps the doc's cleric test 1.35/1.20 and the unchanged v1 rates for other classes.

Calibration is for Claude's review. Rerun the strict study after final P7 combat hooks and any approved changes to card availability or contract costs.
