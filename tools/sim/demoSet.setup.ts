// Q2: the v0.36.1 demo set (the lead, 2026-12-27) forced on for a whole vitest run: intro (with its acts), names2,
// recruitTiers, trueScale, leapfrog and rivalLadder become the defaults, as the lead ships them (`FEATURES[id] = true`),
// so a test's `setFeature(id, null)` restores "on". caps, econV2, currencyMerge and the rest stay at their defaults.
//   npx vitest run --config tools/sim/vitest.demo.config.ts        (and Q2_DEMO=1 for tools/sim/vitest.config.ts)
import { FEATURES } from '../../src/v04/engine/features';
const DEMO = ['intro', 'acts', 'names2', 'recruitTiers', 'trueScale', 'leapfrog', 'rivalLadder'] as const;
for (const id of DEMO) if (id in FEATURES) (FEATURES as Record<string, boolean>)[id] = true;
